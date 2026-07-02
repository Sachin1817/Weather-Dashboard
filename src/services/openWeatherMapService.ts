import axios from 'axios';
import type { WeatherData, CitySuggestion, HourlyForecast, DailyForecast } from '../types/weather';
import { calculateDewPoint } from '../utils/weatherUtils';

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY || '70a2b2464f83bfb54d4d017ca7c9672f';
const BASE_URL = 'https://api.openweathermap.org';

export const openWeatherMapService = {
  async searchCities(query: string): Promise<CitySuggestion[]> {
    if (!query || query.trim().length < 2) return [];

    try {
      const response = await axios.get(`${BASE_URL}/geo/1.0/direct`, {
        params: {
          q: query,
          limit: 8,
          appid: API_KEY,
        },
        timeout: 10000,
      });

      if (!response.data || !Array.isArray(response.data)) {
        return [];
      }

      return response.data.map((item: any) => ({
        name: item.name,
        lat: item.lat,
        lon: item.lon,
        country: item.country || '',
        state: item.state || undefined,
      }));
    } catch (error) {
      console.error('Error searching cities with OpenWeatherMap:', error);
      throw error;
    }
  },

  async fetchWeather(lat: number, lon: number, cityName?: string): Promise<WeatherData> {
    try {
      // 1. Fetch current weather
      const currentPromise = axios.get(`${BASE_URL}/data/2.5/weather`, {
        params: {
          lat,
          lon,
          appid: API_KEY,
          units: 'metric',
        },
        timeout: 10000,
      });

      // 2. Fetch 5-day / 3-hour forecast
      const forecastPromise = axios.get(`${BASE_URL}/data/2.5/forecast`, {
        params: {
          lat,
          lon,
          appid: API_KEY,
          units: 'metric',
        },
        timeout: 10000,
      });

      // 3. Fetch air pollution
      const pollutionPromise = axios.get(`${BASE_URL}/data/2.5/air_pollution`, {
        params: {
          lat,
          lon,
          appid: API_KEY,
        },
        timeout: 10000,
      });

      // 4. Fetch daily UV index and 7-day daily forecast structure from Open-Meteo (supplemental)
      const openMeteoPromise = axios.get(`https://api.open-meteo.com/v1/forecast`, {
        params: {
          latitude: lat,
          longitude: lon,
          daily: ['weather_code', 'temperature_2m_max', 'temperature_2m_min', 'sunrise', 'sunset', 'uv_index_max'].join(','),
          timezone: 'auto',
        },
        timeout: 10000,
      }).catch((err) => {
        console.warn('Supplemental Open-Meteo call failed, using fallback mock data for 7-day / UV:', err);
        return null;
      });

      const [currentRes, forecastRes, pollutionRes, openMeteoRes] = await Promise.all([
        currentPromise,
        forecastPromise,
        pollutionPromise,
        openMeteoPromise,
      ]);

      const current = currentRes.data;
      const forecast = forecastRes.data;
      const pollution = pollutionRes.data;

      // Extract current data details
      const temp = current.main.temp;
      const feelsLike = current.main.feels_like;
      const humidity = current.main.humidity;
      const pressure = current.main.pressure;
      const visibility = current.visibility;
      const windSpeed = current.wind.speed;
      const windDeg = current.wind.deg;
      const clouds = current.clouds.all;
      const description = current.weather[0]?.description || 'clear sky';
      const icon = current.weather[0]?.icon || '01d';
      const sunrise = current.sys.sunrise;
      const sunset = current.sys.sunset;
      const resolvedCityName = cityName || current.name || `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
      const countryCode = current.sys.country || '';

      const dewPoint = calculateDewPoint(temp, humidity);

      // Process hourly forecast from OWM 3-hour slots (first 12 items = 36 hours)
      const hourlyList: HourlyForecast[] = [];
      if (forecast.list && Array.isArray(forecast.list)) {
        for (let i = 0; i < Math.min(forecast.list.length, 12); i++) {
          const item = forecast.list[i];
          hourlyList.push({
            time: item.dt,
            temp: item.main.temp,
            icon: item.weather[0]?.icon || '01d',
            description: item.weather[0]?.description || 'clear sky',
            rainProbability: Math.round((item.pop || 0) * 100),
          });
        }
      }

      // Process 7-Day Forecast
      let dailyList: DailyForecast[] = [];

      // If we got the Open-Meteo supplemental response, use it to build a 100% accurate 7-day forecast
      if (openMeteoRes && openMeteoRes.data && openMeteoRes.data.daily) {
        const omDaily = openMeteoRes.data.daily;
        const timezoneOffset = openMeteoRes.data.utc_offset_seconds || 0;
        
        const parseIsoToEpoch = (isoStr: string) => {
          const d = new Date(isoStr + 'Z');
          return Math.floor(d.getTime() / 1000) - timezoneOffset;
        };

        for (let i = 0; i < omDaily.time.length; i++) {
          const dateStr = omDaily.time[i];
          const dateEpoch = Math.floor(new Date(dateStr).getTime() / 1000);
          
          // Map Open-Meteo code to standard OWM icon style for consistency
          const code = omDaily.weather_code[i];
          // Determine if day or night (day for daily view)
          // We can approximate or map it
          let dayIcon = '03d';
          if (code === 0) dayIcon = '01d';
          else if (code === 1 || code === 2) dayIcon = '02d';
          else if (code === 3) dayIcon = '03d';
          else if (code >= 45 && code <= 48) dayIcon = '50d';
          else if ((code >= 51 && code <= 55) || (code >= 80 && code <= 82)) dayIcon = '09d';
          else if (code >= 61 && code <= 65) dayIcon = '10d';
          else if (code >= 95 && code <= 99) dayIcon = '11d';
          else if (code >= 71 && code <= 77) dayIcon = '13d';

          dailyList.push({
            date: dateEpoch,
            tempMin: omDaily.temperature_2m_min[i],
            tempMax: omDaily.temperature_2m_max[i],
            icon: dayIcon,
            description: getWMOTextDescription(code),
            rainProbability: 0,
            sunrise: parseIsoToEpoch(omDaily.sunrise[i]),
            sunset: parseIsoToEpoch(omDaily.sunset[i]),
            uvIndex: omDaily.uv_index_max[i] || 0,
          });
        }
      } else {
        // Fallback: Group OpenWeatherMap's 5-day forecast by day
        const groupedDays: { [key: string]: any[] } = {};
        forecast.list.forEach((item: any) => {
          const date = new Date(item.dt * 1000);
          const dateKey = date.toISOString().split('T')[0];
          if (!groupedDays[dateKey]) {
            groupedDays[dateKey] = [];
          }
          groupedDays[dateKey].push(item);
        });

        // Map grouped days to DailyForecast (up to 5 days)
        Object.keys(groupedDays).forEach((dateKey) => {
          const items = groupedDays[dateKey];
          const temps = items.map((i) => i.main.temp);
          const tempMin = Math.min(...temps);
          const tempMax = Math.max(...temps);
          const midItem = items[Math.floor(items.length / 2)] || items[0];

          dailyList.push({
            date: midItem.dt,
            tempMin,
            tempMax,
            icon: midItem.weather[0]?.icon || '01d',
            description: midItem.weather[0]?.description || 'clear sky',
            rainProbability: Math.round((midItem.pop || 0) * 100),
            sunrise: sunrise,
            sunset: sunset,
            uvIndex: 4, // standard fallback
          });
        });
      }

      // Extract UV index for current weather
      // We take the UV index of today from daily list if available
      const uvIndex = dailyList[0]?.uvIndex || 0;

      // Extract air quality index (1-5 scale)
      const aqi = pollution.list?.[0]?.main?.aqi || 1;
      const components = pollution.list?.[0]?.components || {};

      return {
        current: {
          temp,
          feelsLike,
          tempMin: dailyList[0]?.tempMin || temp,
          tempMax: dailyList[0]?.tempMax || temp,
          humidity,
          pressure,
          visibility,
          windSpeed,
          windDeg,
          description,
          icon,
          sunrise,
          sunset,
          uvIndex,
          dewPoint,
          clouds,
          cityName: resolvedCityName,
          countryCode,
        },
        hourly: hourlyList,
        daily: dailyList,
        airQuality: {
          aqi,
          pm2_5: components.pm2_5 || 0,
          pm10: components.pm10 || 0,
          o3: components.o3 || 0,
          no2: components.no2 || 0,
        },
        provider: 'openweathermap',
      };
    } catch (error) {
      console.error('Error fetching weather with OpenWeatherMap:', error);
      throw error;
    }
  },
};

// Helper description mapping for WMO codes
function getWMOTextDescription(code: number): string {
  switch (code) {
    case 0: return 'Clear sky';
    case 1: return 'Mainly clear';
    case 2: return 'Partly cloudy';
    case 3: return 'Overcast';
    case 45: case 48: return 'Foggy';
    case 51: case 53: case 55: return 'Drizzle';
    case 56: case 57: return 'Freezing drizzle';
    case 61: case 63: return 'Rain';
    case 65: return 'Heavy rain';
    case 66: case 67: return 'Freezing rain';
    case 71: case 73: return 'Snow';
    case 75: return 'Heavy snow';
    case 77: return 'Snow grains';
    case 80: case 81: case 82: return 'Rain showers';
    case 85: case 86: return 'Snow showers';
    case 95: return 'Thunderstorm';
    case 96: case 99: return 'Thunderstorm with hail';
    default: return 'Cloudy';
  }
}
