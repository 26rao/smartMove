import { useState } from 'react';
import { Search } from 'lucide-react';
import axios from 'axios';
import notify from '../utils/notifications.jsx';
import './SearchBar.css';

const SearchBar = ({ onCityLoad, onError }) => {
    const [cityName, setCityName] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSearch = async (e) => {
        e.preventDefault();

        if (!cityName.trim()) {
            notify.warning('Please enter a city name');
            onError?.('Please enter a city name');
            return;
        }

        setLoading(true);
        try {
            const response = await axios.get('http://localhost:5000/api/city', {
                params: { name: cityName }
            });

            const { city, slug, coords, snapshot, pollingInterval } = response.data;

            onCityLoad?.({
                city,
                slug,
                coords,
                snapshot,
                pollingInterval
            });

            notify.success(`Loaded traffic data for ${city}`, {
                autoClose: 2000
            });
        } catch (error) {
            console.error('City search error:', error);
            const errorMsg = error.response?.data?.error || 'Failed to load city traffic data';
            notify.error(errorMsg);
            onError?.(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form className="search-bar glass" onSubmit={handleSearch}>
            <div className="search-input-wrapper">
                <Search size={20} className="search-icon" />
                <input
                    type="text"
                    placeholder="Search city (e.g., Bangalore, Mumbai, Delhi)"
                    value={cityName}
                    onChange={(e) => setCityName(e.target.value)}
                    className="search-input"
                    disabled={loading}
                />
            </div>
            <button
                type="submit"
                className="search-button"
                disabled={loading || !cityName.trim()}
            >
                {loading ? 'Searching...' : 'Search'}
            </button>
        </form>
    );
};

export default SearchBar;
