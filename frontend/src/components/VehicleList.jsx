import React from 'react';

const VehicleList = ({ vehicles }) => {
    return (
        <div className="vehicle-list">
            <h3>🚗 Active Vehicles ({vehicles.length})</h3>
            <div className="vehicle-list-items">
                {vehicles.length === 0 ? (
                    <div style={{
                        textAlign: 'center',
                        padding: '2rem',
                        color: 'var(--text-secondary)'
                    }}>
                        No vehicles detected. Start the simulator to see live data.
                    </div>
                ) : (
                    vehicles.map((vehicle) => (
                        <div key={vehicle.vehicle_id} className="vehicle-item">
                            <div className="vehicle-item-header">
                                <span className="vehicle-id">🚙 {vehicle.vehicle_id}</span>
                                <span className="vehicle-status">Active</span>
                            </div>
                            <div className="vehicle-coords">
                                📍 {vehicle.lat.toFixed(4)}, {vehicle.lon.toFixed(4)}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default VehicleList;
