import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSettings } from './context/SettingsContext';
import { useGeolocation } from './hooks/useGeolocation';
import { useWeather } from './hooks/useWeather';
import { RootLayout } from './layouts/RootLayout';
import { Header } from './components/Header';
import { FavoritesBar } from './components/FavoritesBar';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { HourlyForecastList } from './components/HourlyForecastList';
import { DailyForecastList } from './components/DailyForecastList';
import { AirQualityCard } from './components/AirQualityCard';
import { WeatherHighlights } from './components/WeatherHighlights';
import { DashboardSkeleton } from './components/SkeletonLoader';
import { ErrorDisplay } from './components/ErrorDisplay';
import type { CitySuggestion } from './types/weather';
import { useLocalStorage } from './hooks/useLocalStorage';

const DEFAULT_CITY: CitySuggestion = {
  name: 'New York',
  lat: 40.7128,
  lon: -74.006,
  country: 'US',
  state: 'New York',
};

function App() {
  const { provider, unit } = useSettings();
  const { coords, error: geoError, loading: loadingGeo, getCoordinates } = useGeolocation();
  
  const [currentCity, setCurrentCity] = useState<CitySuggestion | null>(() => {
    try {
      const cached = localStorage.getItem('wd_current_city');
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });

  const [favorites, setFavorites] = useLocalStorage<CitySuggestion[]>('wd_favorites', []);

  // Determine active city
  const activeCity = currentCity || DEFAULT_CITY;

  // Fetch weather data
  const { data, isLoading, error, refetch } = useWeather(
    activeCity?.lat,
    activeCity?.lon,
    activeCity?.name,
    provider
  );

  // Trigger geolocation on first mount if there is no cached city
  useEffect(() => {
    const cached = localStorage.getItem('wd_current_city');
    if (!cached) {
      getCoordinates();
    }
  }, [getCoordinates]);

  // Sync geolocation coordinates to state
  useEffect(() => {
    if (coords) {
      const locationCity: CitySuggestion = {
        name: `${coords.lat.toFixed(2)}, ${coords.lon.toFixed(2)}`, // Temporary coordinates string
        lat: coords.lat,
        lon: coords.lon,
        country: '',
      };
      setCurrentCity(locationCity);
      localStorage.setItem('wd_current_city', JSON.stringify(locationCity));
    }
  }, [coords]);

  // Track the last coordinate pair we've resolved a city name for, to avoid infinite loops
  const resolvedCoordsRef = useRef<string | null>(null);

  // Update currentCity's formal name once after weather data loads (reverse-geocode from API response)
  useEffect(() => {
    if (!data || !currentCity) return;
    // Only resolve if the city name looks like raw coordinates
    const needsResolution = currentCity.name.includes(',') || !currentCity.country;
    if (!needsResolution) return;
    const coordKey = `${currentCity.lat.toFixed(4)},${currentCity.lon.toFixed(4)}`;
    // Only run once per unique coordinate pair
    if (resolvedCoordsRef.current === coordKey) return;
    resolvedCoordsRef.current = coordKey;
    const updatedCity: CitySuggestion = {
      name: data.current.cityName,
      lat: currentCity.lat,
      lon: currentCity.lon,
      country: data.current.countryCode,
    };
    setCurrentCity(updatedCity);
    localStorage.setItem('wd_current_city', JSON.stringify(updatedCity));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const handleSelectCity = (city: CitySuggestion) => {
    setCurrentCity(city);
    localStorage.setItem('wd_current_city', JSON.stringify(city));
  };

  const handleToggleFavorite = (city: CitySuggestion) => {
    const isFav = favorites.some((f) => f.lat === city.lat && f.lon === city.lon);
    if (isFav) {
      setFavorites(favorites.filter((f) => !(f.lat === city.lat && f.lon === city.lon)));
    } else {
      setFavorites([...favorites, city]);
    }
  };

  const handleRemoveFavorite = (city: CitySuggestion) => {
    setFavorites(favorites.filter((f) => !(f.lat === city.lat && f.lon === city.lon)));
  };

  return (
    <RootLayout iconCode={data?.current?.icon}>
      {/* Header and navigation elements */}
      <Header
        currentCity={activeCity}
        onSelectCity={handleSelectCity}
        isLoadingLocation={loadingGeo}
        onTriggerLocation={getCoordinates}
        favorites={favorites}
        onToggleFavorite={handleToggleFavorite}
      />

      {/* Favorites shortcuts bar */}
      <FavoritesBar
        favorites={favorites}
        onSelectFavorite={handleSelectCity}
        onRemoveFavorite={handleRemoveFavorite}
        currentCity={activeCity}
      />

      {/* Geolocation alerts */}
      {geoError && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 text-xs font-semibold px-4 py-3 rounded-2xl flex justify-between items-center"
        >
          <span>{geoError}</span>
          <button 
            onClick={() => localStorage.removeItem('wd_current_city')}
            className="hover:underline text-[10px] font-bold"
          >
            Dismiss
          </button>
        </motion.div>
      )}

      {/* Main dashboard contents container */}
      <div className="flex-grow">
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <DashboardSkeleton />
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <ErrorDisplay error={error} onRetry={refetch} />
            </motion.div>
          ) : data ? (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="space-y-6"
            >
              {/* Current conditions widget */}
              <CurrentWeatherCard current={data.current} unit={unit} />

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left pane: hourly, AQI, highlights */}
                <div className="lg:col-span-2 space-y-6">
                  <HourlyForecastList hourly={data.hourly} unit={unit} />
                  <AirQualityCard airQuality={data.airQuality} />
                  <WeatherHighlights current={data.current} unit={unit} />
                </div>

                {/* Right pane: 7-day forecast */}
                <div className="space-y-6">
                  <DailyForecastList daily={data.daily} unit={unit} />
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </RootLayout>
  );
}

export default App;
