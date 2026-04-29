# ✅ Improved Location Detection

## What's New

### 1. Accuracy Warning
- Shows GPS accuracy in meters
- Warns if accuracy is > 100 meters
- Lets user decide whether to use low-accuracy location or try again

### 2. Better City Detection
Now tries multiple fields to find the city name:
- `city` - Main city name
- `town` - For smaller towns
- `municipality` - Administrative area
- `suburb` - Neighborhood/suburb name
- `village` - For rural areas
- Fallback: First part of full address

### 3. Higher Zoom Level
Changed from `zoom=10` to `zoom=18` for more precise reverse geocoding

### 4. Pick Location on Map
New button that:
- Opens Google Maps at current/default location
- Shows instructions for manually picking location
- Useful when auto-detection is wrong

## Features

### Auto-Detect Location Button
```javascript
// Gets GPS coordinates with high accuracy
// Shows accuracy in meters
// Automatically detects city name
// Warns if accuracy is low
```

**What it does:**
1. Requests GPS permission from browser
2. Gets precise coordinates (latitude, longitude)
3. Checks accuracy (warns if > 100m)
4. Reverse geocodes to get city name
5. Shows success message with accuracy

### Pick on Map Button
```javascript
// Opens Google Maps
// User can manually pick exact location
// Copy coordinates and paste back
```

**How to use:**
1. Click "Pick on Map"
2. Map opens in new tab
3. Find your exact location
4. Right-click on the location
5. Click on coordinates (e.g., "8.7530, 38.9830")
6. Copy the coordinates
7. Paste in Latitude/Longitude fields

## Code Changes

### Improved getCurrentLocation()

```javascript
const getCurrentLocation = () => {
    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const lat = position.coords.latitude.toFixed(8);
            const lon = position.coords.longitude.toFixed(8);
            const accuracy = position.coords.accuracy;
            
            // NEW: Accuracy warning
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
            
            // Set coordinates
            setFormData(prev => ({
                ...prev,
                latitude: lat,
                longitude: lon
            }));
            
            // NEW: Better reverse geocoding
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=18&addressdetails=1`,
                { headers: { 'User-Agent': 'SeraInventory/1.0' } }
            );
            
            const data = await response.json();
            const address = data.address || {};
            
            // NEW: Try multiple fields
            let city = address.city || 
                     address.town || 
                     address.municipality ||
                     address.suburb ||
                     address.village ||
                     '';
            
            // NEW: Fallback to first part of address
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
            
            // NEW: Show accuracy in success message
            const successMsg = document.createElement('div');
            successMsg.innerHTML = `✅ Location captured! (±${Math.round(accuracy)}m accuracy)`;
            // ... show message
        },
        (error) => {
            // Error handling
        },
        {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        }
    );
};
```

### New pickLocationOnMap()

```javascript
const pickLocationOnMap = () => {
    // Use current coordinates or default to Bishoftu
    const currentLat = formData.latitude || '8.7530';
    const currentLon = formData.longitude || '38.9830';
    const mapsUrl = `https://www.google.com/maps/@${currentLat},${currentLon},15z`;
    
    // Show instructions
    alert(
        '📍 Pick Your Location on Map:\n\n' +
        '1. A map will open in a new tab\n' +
        '2. Find your exact location\n' +
        '3. Right-click on your location\n' +
        '4. Click on the coordinates (e.g., "8.7530, 38.9830")\n' +
        '5. Copy the coordinates\n' +
        '6. Come back and paste them in the Latitude/Longitude fields'
    );
    
    // Open map in new tab
    window.open(mapsUrl, '_blank');
};
```

## UI Changes

### Before:
- Single "Use My Current Location" button
- No accuracy information
- No manual option

### After:
- Two buttons side by side:
  - "Auto-Detect Location" (green)
  - "Pick on Map" (blue)
- Shows accuracy in success message
- Link to view location on Google Maps
- Better visual feedback

## Benefits

### For Users:
✅ Know if GPS accuracy is good or bad  
✅ Can manually pick location if auto-detect is wrong  
✅ Better city detection (works for towns, suburbs, villages)  
✅ Can verify location on Google Maps  
✅ More control over location accuracy  

### For Shop Owners:
✅ More accurate shop locations  
✅ Better customer experience  
✅ Easier to set up location  
✅ Can fix wrong auto-detected locations  

### For Customers:
✅ More accurate directions to shops  
✅ Better search results by location  
✅ Confidence in shop locations  

## Testing

### Test Auto-Detect:
1. Go to Shop Settings
2. Click "Auto-Detect Location"
3. Allow location permission
4. Check accuracy in success message
5. Verify coordinates and city are correct

### Test Low Accuracy Warning:
1. Turn off WiFi (use mobile data only)
2. Click "Auto-Detect Location"
3. Should show accuracy warning if > 100m
4. Can choose to use it or try again

### Test Pick on Map:
1. Click "Pick on Map"
2. Map opens in new tab
3. Find your location
4. Right-click → Copy coordinates
5. Paste in Latitude/Longitude fields
6. Save settings

### Test City Detection:
Test in different locations:
- Major city (Addis Ababa) → Should detect "Addis Ababa"
- Small town (Bishoftu) → Should detect "Bishoftu"
- Suburb → Should detect suburb or city name
- Village → Should detect village or nearby town

## Common Scenarios

### Scenario 1: Perfect GPS Signal
- Accuracy: 5-20 meters
- No warning shown
- City detected correctly
- ✅ Everything works perfectly

### Scenario 2: Indoor/Poor Signal
- Accuracy: 100-500 meters
- ⚠️ Warning shown
- User can choose to use it or try again
- City might be detected but less precise

### Scenario 3: Wrong City Detected
- Auto-detect shows wrong city
- User clicks "Pick on Map"
- Manually selects correct location
- Copies coordinates
- Pastes and saves
- ✅ Correct location set

### Scenario 4: No GPS Available
- Browser doesn't support geolocation
- Or user denies permission
- User clicks "Pick on Map"
- Manually finds location
- Copies coordinates
- ✅ Location set without GPS

## Accuracy Levels

| Accuracy | Quality | Source | Action |
|----------|---------|--------|--------|
| 0-20m | Excellent | GPS | ✅ Use it |
| 20-50m | Good | GPS | ✅ Use it |
| 50-100m | Fair | GPS/WiFi | ✅ Use it |
| 100-500m | Poor | WiFi/Cell | ⚠️ Warning |
| 500m+ | Very Poor | IP | ⚠️ Warning |

## Troubleshooting

### City not detected:
- Try "Pick on Map" instead
- Manually enter city name
- Check if location is in remote area

### Wrong city detected:
- Use "Pick on Map" to correct
- Or manually edit city field
- Save settings

### Low accuracy warning:
- Move outdoors
- Enable WiFi for better accuracy
- Wait a few seconds and try again
- Or use "Pick on Map"

### Permission denied:
- Check browser settings
- Allow location access
- Or use "Pick on Map" instead

## Files Changed

- `client/app/settings/shop/page.js` - Updated location detection logic and UI

## Deployment

```bash
# Build frontend
cd client
npm run build

# Or use deployment script
BUILD_AND_PACKAGE.bat
```

## Summary

The location detection is now more robust with:
- Accuracy warnings
- Better city detection
- Manual map picking option
- Visual feedback
- Google Maps integration

Users have full control over their location accuracy and can easily correct any mistakes.
