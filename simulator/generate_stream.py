import time
import requests
import random
import uuid
from datetime import datetime
from city_config import get_city, get_city_bounds, CITIES

# Configuration
BACKEND_URL = "http://localhost:5000/api/vehicles/update"
CITY_URL = "http://localhost:5000/api/city/current"
UPDATE_INTERVAL = 0.5  # seconds between updates

# Vehicle pool
active_vehicles = {}
MAX_VEHICLES = 20

# Current city (default)
current_city = 'bangalore'
city_bounds = None

def fetch_current_city():
    """Fetch current city from backend"""
    global current_city, city_bounds
    try:
        response = requests.get(CITY_URL, timeout=2)
        if response.status_code == 200:
            data = response.json()
            new_city = data.get('city', 'bangalore')
            if new_city != current_city:
                print(f"🏙️  City changed: {current_city} → {new_city}")
                current_city = new_city
                city_bounds = get_city_bounds(current_city)
                # Clear existing vehicles when city changes
                active_vehicles.clear()
                print(f"✨ Cleared vehicles, now generating for {new_city}")
    except Exception as e:
        print(f"⚠️  Could not fetch city: {e}")
        # Use default
        if not city_bounds:
            city_bounds = get_city_bounds(current_city)

def generate_vehicle_id():
    """Generate a unique vehicle ID"""
    return f"VEH-{str(uuid.uuid4())[:8].upper()}"

def generate_random_position():
    """Generate random position within current city bounds"""
    global city_bounds
    
    if not city_bounds:
        city_bounds = get_city_bounds(current_city)
    
    # Generate position within city bounds
    lat = random.uniform(city_bounds['south'], city_bounds['north'])
    lon = random.uniform(city_bounds['west'], city_bounds['east'])
    
    return {
        "lat": lat,
        "lon": lon
    }

def is_within_bounds(lat, lon):
    """Check if position is within city bounds"""
    global city_bounds
    
    if not city_bounds:
        return True
    
    return (city_bounds['south'] <= lat <= city_bounds['north'] and
            city_bounds['west'] <= lon <= city_bounds['east'])

def update_vehicle_position(vehicle):
    """Update vehicle position with realistic movement"""
    # Move vehicle slightly based on heading and speed
    speed_kmh = vehicle["speed"]
    heading_rad = vehicle["heading"] * (3.14159 / 180)
    
    # Convert speed to degrees per second (very rough approximation)
    # 1 degree ≈ 111 km
    distance_per_update = (speed_kmh / 111000) * UPDATE_INTERVAL
    
    new_lat = vehicle["lat"] + distance_per_update * random.uniform(0.8, 1.2) * (random.random() - 0.5)
    new_lon = vehicle["lon"] + distance_per_update * random.uniform(0.8, 1.2) * (random.random() - 0.5)
    
    # Check if new position is within bounds
    if is_within_bounds(new_lat, new_lon):
        vehicle["lat"] = new_lat
        vehicle["lon"] = new_lon
    else:
        # If out of bounds, reverse direction
        vehicle["heading"] = (vehicle["heading"] + 180) % 360
    
    # Randomly adjust speed (simulate traffic conditions)
    vehicle["speed"] = max(0, min(80, vehicle["speed"] + random.uniform(-5, 5)))
    
    # Occasionally change heading
    if random.random() < 0.1:
        vehicle["heading"] = (vehicle["heading"] + random.randint(-30, 30)) % 360
    
    return vehicle

def create_vehicle():
    """Create a new vehicle"""
    pos = generate_random_position()
    vehicle_types = ["car", "bus", "truck", "bike"]
    
    return {
        "vehicle_id": generate_vehicle_id(),
        "lat": pos["lat"],
        "lon": pos["lon"],
        "speed": random.randint(20, 60),
        "heading": random.randint(0, 359),
        "vehicle_type": random.choice(vehicle_types),
        "timestamp": datetime.now().isoformat(),
        "city": current_city  # Add city to vehicle data
    }

def send_vehicle_update(vehicle):
    """Send vehicle update to backend"""
    try:
        response = requests.post(BACKEND_URL, json=vehicle, timeout=1)
        if response.status_code != 200:
            print(f"⚠️  Failed to update vehicle {vehicle['vehicle_id']}: {response.status_code}")
    except requests.exceptions.RequestException as e:
        print(f"❌ Error sending update: {e}")

def main():
    """Main simulation loop"""
    global current_city, city_bounds
    
    print("🚗 SmartMove Vehicle Simulator Starting...")
    print(f"🏙️  Initial city: {current_city}")
    
    # Initialize city bounds
    city_bounds = get_city_bounds(current_city)
    
    city_check_counter = 0
    
    while True:
        try:
            # Check for city changes every 10 seconds
            city_check_counter += 1
            if city_check_counter >= 20:  # 20 * 0.5s = 10s
                fetch_current_city()
                city_check_counter = 0
            
            # Add new vehicles if below max
            while len(active_vehicles) < MAX_VEHICLES:
                vehicle = create_vehicle()
                active_vehicles[vehicle["vehicle_id"]] = vehicle
                print(f"➕ Added vehicle {vehicle['vehicle_id']} in {current_city}")
            
            # Update and send all vehicles
            for vehicle_id in list(active_vehicles.keys()):
                vehicle = active_vehicles[vehicle_id]
                
                # Randomly remove some vehicles (simulate leaving)
                if random.random() < 0.02:  # 2% chance
                    del active_vehicles[vehicle_id]
                    print(f"➖ Removed vehicle {vehicle_id}")
                    continue
                
                # Update position
                vehicle = update_vehicle_position(vehicle)
                vehicle["timestamp"] = datetime.now().isoformat()
                vehicle["city"] = current_city  # Ensure city is current
                
                # Send update
                send_vehicle_update(vehicle)
            
            # Wait before next update
            time.sleep(UPDATE_INTERVAL)
            
        except KeyboardInterrupt:
            print("\n🛑 Simulator stopped by user")
            break
        except Exception as e:
            print(f"❌ Error in main loop: {e}")
            time.sleep(1)

if __name__ == "__main__":
    main()
