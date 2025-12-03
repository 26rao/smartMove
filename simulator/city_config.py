# City Configuration for SmartMove
# This file defines city boundaries and parameters for all supported cities

CITIES = {
    'bangalore': {
        'id': 'bangalore',
        'name': 'Bangalore',
        'state': 'Karnataka',
        'center': {'lat': 12.9716, 'lon': 77.5946},
        'bounds': {
            'north': 13.1,
            'south': 12.8,
            'east': 77.8,
            'west': 77.4
        },
        'zoom': 12
    },
    'delhi': {
        'id': 'delhi',
        'name': 'New Delhi',
        'state': 'Delhi',
        'center': {'lat': 28.6139, 'lon': 77.2090},
        'bounds': {
            'north': 28.9,
            'south': 28.4,
            'east': 77.4,
            'west': 76.9
        },
        'zoom': 11
    },
    'mumbai': {
        'id': 'mumbai',
        'name': 'Mumbai',
        'state': 'Maharashtra',
        'center': {'lat': 19.0760, 'lon': 72.8777},
        'bounds': {
            'north': 19.3,
            'south': 18.9,
            'east': 73.0,
            'west': 72.7
        },
        'zoom': 11
    },
    'hyderabad': {
        'id': 'hyderabad',
        'name': 'Hyderabad',
        'state': 'Telangana',
        'center': {'lat': 17.3850, 'lon': 78.4867},
        'bounds': {
            'north': 17.6,
            'south': 17.2,
            'east': 78.7,
            'west': 78.3
        },
        'zoom': 11
    },
    'chennai': {
        'id': 'chennai',
        'name': 'Chennai',
        'state': 'Tamil Nadu',
        'center': {'lat': 13.0827, 'lon': 80.2707},
        'bounds': {
            'north': 13.3,
            'south': 12.9,
            'east': 80.5,
            'west': 80.1
        },
        'zoom': 11
    },
    'pune': {
        'id': 'pune',
        'name': 'Pune',
        'state': 'Maharashtra',
        'center': {'lat': 18.5204, 'lon': 73.8567},
        'bounds': {
            'north': 18.7,
            'south': 18.4,
            'east': 74.0,
            'west': 73.7
        },
        'zoom': 12
    },
    'kolkata': {
        'id': 'kolkata',
        'name': 'Kolkata',
        'state': 'West Bengal',
        'center': {'lat': 22.5726, 'lon': 88.3639},
        'bounds': {
            'north': 22.8,
            'south': 22.4,
            'east': 88.5,
            'west': 88.2
        },
        'zoom': 11
    },
    'ahmedabad': {
        'id': 'ahmedabad',
        'name': 'Ahmedabad',
        'state': 'Gujarat',
        'center': {'lat': 23.0225, 'lon': 72.5714},
        'bounds': {
            'north': 23.2,
            'south': 22.9,
            'east': 72.7,
            'west': 72.4
        },
        'zoom': 11
    }
}

def get_city(city_id):
    """Get city configuration by ID"""
    return CITIES.get(city_id)

def get_city_bounds(city_id):
    """Get city bounds for vehicle generation"""
    city = get_city(city_id)
    if city:
        return city['bounds']
    return None

def is_valid_city(city_id):
    """Check if city ID is valid"""
    return city_id in CITIES
