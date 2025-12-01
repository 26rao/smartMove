# TomTom Traffic API Setup Guide

## Overview

SmartMove uses the TomTom Traffic API for real-time city traffic data. This guide will help you set up your TomTom API key.

## Getting Your API Key

### 1. Create a TomTom Developer Account

1. Visit [TomTom Developer Portal](https://developer.tomtom.com/)
2. Click "Sign Up" or "Get Started"
3. Fill in your details and create an account
4. Verify your email address

### 2. Create an Application

1. Log in to your TomTom Developer account
2. Navigate to "Dashboard" → "My Apps"
3. Click "Create a new app"
4. Fill in the application details:
   - **App Name**: SmartMove Traffic System
   - **Description**: Smart city traffic management system
5. Click "Create App"

### 3. Get Your API Key

1. In your app dashboard, you'll see your API key
2. Copy the **Consumer API Key** (not the secret)
3. Keep this key secure and never commit it to version control

## Configuration

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Open the `.env` file (create it if it doesn't exist):
   ```bash
   # Windows
   notepad .env
   
   # Mac/Linux
   nano .env
   ```

3. Add your TomTom API key:
   ```
   TOMTOM_KEY=your_actual_api_key_here
   CITY_POLL_MS=15000
   PORT=5000
   ```

4. Save the file

5. Restart the backend server:
   ```bash
   npm start
   ```

## API Endpoints Used

### 1. Geocoding API
Converts city names to coordinates.

**Endpoint:**
```
GET https://api.tomtom.com/search/2/geocode/{city}.json?key={TOMTOM_KEY}
```

**Example:**
```
GET https://api.tomtom.com/search/2/geocode/Bangalore.json?key=YOUR_KEY
```

### 2. Traffic Flow API
Gets real-time traffic data for a location.

**Endpoint:**
```
GET https://api.tomtom.com/traffic/services/4/flowSegmentData/absolute/10/json
  ?point={lat},{lon}
  &key={TOMTOM_KEY}
```

**Example:**
```
GET https://api.tomtom.com/traffic/services/4/flowSegmentData/absolute/10/json
  ?point=12.9716,77.5946
  &key=YOUR_KEY
```

## Fallback Behavior

SmartMove includes fallback mechanisms if the TomTom API is unavailable:

### Fallback Cities
If geocoding fails, the system uses pre-configured coordinates for major Indian cities:
- Bangalore: 12.9716, 77.5946
- Mumbai: 19.0760, 72.8777
- Delhi: 28.7041, 77.1025
- New Delhi: 28.6139, 77.2090
- Chennai: 13.0827, 80.2707
- Kolkata: 22.5726, 88.3639
- Hyderabad: 17.3850, 78.4867
- Pune: 18.5204, 73.8567

### Mock Traffic Data
If the Traffic Flow API is unavailable, the system generates realistic mock data:
- Random current speed (20-80 km/h)
- Fixed free flow speed (60 km/h)
- Calculated congestion levels
- Status determination (smooth/light/moderate/heavy)

## Testing Your Setup

### 1. Test Without API Key
```bash
# Search for a fallback city
curl "http://localhost:5000/api/city?name=Bangalore"
```

Expected: Should return coordinates and mock traffic data

### 2. Test With API Key
```bash
# Search for any city
curl "http://localhost:5000/api/city?name=London"
```

Expected: Should return real coordinates from TomTom and traffic data

### 3. Frontend Testing
1. Open SmartMove: http://localhost:5173/map
2. Type a city name in the search bar
3. Click "Search"
4. Verify:
   - Map centers to the city
   - Traffic data displays
   - Updates every 15 seconds

## Rate Limits

### Free Tier Limits
- **Geocoding**: 2,500 requests/day
- **Traffic Flow**: 2,500 requests/day

### Recommendations
1. **Use Fallback Cities**: For frequently searched cities, use the fallback coordinates
2. **Adjust Polling**: Increase `CITY_POLL_MS` to reduce API calls
3. **Cache Results**: Consider implementing geocoding cache

## Troubleshooting

### "City not found" Error
- **Cause**: City name not recognized or API key invalid
- **Solution**: 
  - Check API key is correct
  - Try a major city name
  - Use fallback cities

### "Failed to fetch traffic data" Error
- **Cause**: API quota exceeded or network issue
- **Solution**:
  - Check API usage in TomTom dashboard
  - Verify network connectivity
  - System will use mock data automatically

### No Updates After 15 Seconds
- **Cause**: Polling not started or stopped
- **Solution**:
  - Check backend logs for polling messages
  - Verify `CITY_POLL_MS` is set correctly
  - Restart backend server

## Environment Variables Reference

```bash
# Required
TOMTOM_KEY=your_tomtom_api_key_here

# Optional (with defaults)
CITY_POLL_MS=15000    # Polling interval in milliseconds
PORT=5000             # Backend server port
```

## Security Best Practices

1. **Never Commit API Keys**
   - Add `.env` to `.gitignore`
   - Use environment variables in production

2. **Restrict API Key**
   - In TomTom dashboard, restrict key to specific domains
   - Enable only required APIs (Geocoding, Traffic Flow)

3. **Monitor Usage**
   - Regularly check TomTom dashboard
   - Set up usage alerts
   - Monitor for unusual activity

## Production Deployment

### Environment Variables
Set these in your production environment:
```bash
TOMTOM_KEY=production_api_key
CITY_POLL_MS=30000  # Longer interval for production
PORT=5000
```

### Recommendations
1. Use a paid TomTom plan for higher limits
2. Implement Redis for distributed polling
3. Add request caching
4. Set up monitoring and alerts
5. Use CDN for static assets

## Support

- **TomTom Documentation**: https://developer.tomtom.com/traffic-api/documentation
- **SmartMove Issues**: Check backend logs for detailed error messages
- **API Status**: https://developer.tomtom.com/status

## Summary

✅ **With API Key**: Real-time traffic data for any city worldwide
✅ **Without API Key**: Fallback cities with mock traffic data
✅ **Automatic Fallback**: System continues working even if API fails

The system is designed to work seamlessly with or without the TomTom API key!
