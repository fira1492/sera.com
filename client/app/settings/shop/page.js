'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { MapPin, Phone, Clock, Globe, Save, Navigation, Sparkles, Store, Mail, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';

export default function ShopSettingsPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [gettingLocation, setGettingLocation] = useState(false);
    const [shop, setShop] = useState(null);
    const [formData, setFormData] = useState({
        address: '',
        city: '',
        phone: '',
        latitude: '',
        longitude: '',
        is_public: true,
        opening_hours: ''
    });

    useEffect(() => {
        loadShopDetails();
    }, []);

    const loadShopDetails = async () => {
        setLoading(true);
        try {
            const response = await api.get('/shop/details');
            if (response.data.success) {
                const shopData = response.data.shop;
                setShop(shopData);
                setFormData({
                    address: shopData.address || '',
                    city: shopData.city || '',
                    phone: shopData.phone || '',
                    latitude: shopData.latitude || '',
                    longitude: shopData.longitude || '',
                    is_public: shopData.is_public === 1 || shopData.is_public === true,
                    opening_hours: shopData.opening_hours || ''
                });
            }
        } catch (error) {
            console.error('Failed to load shop details:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const getCurrentLocation = () => {
        if (!navigator.geolocation) {
            alert('❌ Geolocation is not supported by your browser');
            return;
        }

        setGettingLocation(true);
        
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const lat = position.coords.latitude.toFixed(8);
                const lon = position.coords.longitude.toFixed(8);
                const accuracy = position.coords.accuracy;
                
                // Warn if accuracy is low
                if (accuracy > 100) {
                    const continueAnyway = confirm(
                        `⚠️ Low GPS accuracy: ${Math.round(accuracy)} meters\n\n` +
                        `This means your location might be off by ${Math.round(accuracy)}m.\n\n` +
                        `Click OK to use it anyway, or Cancel to try again.`
                    );
                    if (!continueAnyway) {
                        setGettingLocation(false);
                        return;
                    }
                }
                
                setFormData(prev => ({
                    ...prev,
                    latitude: lat,
                    longitude: lon
                }));
                
                // Try to get city name from coordinates using reverse geocoding
                try {
                    const response = await fetch(
                        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
                        {
                            headers: {
                                'User-Agent': 'SeraInventory/1.0'
                            }
                        }
                    );
                    
                    if (response.ok) {
                        const data = await response.json();
                        const address = data.address || {};
                        
                        // Try multiple fields to get the city
                        let city = address.city || 
                                 address.town || 
                                 address.municipality ||
                                 address.suburb ||
                                 address.village ||
                                 '';
                        
                        // Fallback: use first part of display_name
                        if (!city && data.display_name) {
                            city = data.display_name.split(',')[0];
                        }
                        
                        if (city) {
                            setFormData(prev => ({
                                ...prev,
                                city: city,
                                address: prev.address || data.display_name || ''
                            }));
                        }
                    }
                } catch (error) {
                    console.log('Could not detect city name:', error);
                    // Continue without city name - user can enter manually
                }
                
                setGettingLocation(false);
                
                // Show success message with accuracy
                const successMsg = document.createElement('div');
                successMsg.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-bounce';
                successMsg.innerHTML = `✅ Location captured! (±${Math.round(accuracy)}m accuracy)`;
                document.body.appendChild(successMsg);
                setTimeout(() => successMsg.remove(), 3000);
            },
            (error) => {
                setGettingLocation(false);
                let errorMessage = 'Unable to get location';
                switch(error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage = '❌ Location permission denied. Please enable location access in your browser settings.';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage = '❌ Location information unavailable.';
                        break;
                    case error.TIMEOUT:
                        errorMessage = '❌ Location request timed out.';
                        break;
                }
                alert(errorMessage);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    };

    const pickLocationOnMap = () => {
        // Open Google Maps to let user pick their location
        const currentLat = formData.latitude || '8.7530';
        const currentLon = formData.longitude || '38.9830';
        const mapsUrl = `https://www.google.com/maps/@${currentLat},${currentLon},15z`;
        
        alert(
            '📍 Pick Your Location on Map:\n\n' +
            '1. A map will open in a new tab\n' +
            '2. Find your exact location\n' +
            '3. Right-click on your location\n' +
            '4. Click on the coordinates (e.g., "8.7530, 38.9830")\n' +
            '5. Copy the coordinates\n' +
            '6. Come back and paste them in the Latitude/Longitude fields'
        );
        
        window.open(mapsUrl, '_blank');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);

        try {
            const response = await api.put('/shop/update-location', formData);
            if (response.data.success) {
                // Show success animation
                const successMsg = document.createElement('div');
                successMsg.className = 'fixed top-4 right-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-8 py-4 rounded-2xl shadow-2xl z-50 flex items-center gap-3 animate-bounce';
                successMsg.innerHTML = '<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg><span class="font-bold">Settings saved successfully!</span>';
                document.body.appendChild(successMsg);
                setTimeout(() => successMsg.remove(), 3000);
                
                loadShopDetails();
            }
        } catch (error) {
            console.error('Failed to update shop settings:', error);
            alert(error.response?.data?.message || 'Failed to update settings');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
                <div className="text-center">
                    <div className="relative">
                        <div className="animate-spin rounded-full h-20 w-20 border-b-4 border-indigo-600 mx-auto"></div>
                        <Sparkles className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-indigo-600 animate-pulse" size={32} />
                    </div>
                    <p className="mt-6 text-gray-700 font-semibold text-lg">Loading your shop settings...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 py-8 px-4">
            {/* Animated Background */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-96 h-96 rounded-full bg-purple-300/20 blur-3xl animate-pulse"></div>
                <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 rounded-full bg-indigo-300/20 blur-3xl animate-pulse delay-700"></div>
            </div>

            <div className="container mx-auto max-w-4xl relative z-10">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => router.back()}
                        className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-semibold mb-4 transition-all hover:gap-3"
                    >
                        <ArrowLeft size={20} />
                        Back to Dashboard
                    </button>
                    
                    <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/50">
                        <div className="flex items-center gap-4 mb-2">
                            <div className="p-4 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg">
                                <Store className="text-white" size={32} />
                            </div>
                            <div>
                                <h1 className="text-4xl font-black bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                                    Shop Settings
                                </h1>
                                <p className="text-gray-600 mt-1">Make your shop discoverable to customers</p>
                            </div>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Public Visibility Card */}
                    <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/50 transform hover:scale-[1.02] transition-all duration-300">
                        <div className="flex items-start gap-4">
                            <div className="relative">
                                <input
                                    type="checkbox"
                                    id="is_public"
                                    name="is_public"
                                    checked={formData.is_public}
                                    onChange={handleChange}
                                    className="w-6 h-6 text-indigo-600 rounded-lg focus:ring-4 focus:ring-indigo-300 cursor-pointer"
                                />
                                {formData.is_public && (
                                    <CheckCircle className="absolute -top-1 -right-1 text-green-500 animate-bounce" size={16} />
                                )}
                            </div>
                            <label htmlFor="is_public" className="flex-1 cursor-pointer">
                                <div className="flex items-center gap-3 mb-2">
                                    <Globe className="text-indigo-600" size={24} />
                                    <span className="text-xl font-bold text-gray-900">Make Shop Public</span>
                                </div>
                                <p className="text-gray-600">
                                    Enable this to make your shop visible in public search results. 
                                    Customers can find your products and contact you directly.
                                </p>
                            </label>
                        </div>
                    </div>

                    {/* Contact Information Card */}
                    <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/50">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl">
                                <Phone className="text-white" size={24} />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900">Contact Information</h2>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            {/* Phone */}
                            <div className="group">
                                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                                    <Phone size={16} className="text-indigo-600" />
                                    Contact Phone
                                </label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="+251 912 345 678"
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-indigo-300 focus:border-indigo-500 transition-all text-gray-900 placeholder-gray-400 group-hover:border-indigo-300"
                                />
                            </div>

                            {/* City */}
                            <div className="group">
                                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                                    <MapPin size={16} className="text-indigo-600" />
                                    City
                                </label>
                                <input
                                    type="text"
                                    name="city"
                                    value={formData.city}
                                    onChange={handleChange}
                                    placeholder="e.g., Addis Ababa"
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-indigo-300 focus:border-indigo-500 transition-all text-gray-900 placeholder-gray-400 group-hover:border-indigo-300"
                                />
                            </div>
                        </div>

                        {/* Address */}
                        <div className="mt-6 group">
                            <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                                <MapPin size={16} className="text-indigo-600" />
                                Shop Address
                            </label>
                            <textarea
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                rows="3"
                                placeholder="Enter your shop's full address (e.g., Merkato, Building 123, 2nd Floor)"
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-indigo-300 focus:border-indigo-500 transition-all text-gray-900 placeholder-gray-400 group-hover:border-indigo-300 resize-none"
                            />
                        </div>
                    </div>

                    {/* Location Card */}
                    <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/50">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl">
                                <Navigation className="text-white" size={24} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900">GPS Location</h2>
                                <p className="text-sm text-gray-600">Help customers find you with map directions</p>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6 mb-4">
                            <div className="group">
                                <label className="block text-sm font-bold text-gray-700 mb-2">Latitude</label>
                                <input
                                    type="text"
                                    name="latitude"
                                    value={formData.latitude}
                                    onChange={handleChange}
                                    placeholder="9.0320"
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-indigo-300 focus:border-indigo-500 transition-all text-gray-900 placeholder-gray-400 group-hover:border-indigo-300"
                                />
                            </div>
                            <div className="group">
                                <label className="block text-sm font-bold text-gray-700 mb-2">Longitude</label>
                                <input
                                    type="text"
                                    name="longitude"
                                    value={formData.longitude}
                                    onChange={handleChange}
                                    placeholder="38.7469"
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-indigo-300 focus:border-indigo-500 transition-all text-gray-900 placeholder-gray-400 group-hover:border-indigo-300"
                                />
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <button
                                type="button"
                                onClick={getCurrentLocation}
                                disabled={gettingLocation}
                                className="flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:shadow-2xl transition-all font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-95"
                            >
                                {gettingLocation ? (
                                    <>
                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                        Getting location...
                                    </>
                                ) : (
                                    <>
                                        <Navigation size={20} />
                                        Auto-Detect Location
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={pickLocationOnMap}
                                className="flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-blue-500 to-cyan-600 text-white rounded-xl hover:shadow-2xl transition-all font-bold text-lg transform hover:scale-[1.02] active:scale-95"
                            >
                                <MapPin size={20} />
                                Pick on Map
                            </button>
                        </div>

                        {formData.latitude && formData.longitude && (
                            <div className="mt-4 p-4 bg-green-50 border-2 border-green-200 rounded-xl">
                                <div className="flex items-start gap-3 mb-3">
                                    <CheckCircle className="text-green-600 flex-shrink-0 mt-0.5" size={20} />
                                    <div className="flex-1">
                                        <p className="font-bold text-green-900">Location Set!</p>
                                        <p className="text-sm text-green-700">
                                            Coordinates: {formData.latitude}, {formData.longitude}
                                        </p>
                                    </div>
                                </div>
                                <a
                                    href={`https://www.google.com/maps?q=${formData.latitude},${formData.longitude}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 font-semibold"
                                >
                                    <MapPin size={16} />
                                    View on Google Maps →
                                </a>
                            </div>
                        )}
                    </div>

                    {/* Opening Hours Card */}
                    <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/50">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-3 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl">
                                <Clock className="text-white" size={24} />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900">Business Hours</h2>
                                <p className="text-sm text-gray-600">Let customers know when you're open</p>
                            </div>
                        </div>

                        <div className="group">
                            <textarea
                                name="opening_hours"
                                value={formData.opening_hours}
                                onChange={handleChange}
                                rows="4"
                                placeholder="Example:&#10;Monday - Friday: 8:00 AM - 8:00 PM&#10;Saturday: 9:00 AM - 6:00 PM&#10;Sunday: Closed"
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-indigo-300 focus:border-indigo-500 transition-all text-gray-900 placeholder-gray-400 group-hover:border-indigo-300 resize-none font-mono text-sm"
                            />
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-4">
                        <button
                            type="submit"
                            disabled={saving}
                            className="flex-1 flex items-center justify-center gap-3 px-8 py-5 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white rounded-2xl hover:shadow-2xl transition-all font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-[1.02] active:scale-95"
                        >
                            {saving ? (
                                <>
                                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save size={24} />
                                    Save Settings
                                    <Sparkles size={20} className="animate-pulse" />
                                </>
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={() => router.back()}
                            className="px-8 py-5 border-2 border-gray-300 rounded-2xl hover:bg-gray-50 transition-all font-bold text-gray-700 transform hover:scale-[1.02] active:scale-95"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
