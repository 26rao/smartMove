import time
import requests
import random
import uuid
from datetime import datetime

# Configuration
BACKEND_URL = "http://localhost:5000/api/vehicles/update"
BASE_LAT = 28.6139  # Delhi coordinates
BASE_LON = 77.2090
UPDATE_INTERVAL = 0.5  # seconds between updates

# Vehicle pool
active_vehicles = {}
MAX_VEHICLES = 20

def generate_vehicle_id():
    """Generate a unique vehicle ID"""
    return f"VEH-{str(uuid.uuid4())[:8].upper()}"

def generate_random_position():
    """Generate random position near base coordinates"""
    # Add random offset (approximately 2km radius)
    lat_offset = (random.random() - 0.5) * 0.02
    lon_offset = (random.random() - 0.5) * 0.02
    
    return {
        "lat": BASE_LAT + lat_offset,
        "lon": BASE_LON + lon_offset
    }

def update_vehicle_position(vehicle):
    """Update vehicle position with realistic movement"""
    # Move vehicle slightly based on heading and speed
    speed_kmh = vehicle["speed"]
    heading_rad = vehicle["heading"] * (3.14159 / 180)
    
    # Convert speed to degrees per second (very rough approximation)
    # 1 degree ≈ 111 km
    distance_per_update = (speed_kmh / 111000) * UPDATE_INTERVAL
    
    vehicle["lat"] += distance_per_update * random.uniform(0.8, 1.2) * (random.random() - 0.5)
    vehicle["lon"] += distance_per_update * random.uniform(0.8, 1.2) * (random.random() - 0.5)
    
    # Randomly adjust speed (simulate traffic conditions)
    vehicle["speed"] = max(0, min(80, vehicle["speed"] + random.uniform(-5, 5)))
    
    # Occasionally change heading
    if random.random() < 0.1:
        vehicle["heading"] = (vehicle["heading"] + random.randint(-30, 30)) % 360
    
    return vehicle

def create_new_vehicle():
    """Create a new vehicle with random properties"""
    position = generate_random_position()
    
    return {
        "vehicle_id": generate_vehicle_id(),
        "lat": position["lat"],
        "lon": position["lon"],
        "speed": random.uniform(10, 60),  # km/h
        "heading": random.randint(0, 359),  # degrees
        "timestamp": int(time.time() * 1000)  # milliseconds
    }

def send_vehicle_update(vehicle):
    """Send vehicle update to backend"""
    try:
        vehicle["timestamp"] = int(time.time() * 1000)
        response = requests.post(BACKEND_URL, json=vehicle, timeout=2)
        
        if response.status_code == 200:
            print(f"✅ {vehicle['vehicle_id']}: Lat={vehicle['lat']:.4f}, Lon={vehicle['lon']:.4f}, Speed={vehicle['speed']:.1f} km/h")
            return True
        else:
            print(f"❌ Failed to send update for {vehicle['vehicle_id']}: {response.status_code}")
            return False
    except requests.exceptions.RequestException as e:
        print(f"⚠️  Connection error: {e}")
        return False

def main():
    """Main simulation loop"""
    print("🚗 SmartMove Vehicle Simulator")
    print(f"📡 Backend URL: {BACKEND_URL}")
    print(f"📍 Base Location: {BASE_LAT}, {BASE_LON}")
    print(f"🔄 Update Interval: {UPDATE_INTERVAL}s")
    print(f"🚙 Max Vehicles: {MAX_VEHICLES}")
    print("\n" + "="*60)
    print("Starting simulation...\n")
    
    iteration = 0
    
    while True:
        try:
            iteration += 1
            
            # Add new vehicles randomly (up to MAX_VEHICLES)
            if len(active_vehicles) < MAX_VEHICLES and random.random() < 0.3:
                new_vehicle = create_new_vehicle()
                active_vehicles[new_vehicle["vehicle_id"]] = new_vehicle
                print(f"🆕 New vehicle added: {new_vehicle['vehicle_id']}")
            
            # Remove vehicles randomly (simulate vehicles leaving area)
            if len(active_vehicles) > 5 and random.random() < 0.1:
                vehicle_to_remove = random.choice(list(active_vehicles.keys()))
                del active_vehicles[vehicle_to_remove]
                print(f"👋 Vehicle removed: {vehicle_to_remove}")
            
            # Update and send all active vehicles
            print(f"\n--- Iteration {iteration} | Active Vehicles: {len(active_vehicles)} ---")
            
            for vehicle_id in list(active_vehicles.keys()):
                vehicle = active_vehicles[vehicle_id]
                
                # Update position
                vehicle = update_vehicle_position(vehicle)
                active_vehicles[vehicle_id] = vehicle
                
                # Send update to backend
                send_vehicle_update(vehicle)
            
            # Wait before next update
            time.sleep(UPDATE_INTERVAL)
            
        except KeyboardInterrupt:
            print("\n\n🛑 Simulation stopped by user")
            print(f"📊 Total iterations: {iteration}")
            print(f"🚙 Final vehicle count: {len(active_vehicles)}")
            break
        except Exception as e:
            print(f"❌ Error in simulation loop: {e}")
            time.sleep(1)

if __name__ == "__main__":
    main()
