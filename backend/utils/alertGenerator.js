/**
 * Generate smart alerts based on traffic conditions
 */
function generateAlerts(vehicles, congestionScore, city) {
    const alerts = [];
    const timestamp = new Date().toISOString();

    // High congestion alert
    if (congestionScore > 70) {
        alerts.push({
            id: `alert-congestion-${Date.now()}`,
            type: 'congestion',
            severity: 'high',
            location: `${city.name}, ${city.state}`,
            message: `Heavy congestion detected - ${congestionScore}% congestion level`,
            timestamp,
            city: city.id
        });
    } else if (congestionScore > 50) {
        alerts.push({
            id: `alert-congestion-${Date.now()}`,
            type: 'congestion',
            severity: 'medium',
            location: `${city.name}, ${city.state}`,
            message: `Moderate traffic conditions - ${congestionScore}% congestion`,
            timestamp,
            city: city.id
        });
    }

    // Speed-based alerts
    const slowVehicles = vehicles.filter(v => v.speed < 20).length;
    if (slowVehicles > vehicles.length * 0.3) {
        alerts.push({
            id: `alert-slowdown-${Date.now()}`,
            type: 'congestion',
            severity: 'medium',
            location: `Multiple areas in ${city.name}`,
            message: `${slowVehicles} vehicles moving slowly - expect delays`,
            timestamp,
            city: city.id
        });
    }

    // Simulated random events (for demo purposes)
    const random = Math.random();

    if (random < 0.1) {
        // Road closure (10% chance)
        const locations = [
            'MG Road', 'Brigade Road', 'Outer Ring Road',
            'Whitefield Main Road', 'Bannerghatta Road'
        ];
        alerts.push({
            id: `alert-closure-${Date.now()}`,
            type: 'closure',
            severity: 'high',
            location: locations[Math.floor(Math.random() * locations.length)],
            message: 'Road maintenance in progress - use alternate route',
            timestamp,
            city: city.id
        });
    } else if (random < 0.15) {
        // Weather alert (5% chance)
        alerts.push({
            id: `alert-weather-${Date.now()}`,
            type: 'weather',
            severity: 'medium',
            location: `${city.name} region`,
            message: 'Heavy rainfall expected - drive carefully',
            timestamp,
            city: city.id
        });
    } else if (random < 0.18) {
        // Accident alert (3% chance)
        alerts.push({
            id: `alert-accident-${Date.now()}`,
            type: 'accident',
            severity: 'high',
            location: 'Highway junction',
            message: 'Minor accident reported - expect delays',
            timestamp,
            city: city.id
        });
    }

    return alerts;
}

module.exports = { generateAlerts };
