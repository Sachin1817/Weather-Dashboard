import { useQuery } from '@tanstack/react-query';
import { weatherService } from '../services/weatherService';
import type { WeatherProviderType } from '../types/weather';

export function useWeather(
  lat: number | undefined,
  lon: number | undefined,
  cityName: string | undefined,
  provider: WeatherProviderType
) {
  return useQuery({
    queryKey: ['weather', lat, lon, provider],
    queryFn: () => weatherService.fetchWeather(lat!, lon!, cityName, provider),
    enabled: lat !== undefined && lon !== undefined,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    retry: 1, // retry once on failure
  });
}
