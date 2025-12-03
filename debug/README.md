# SmartMove Debug Kit

Complete debugging toolkit for testing the city-aware SmartMove traffic management system.

## 📁 File Structure

```
debug/
├── simulate.js          # City-switch traffic simulator
├── socket-client.js     # Interactive Socket.IO test client
├── curl-tests.sh        # Curl command test suite
└── README.md            # This file
```

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd debug
npm install axios socket.io-client
```

### 2. Run Traffic Simulator

```bash
node simulate.js
```

**What it does:**
- Generates 10 vehicles per city
- Switches between Bangalore → Mumbai → Delhi every 3 seconds
- Sends vehicle updates every 500ms
- Notifies backend of city changes

### 3. Run Socket.IO Test Client

```bash
node socket-client.js
```

**What it does:**
- Connects to Socket.IO server
- Joins city rooms
- Logs all events in real-time
- Provides interactive terminal for city switching

### 4. Run Curl Tests

```bash
bash curl-tests.sh
```

**What it does:**
- Tests all API endpoints
- Sends vehicle updates for each city
- Verifies city tagging
- Checks route planning

---

## 📊 Expected Console Output

### Traffic Simulator (`simulate.js`)

**Normal Operation:**
```
🚀 SmartMove City-Switch Traffic Simulator

Configuration:
  Backend URL: http://localhost:5000
  City Switch Interval: 3000ms
  Update Interval: 500ms
  Vehicles per City: 10

🏙️  SWITCHING TO: BANGALORE

✓ Backend notified: City set to bangalore

✓ Sent: VEH-BANGALORE-A3F2E1 in bangalore (45 km/h)
✓ Sent: VEH-BANGALORE-B7C4D2 in bangalore (62 km/h)
✓ Sent: VEH-BANGALORE-C1E5F3 in bangalore (38 km/h)
...

🏙️  SWITCHING TO: MUMBAI

✓ Backend notified: City set to mumbai

✓ Sent: VEH-MUMBAI-D4F6A1 in mumbai (51 km/h)
✓ Sent: VEH-MUMBAI-E2B8C5 in mumbai (44 km/h)
...
```

**Error Scenarios:**
```
✗ Failed to send VEH-XXX: connect ECONNREFUSED 127.0.0.1:5000
  → Backend is not running

✗ Failed to notify backend: Request failed with status code 400
  → Invalid city ID or API endpoint issue
```

---

### Socket.IO Test Client (`socket-client.js`)

**Normal Operation:**
```
🚀 SmartMove Socket.IO Test Client

Connecting to: http://localhost:5000
Initial city: bangalore

🔌 Connecting to http://localhost:5000...

✅ Connected to Socket.IO server
   Socket ID: abc123xyz

🏙️  Joining city: BANGALORE
✓ Joined bangalore room

📊 [traffic:update] City: bangalore, Vehicles: 10, Congestion: 45%
🚗 [vehicle:update] VEH-BANGALORE-A3F2E1 - bangalore - Speed: 45 km/h
🚗 [vehicle:update] VEH-BANGALORE-B7C4D2 - bangalore - Speed: 62 km/h
🏙️  [city:changed] New city: mumbai - Mumbai, Maharashtra

smartmove> 
```

**Interactive Commands:**
```
smartmove> cities

🏙️  Available Cities:
  → bangalore
    mumbai
    delhi
    hyderabad
    chennai
    pune
    kolkata
    ahmedabad

smartmove> switch mumbai

👋 Leaving city: BANGALORE
✓ Left bangalore room

🏙️  Joining city: MUMBAI
✓ Joined mumbai room

smartmove> stats

📊 Event Statistics:
──────────────────────────────────────────────────
   traffic:update                 45
   vehicle:update                 230
   city:changed                   3
──────────────────────────────────────────────────
```

**Error Scenarios:**
```
⚠️  Connection error: connect ECONNREFUSED
  → Backend Socket.IO server not running

❌ Disconnected: transport close
  → Backend crashed or restarted

⚠️  Socket not connected. Cannot join city.
  → Trying to join before connection established
```

---

### Curl Tests (`curl-tests.sh`)

**Normal Operation:**
```
========================================
1. CITY MANAGEMENT TESTS
========================================

TEST: Get current city
curl -X GET http://localhost:5000/api/city/current

{"city":"bangalore","id":"bangalore","name":"Bangalore","state":"Karnataka",...}

TEST: Select Mumbai
curl -X POST http://localhost:5000/api/city/select -H 'Content-Type: application/json' -d '{"cityId":"mumbai"}'

{"success":true,"previousCity":"bangalore","currentCity":"mumbai",...}

========================================
2. VEHICLE UPDATE TESTS
========================================

TEST: Send Bangalore vehicle update
curl -X POST http://localhost:5000/api/vehicles/update -H 'Content-Type: application/json' -d '{...}'

{"success":true,"vehicleId":"VEH-BLR-TEST01"}

========================================
6. VERIFY CITY TAGGING
========================================

{
  "activeVehicles": [
    {
      "vehicleId": "VEH-BLR-1",
      "city": "bangalore",
      "lat": 12.9716,
      "lon": 77.5946,
      ...
    },
    {
      "vehicleId": "VEH-MUM-1",
      "city": "mumbai",
      "lat": 19.0760,
      "lon": 72.8777,
      ...
    }
  ],
  "congestionScore": 42,
  "timestamp": "2024-12-02T08:30:00.000Z"
}
```

**Error Scenarios:**
```
curl: (7) Failed to connect to localhost port 5000: Connection refused
  → Backend not running

{"error":"Invalid city ID","availableCities":["bangalore","mumbai",...]}
  → Invalid city in request

{"error":"Missing required fields"}
  → Malformed vehicle update payload
```

---

## 🔍 Debugging Checklist

### Backend Issues

**Problem:** Vehicles not appearing on map

**Check:**
1. Backend running? `curl http://localhost:5000/api/traffic/snapshot`
2. Vehicles have `city` field? Check curl test output
3. Socket.IO connected? Check socket-client.js output
4. City selected? `curl http://localhost:5000/api/city/current`

**Problem:** City switching not working

**Check:**
1. `/api/city/select` endpoint working? Run curl test
2. Socket.IO emitting `city:changed`? Check socket-client.js
3. Frontend receiving events? Check browser console

### Frontend Issues

**Problem:** Map not centering on city

**Check:**
1. City selected in localStorage? Check Application tab
2. CityContext initialized? Check React DevTools
3. LiveMap receiving selectedCity prop? Check component props

**Problem:** Vehicles not updating

**Check:**
1. Socket.IO connected? Check browser Network tab
2. Receiving `traffic:update` events? Check browser console
3. AppContext updating state? Check React DevTools

---

## 🎯 Testing Scenarios

### Scenario 1: City Switch Flow

1. Start backend: `npm start` (in backend/)
2. Start simulator: `node simulate.js`
3. Start socket client: `node socket-client.js`
4. Watch for city changes every 3 seconds
5. Verify vehicles clear and regenerate

**Expected:**
- Simulator logs city switch
- Socket client receives `city:changed` event
- New vehicles appear with new city tag

### Scenario 2: Multi-City Vehicles

1. Run curl batch test: `bash curl-tests.sh`
2. Check traffic snapshot
3. Verify each vehicle has correct `city` field

**Expected:**
```json
{
  "activeVehicles": [
    {"vehicleId": "VEH-BLR-1", "city": "bangalore", ...},
    {"vehicleId": "VEH-MUM-1", "city": "mumbai", ...},
    {"vehicleId": "VEH-DEL-1", "city": "delhi", ...}
  ]
}
```

### Scenario 3: Socket Room Management

1. Start socket client
2. Join "bangalore": `switch bangalore`
3. Start simulator (set to bangalore)
4. Verify receiving vehicle updates
5. Switch to "mumbai": `switch mumbai`
6. Verify only receiving mumbai updates

**Expected:**
- Only events for current city room
- No cross-city event leakage

---

## 🛠️ Configuration

### Change Backend URL

**In `simulate.js`:**
```javascript
const BACKEND_URL = 'http://your-server:5000';
```

**In `socket-client.js`:**
```javascript
const SOCKET_URL = 'http://your-server:5000';
```

**In `curl-tests.sh`:**
```bash
BASE_URL="http://your-server:5000"
```

### Adjust Timing

**In `simulate.js`:**
```javascript
const CITY_SWITCH_INTERVAL = 5000; // 5 seconds
const UPDATE_INTERVAL = 1000;      // 1 second
const VEHICLES_PER_CITY = 20;      // 20 vehicles
```

---

## 📝 Common Issues

### Issue: `Cannot find module 'axios'`

**Solution:**
```bash
npm install axios socket.io-client
```

### Issue: `Permission denied` on curl-tests.sh

**Solution:**
```bash
chmod +x curl-tests.sh
bash curl-tests.sh
```

### Issue: Socket client not receiving events

**Solution:**
1. Check backend Socket.IO is running
2. Verify port 5000 is accessible
3. Check firewall settings
4. Try `telnet localhost 5000`

---

## 🎓 Understanding the Output

### Traffic Update Event
```
📊 [traffic:update] City: bangalore, Vehicles: 10, Congestion: 45%
```
- **City:** Current city
- **Vehicles:** Number of active vehicles
- **Congestion:** 0-100% score

### Vehicle Update Event
```
🚗 [vehicle:update] VEH-BLR-A3F2E1 - bangalore - Speed: 45 km/h
```
- **VEH-BLR-A3F2E1:** Unique vehicle ID
- **bangalore:** City tag
- **45 km/h:** Current speed

### City Changed Event
```
🏙️  [city:changed] New city: mumbai - Mumbai, Maharashtra
```
- Backend switched to new city
- All clients should update

---

## 🚀 Next Steps

After verifying basic functionality:

1. **Test with Frontend:**
   - Open http://localhost:5173
   - Select a city
   - Watch vehicles appear
   - Verify map centers correctly

2. **Test Routes:**
   - Go to Routes page
   - Plan a route
   - Verify it's within city bounds

3. **Test Analytics:**
   - Check congestion charts
   - Verify city-specific data

---

## 📞 Support

If you encounter issues:

1. Check this README
2. Review expected console output
3. Run debug scripts
4. Check browser console
5. Verify all services running

**Services Checklist:**
- [ ] Backend (port 5000)
- [ ] Frontend (port 5173)
- [ ] ML Model Service (port 8000)
- [ ] Simulator (Python or Node.js)

---

**Happy Debugging! 🐛🔧**
