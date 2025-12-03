import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCity } from '../context/CityContext';
import LoadingSpinner from '../components/LoadingSpinner';
import './CitySelectionPage.css';

const CitySelectionPage = () => {
    const navigate = useNavigate();
    const { allCities, selectCity, isLoadingCity } = useCity();
    const [searchQuery, setSearchQuery] = useState('');

    const filteredCities = allCities.filter(city =>
        city.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        city.state.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleCitySelect = async (cityId) => {
        await selectCity(cityId);
        navigate('/dashboard');
    };

    if (isLoadingCity) {
        return <LoadingSpinner message="Switching city..." fullScreen />;
    }

    return (
        <div className="city-selection-page">
            <div className="city-selection-container">
                <div className="city-selection-header">
                    <h1>Select Your City</h1>
                    <p>Choose a city to view real-time traffic data</p>
                </div>

                <div className="city-search">
                    <input
                        type="text"
                        placeholder="Search cities..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="city-search-input"
                    />
                </div>

                <div className="city-grid">
                    {filteredCities.map((city) => (
                        <div
                            key={city.id}
                            className="city-card"
                            onClick={() => handleCitySelect(city.id)}
                        >
                            <div className="city-card-content">
                                <h3 className="city-name">{city.name}</h3>
                                <p className="city-state">{city.state}</p>
                            </div>
                            <div className="city-card-arrow">→</div>
                        </div>
                    ))}
                </div>

                {filteredCities.length === 0 && (
                    <div className="no-cities">
                        <p>No cities found matching "{searchQuery}"</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CitySelectionPage;
