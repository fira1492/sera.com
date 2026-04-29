/**
 * ESC/POS Printer Utility for Browser (Bluetooth + USB)
 */

const ESC = 0x1B;
const GS = 0x1D;
const LF = 0x0A;

export class ESCPOSEncoder {
    constructor() {
        this.buffer = [];
    }

    initialize() {
        this.buffer.push(ESC, 0x40); // ESC @
        return this;
    }

    text(content) {
        for (let i = 0; i < content.length; i++) {
            this.buffer.push(content.charCodeAt(i));
        }
        return this;
    }

    line(content = '') {
        this.text(content);
        this.buffer.push(LF);
        return this;
    }

    bold(on = true) {
        this.buffer.push(ESC, 0x45, on ? 0x01 : 0x00);
        return this;
    }

    align(type = 'left') {
        const alignMap = { left: 0x00, center: 0x01, right: 0x02 };
        this.buffer.push(ESC, 0x61, alignMap[type] || 0x00);
        return this;
    }

    size(width = 1, height = 1) {
        const w = Math.max(1, Math.min(8, width)) - 1;
        const h = Math.max(1, Math.min(8, height)) - 1;
        const sizeByte = (w << 4) | h;
        this.buffer.push(GS, 0x21, sizeByte);
        return this;
    }

    barcode(data) {
        this.buffer.push(GS, 0x6b, 0x04); // CODE39
        for (let i = 0; i < data.length; i++) {
            this.buffer.push(data.charCodeAt(i));
        }
        this.buffer.push(0x00); // Terminator
        return this;
    }

    cut() {
        this.buffer.push(GS, 0x56, 0x01);
        return this;
    }

    feed(lines = 3) {
        for (let i = 0; i < lines; i++) this.buffer.push(LF);
        return this;
    }

    encode() {
        return new Uint8Array(this.buffer);
    }
}

export const PrinterService = {
    device: null,
    type: null, // 'bluetooth' or 'usb'
    characteristic: null, // for bluetooth
    endpoint: null, // for usb

    /**
     * Connect to Bluetooth printer with retries & stabilization
     */
    async connectBluetooth() {
        try {
            console.log('🔵 Requesting Bluetooth device...');
            
            const device = await navigator.bluetooth.requestDevice({
                acceptAllDevices: true,
                optionalServices: [
                    '49535343-fe7d-4ae5-8fa9-9fafd205e455', // ISS
                    '000018f0-0000-1000-8000-00805f9b34fb', // ESC/POS
                    'e7810a71-73ae-499d-8c15-faa9aef0c3f2', // Alt
                    '0000ff00-0000-1000-8000-00805f9b34fb', // Generic serial
                ]
            });

            console.log('✅ Selected:', device.name || 'Unknown');

            // Handle disconnects automatically
            device.addEventListener('gattserverdisconnected', async () => {
                console.warn('⚠️ Bluetooth disconnected. Retrying...');
                try {
                    await device.gatt.connect();
                    console.log('✅ Reconnected to GATT');
                } catch (err) {
                    console.error('❌ Reconnect failed:', err);
                }
            });

            const server = await device.gatt.connect();
            console.log('✅ Connected to GATT');

            // Wait for stabilization
            await new Promise(r => setTimeout(r, 2000));
            if (!server.connected) throw new Error('Connection dropped after connect');

            // Try common services in order
            const serviceUUIDs = [
                '49535343-fe7d-4ae5-8fa9-9fafd205e455',
                '000018f0-0000-1000-8000-00805f9b34fb',
                'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
                '0000ff00-0000-1000-8000-00805f9b34fb',
            ];

            let writeCharacteristic = null;

            for (const uuid of serviceUUIDs) {
                try {
                    const service = await server.getPrimaryService(uuid);
                    const characteristics = await service.getCharacteristics();

                    for (const char of characteristics) {
                        if (char.properties.write || char.properties.writeWithoutResponse) {
                            writeCharacteristic = char;
                            console.log('✅ Writable characteristic found:', char.uuid);
                            break;
                        }
                    }
                    if (writeCharacteristic) break;
                } catch {}
            }

            if (!writeCharacteristic) {
                // Discover all services as fallback
                const services = await server.getPrimaryServices();
                for (const service of services) {
                    const chars = await service.getCharacteristics();
                    for (const char of chars) {
                        if (char.properties.write || char.properties.writeWithoutResponse) {
                            writeCharacteristic = char;
                            console.log('✅ Writable characteristic found in fallback:', char.uuid);
                            break;
                        }
                    }
                    if (writeCharacteristic) break;
                }
            }

            if (!writeCharacteristic) throw new Error('No writable characteristic found');

            // Send initial ESC/POS command to stabilize connection
            const encoder = new ESCPOSEncoder().initialize();
            await writeCharacteristic.writeValue(encoder.encode());

            this.device = device;
            this.characteristic = writeCharacteristic;
            this.type = 'bluetooth';
            localStorage.setItem('printer_type', 'bluetooth');

            console.log('🎉 Bluetooth printer connected successfully!');
            return { success: true };

        } catch (error) {
            console.error('❌ Bluetooth connection failed:', error);
            return { success: false, message: error.message };
        }
    },

    /**
     * Connect to USB printer
     */
    async connectUSB() {
        try {
            const device = await navigator.usb.requestDevice({ filters: [] });

            if (!device.opened) await device.open();
            if (device.configurations.length > 0) await device.selectConfiguration(1);

            try {
                await device.claimInterface(0);
            } catch {}

            let endpoint = null;
            for (const iface of device.configuration.interfaces) {
                for (const alt of iface.alternates) {
                    const found = alt.endpoints.find(e => e.direction === 'out' && e.type === 'bulk');
                    if (found) { endpoint = found; break; }
                }
                if (endpoint) break;
            }

            if (!endpoint) throw new Error('No Bulk Out endpoint found');

            this.device = device;
            this.endpoint = endpoint;
            this.type = 'usb';
            localStorage.setItem('printer_type', 'usb');

            console.log('🎉 USB printer connected successfully!');
            return { success: true };

        } catch (error) {
            console.error('❌ USB connection failed:', error);
            return { success: false, message: error.message };
        }
    },

    /**
     * Print data (Uint8Array)
     */
    async print(data) {
        if (!this.device) throw new Error('No printer connected');

        if (this.type === 'bluetooth') {
            const chunkSize = 20;
            for (let i = 0; i < data.length; i += chunkSize) {
                const chunk = data.slice(i, i + chunkSize);
                await this.characteristic.writeValue(chunk);
            }
        } else if (this.type === 'usb') {
            await this.device.transferOut(this.endpoint.endpointNumber, data);
        }
    },

    disconnect() {
        if (this.device) {
            if (this.type === 'bluetooth') this.device.gatt.disconnect();
            else if (this.type === 'usb') this.device.close();
        }
        this.device = null;
        this.characteristic = null;
        this.endpoint = null;
        this.type = null;
        localStorage.removeItem('printer_type');
        console.log('🛑 Printer disconnected');
    },

    isConnected() {
        return !!this.device;
    }
};