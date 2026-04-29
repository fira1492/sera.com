// ========================================
// GPS LOCATION & REVERSE GEOCODING CODE
// ========================================
// This code gets user's GPS coordinates and automatically detects city name

const getCurrentLocation = () => {
    // Check if browser supports geolocation
    if (!navigator.geolocation) {
        alert('❌ Geolocation is not supported by your browser');
        return;
    }

    setGettingLocation(true);
    
    // Get GPS coordinates with high accuracy
    navigator.geolocation.getCurrentPosition(
        async (position) => {
            // Extract coordinates
            const lat = position.coords.latitude.toFixed(8);
            const lon = position.coords.longitude.toFixed(8);
            
            // Update form with coordinates
            setFormData(prev => ({
                ...prev,
                latitude: lat,
                longitude: lon
            }));
            
            // REVERSE GEOCODING: Get city name from coordinates
            try {
                const response = await fetch(
                    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`,
                    {
                        headers: {
                            'User-Agent': 'SeraInventory/1.0'
                        }
                    }
                );
                
                if (response.ok) {
                    const data = await response.json();
                    
                    // Extract city name (try multiple fields)
                    const city = data.address?.city || 
                               data.address?.town || 
                               data.address?.village || 
                               data.address?.county ||
                               data.address?.state ||
                               '';
                    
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
            
            // Show success message
            const successMsg = document.createElement('div');
            successMsg.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-bounce';
            successMsg.innerHTML = '✅ Location captured successfully!';
            document.body.appendChild(successMsg);
            setTimeout(() => successMsg.remove(), 3000);
        },
        (error) => {
            setGettingLocation(false);
            let errorMessage = 'Unable to get location';
            
            // Handle different error types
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
            enableHighAccuracy: true,  // Use GPS for better accuracy
            timeout: 10000,            // Wait up to 10 seconds
            maximumAge: 0              // Don't use cached location
        }
    );
};

// ========================================
// USAGE IN REACT COMPONENT
// ========================================

// 1. Add state for loading
const [gettingLocation, setGettingLocation] = useState(false);

// 2. Add state for form data
const [formData, setFormData] = useState({
    latitude: '',
    longitude: '',
    city: '',
    address: ''
});

// 3. Add button to trigger location
<button
    type="button"
    onClick={getCurrentLocation}
    disabled={gettingLocation}
    className="btn btn-primary"
>
    {gettingLocation ? (
        <>
            <div className="spinner"></div>
            Getting your location...
        </>
    ) : (
        <>
            <Navigation size={20} />
            Use My Current Location
        </>
    )}
</button>

// ========================================
// ALTERNATIVE: SIMPLE VERSION (NO CITY DETECTION)
// ========================================

const getLocationSimple = () => {
    if (!navigator.geolocation) {
        alert('Geolocation not supported');
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude.toFixed(8);
            const lon = position.coords.longitude.toFixed(8);
            
            console.log('Latitude:', lat);
            console.log('Longitude:', lon);
            
            // Use the coordinates
            setFormData({
                ...formData,
                latitude: lat,
                longitude: lon
            });
            
            alert(`Location captured!\nLat: ${lat}\nLon: ${lon}`);
        },
        (error) => {
            alert('Error getting location: ' + error.message);
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
};

// ========================================
// REVERSE GEOCODING API OPTIONS
// ========================================

// Option 1: OpenStreetMap Nominatim (FREE, used above)
// URL: https://nominatim.openstreetmap.org/reverse
// Pros: Free, no API key needed
// Cons: Rate limited (1 request per second)

// Option 2: Google Maps Geocoding API (PAID)
// URL: https://maps.googleapis.com/maps/api/geocode/json
// Requires: API key
// Example:
const reverseGeocodeGoogle = async (lat, lon) => {
    const apiKey = 'YOUR_GOOGLE_API_KEY';
    const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lon}&key=${apiKey}`
    );
    const data = await response.json();
    return data.results[0]?.address_components;
};

// Option 3: LocationIQ (FREE tier available)
// URL: https://us1.locationiq.com/v1/reverse.php
// Requires: API key (free tier: 5000 requests/day)
const reverseGeocodeLocationIQ = async (lat, lon) => {
    const apiKey = 'YOUR_LOCATIONIQ_KEY';
    const response = await fetch(
        `https://us1.locationiq.com/v1/reverse.php?key=${apiKey}&lat=${lat}&lon=${lon}&format=json`
    );
    const data = await response.json();
    return data.address;
};

// ========================================
// TESTING IN BROWSER CONSOLE
// ========================================

// Test 1: Check if geolocation is available
if (navigator.geolocation) {
    console.log('✅ Geolocation is supported');
} else {
    console.log('❌ Geolocation is NOT supported');
}

// Test 2: Get current position
navigator.geolocation.getCurrentPosition(
    (pos) => {
        console.log('Latitude:', pos.coords.latitude);
        console.log('Longitude:', pos.coords.longitude);
        console.log('Accuracy:', pos.coords.accuracy, 'meters');
    },
    (err) => console.error('Error:', err.message),
    { enableHighAccuracy: true }
);

// Test 3: Reverse geocode coordinates (Bishoftu example)
fetch('https://nominatim.openstreetmap.org/reverse?format=json&lat=8.7530&lon=38.9830&zoom=10&addressdetails=1', {
    headers: { 'User-Agent': 'TestApp/1.0' }
})
.then(r => r.json())
.then(d => {
    console.log('City:', d.address?.city || d.address?.town);
    console.log('Full address:', d.display_name);
    console.log('All data:', d);
});

// ========================================
// COMMON ISSUES & SOLUTIONS
// ========================================

// Issue 1: "User denied geolocation"
// Solution: User needs to allow location access in browser
// Chrome: Click lock icon in address bar → Site settings → Location → Allow

// Issue 2: "Geolocation not supported"
// Solution: Use HTTPS (geolocation doesn't work on HTTP)

// Issue 3: Low accuracy
// Solution: Use enableHighAccuracy: true (uses GPS instead of WiFi/IP)

// Issue 4: Timeout
// Solution: Increase timeout value or check GPS signal

// Issue 5: Wrong city detected
// Solution: This is normal - reverse geocoding isn't 100% accurate
// User can manually correct the city name

// ========================================
// COORDINATES FOR ETHIOPIAN CITIES
// ========================================

const ethiopianCities = {
    'Addis Ababa': { lat: 9.0320, lon: 38.7469 },
    'Bishoftu': { lat: 8.7530, lon: 38.9830 },
    'Dire Dawa': { lat: 9.5930, lon: 41.8660 },
    'Mekelle': { lat: 13.4967, lon: 39.4753 },
    'Gondar': { lat: 12.6000, lon: 37.4667 },
    'Hawassa': { lat: 7.0500, lon: 38.4833 },
    'Bahir Dar': { lat: 11.5933, lon: 37.3905 },
    'Jimma': { lat: 7.6667, lon: 36.8333 },
    'Adama': { lat: 8.5400, lon: 39.2700 },
    'Dessie': { lat: 11.1333, lon: 39.6333 }
};

// Test reverse geocoding for a city
const testCity = async (cityName) => {
    const coords = ethiopianCities[cityName];
    if (!coords) {
        console.log('City not found');
        return;
    }
    
    const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.lat}&lon=${coords.lon}&zoom=10&addressdetails=1`,
        { headers: { 'User-Agent': 'TestApp/1.0' } }
    );
    const data = await response.json();
    console.log(`${cityName}:`, data.address?.city || data.address?.town || 'Not detected');
};

// Test all cities
Object.keys(ethiopianCities).forEach(city => testCity(city));

// ========================================
// COMPLETE WORKING EXAMPLE
// ========================================

// HTML
/*
<button id="getLocationBtn">Get My Location</button>
<div id="result"></div>
*/

// JavaScript
document.getElementById('getLocationBtn').addEventListener('click', () => {
    const resultDiv = document.getElementById('result');
    resultDiv.innerHTML = 'Getting location...';
    
    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const lat = position.coords.latitude.toFixed(8);
            const lon = position.coords.longitude.toFixed(8);
            
            resultDiv.innerHTML = `
                <p>Latitude: ${lat}</p>
                <p>Longitude: ${lon}</p>
                <p>Detecting city...</p>
            `;
            
            try {
                const response = await fetch(
                    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`,
                    { headers: { 'User-Agent': 'MyApp/1.0' } }
                );
                const data = await response.json();
                const city = data.address?.city || data.address?.town || 'Unknown';
                
                resultDiv.innerHTML = `
                    <p>✅ Location captured!</p>
                    <p>Latitude: ${lat}</p>
                    <p>Longitude: ${lon}</p>
                    <p>City: ${city}</p>
                    <p>Address: ${data.display_name}</p>
                `;
            } catch (error) {
                resultDiv.innerHTML += `<p>⚠️ Could not detect city</p>`;
            }
        },
        (error) => {
            resultDiv.innerHTML = `<p>❌ Error: ${error.message}</p>`;
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
});
