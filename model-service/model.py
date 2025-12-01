import numpy as np
from typing import List, Dict

class CongestionModel:
    """
    Congestion prediction model using heuristic-based approach.
    In production, this would be replaced with a trained ML model (LSTM, etc.)
    """
    
    def __init__(self):
        self.vehicle_density_weight = 0.4
        self.speed_weight = 0.3
        self.proximity_weight = 0.3
        
    def calculate_vehicle_density(self, vehicles: List[Dict]) -> float:
        """
        Calculate vehicle density score (0-100)
        Higher number of vehicles = higher congestion
        """
        if not vehicles:
            return 0.0
        
        # Simple density calculation based on vehicle count
        # In production, this would consider geographic clustering
        vehicle_count = len(vehicles)
        
        # Normalize to 0-100 scale
        # Assume 50+ vehicles = 100% congestion
        density_score = min(100, (vehicle_count / 50) * 100)
        
        return density_score
    
    def calculate_speed_factor(self, vehicles: List[Dict]) -> float:
        """
        Calculate congestion based on average vehicle speed
        Lower speeds = higher congestion
        """
        if not vehicles:
            return 0.0
        
        speeds = [v.get('speed', 40) for v in vehicles]
        avg_speed = np.mean(speeds)
        
        # Assume normal speed is 60 km/h
        # Lower than 20 km/h = high congestion
        # Higher than 60 km/h = no congestion
        if avg_speed >= 60:
            speed_score = 0
        elif avg_speed <= 20:
            speed_score = 100
        else:
            # Linear interpolation
            speed_score = ((60 - avg_speed) / 40) * 100
        
        return speed_score
    
    def calculate_proximity_score(self, vehicles: List[Dict]) -> float:
        """
        Calculate congestion based on vehicle proximity
        Closer vehicles = higher congestion
        """
        if len(vehicles) < 2:
            return 0.0
        
        # Calculate pairwise distances
        positions = [(v.get('lat', 0), v.get('lon', 0)) for v in vehicles]
        
        distances = []
        for i in range(len(positions)):
            for j in range(i + 1, len(positions)):
                lat1, lon1 = positions[i]
                lat2, lon2 = positions[j]
                
                # Simple Euclidean distance (in production, use Haversine)
                dist = np.sqrt((lat2 - lat1)**2 + (lon2 - lon1)**2)
                distances.append(dist)
        
        if not distances:
            return 0.0
        
        avg_distance = np.mean(distances)
        
        # Normalize: very close vehicles (< 0.01 degrees) = high congestion
        if avg_distance <= 0.01:
            proximity_score = 100
        elif avg_distance >= 0.1:
            proximity_score = 0
        else:
            proximity_score = ((0.1 - avg_distance) / 0.09) * 100
        
        return proximity_score
    
    def predict_congestion(self, vehicles: List[Dict]) -> Dict:
        """
        Predict overall congestion score
        Returns: {
            'congestion_score': float (0-100),
            'density_score': float,
            'speed_score': float,
            'proximity_score': float,
            'vehicle_count': int
        }
        """
        if not vehicles:
            return {
                'congestion_score': 0.0,
                'density_score': 0.0,
                'speed_score': 0.0,
                'proximity_score': 0.0,
                'vehicle_count': 0
            }
        
        density = self.calculate_vehicle_density(vehicles)
        speed = self.calculate_speed_factor(vehicles)
        proximity = self.calculate_proximity_score(vehicles)
        
        # Weighted average
        congestion_score = (
            density * self.vehicle_density_weight +
            speed * self.speed_weight +
            proximity * self.proximity_weight
        )
        
        return {
            'congestion_score': round(congestion_score, 2),
            'density_score': round(density, 2),
            'speed_score': round(speed, 2),
            'proximity_score': round(proximity, 2),
            'vehicle_count': len(vehicles)
        }
    
    def predict_hotspots(self, vehicles: List[Dict], threshold: float = 70.0) -> List[Dict]:
        """
        Identify congestion hotspots
        Returns list of geographic areas with high congestion
        """
        # In production, use clustering algorithms (DBSCAN, K-means)
        # For now, return a simple implementation
        
        if not vehicles:
            return []
        
        # Group vehicles by approximate location (grid-based)
        grid_size = 0.05  # degrees
        grid_map = {}
        
        for vehicle in vehicles:
            lat = vehicle.get('lat', 0)
            lon = vehicle.get('lon', 0)
            
            # Round to grid
            grid_lat = round(lat / grid_size) * grid_size
            grid_lon = round(lon / grid_size) * grid_size
            grid_key = (grid_lat, grid_lon)
            
            if grid_key not in grid_map:
                grid_map[grid_key] = []
            grid_map[grid_key].append(vehicle)
        
        # Find hotspots
        hotspots = []
        for (lat, lon), grid_vehicles in grid_map.items():
            if len(grid_vehicles) >= 3:  # At least 3 vehicles
                prediction = self.predict_congestion(grid_vehicles)
                if prediction['congestion_score'] >= threshold:
                    hotspots.append({
                        'lat': lat,
                        'lon': lon,
                        'vehicle_count': len(grid_vehicles),
                        'congestion_score': prediction['congestion_score']
                    })
        
        return hotspots
