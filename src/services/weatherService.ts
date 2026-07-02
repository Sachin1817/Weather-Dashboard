import { openMeteoService } from './openMeteoService';
import { openWeatherMapService } from './openWeatherMapService';
import type { WeatherData, CitySuggestion, WeatherProviderType } from '../types/weather';

export const weatherService = {
  async searchCities(query: string, provider: WeatherProviderType): Promise<CitySuggestion[]> {
    if (provider === 'openweathermap') {
      try {
        return await openWeatherMapService.searchCities(query);
      } catch (err) {
        console.warn('OpenWeatherMap search failed, falling back to Open-Meteo search:', err);
        return await openMeteoService.searchCities(query);
      }
    } else {
      return await openMeteoService.searchCities(query);
    }
  },

  async fetchWeather(lat: number, lon: number, cityName?: string, provider?: WeatherProviderType): Promise<WeatherData> {
    const activeProvider = provider || 'openweathermap';
    
    if (activeProvider === 'openweathermap') {
      try {
        return await openWeatherMapService.fetchWeather(lat, lon, cityName);
      } catch (err) {
        console.warn('OpenWeatherMap fetch failed, falling back to Open-Meteo fetch:', err);
        return await openMeteoService.fetchWeather(lat, lon, cityName);
      }
    } else {
      return await openMeteoService.fetchWeather(lat, lon, cityName);
    }
  },
};
export { mapWMOCodeToWeather } from './openMeteoService';
