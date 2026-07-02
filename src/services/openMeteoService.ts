import axios from 'axios';
import type { WeatherData, CitySuggestion, HourlyForecast, DailyForecast } from '../types/weather';
import { calculateDewPoint } from '../utils/weatherUtils';

// WMO weather code mapping to description and icon identifier
// Icon codes match OpenWeatherMap icon structures for ease of rendering:
// 01 = clear, 02 = partly cloudy, 03 = cloudy, 04 = overcast, 09 = shower, 10 = rain, 11 = storm, 13 = snow, 50 = fog
export function mapWMOCodeToWeather(code: number, isDay: boolean = true): { description: string; icon: string } {
  const dayChar = isDay ? 'd' : 'n';
  switch (code) {
    case 0:
      return { description: 'Clear sky', icon: `01${dayChar}` };
    case 1:
      return { description: 'Mainly clear', icon: `02${dayChar}` };
    case 2:
      return { description: 'Partly cloudy', icon: `02${dayChar}` };
    case 3:
      return { description: 'Overcast', icon: `03${dayChar}` };
    case 45:
    case 48:
      return { description: 'Foggy', icon: `50${dayChar}` };
    case 51:
    case 53:
    case 55:
      return { description: 'Drizzle', icon: `09${dayChar}` };
    case 56:
    case 57:
      return { description: 'Freezing drizzle', icon: `09${dayChar}` };
    case 61:
    case 63:
      return { description: 'Rain', icon: `10${dayChar}` };
    case 65:
      return { description: 'Heavy rain', icon: `10${dayChar}` };
    case 66:
    case 67:
      return { description: 'Freezing rain', icon: `10${dayChar}` };
    case 71:
    case 73:
      return { description: 'Snow', icon: `13${dayChar}` };
    case 75:
      return { description: 'Heavy snow', icon: `13${dayChar}` };
    case 77:
      return { description: 'Snow grains', icon: `13${dayChar}` };
    case 80:
    case 81:
    case 82:
      return { description: 'Rain showers', icon: `09${dayChar}` };
    case 85:
    case 86:
      return { description: 'Snow showers', icon: `13${dayChar}` };
    case 95:
      return { description: 'Thunderstorm', icon: `11${dayChar}` };
    case 96:
    case 99:
      return { description: 'Thunderstorm with hail', icon: `11${dayChar}` };
    default:
      return { description: 'Unknown', icon: `03${dayChar}` };
  }
}

export const openMeteoService = {
  async searchCities(query: string): Promise<CitySuggestion[]> {
    if (!query || query.trim().length < 2) return [];

    try {
      const response = await axios.get(`https://geocoding-api.open-meteo.com/v1/search`, {
        params: {
          name: query,
          count: 8,
          language: 'en',
          format: 'json',
        },
        timeout: 10000,
      });

      if (!response.data || !response.data.results) {
        return [];
      }

      return response.data.results.map((item: any) => ({
        name: item.name,
        lat: item.latitude,
        lon: item.longitude,
        country: item.country || '',
        state: item.admin1 || undefined,
      }));
    } catch (error) {
      console.error('Error searching cities with Open-Meteo:', error);
      throw error;
    }
  },

  async fetchWeather(lat: number, lon: number, cityName?: string): Promise<WeatherData> {
    try {
      // 1. Fetch weather forecast details
      const weatherUrl = `https://api.open-meteo.com/v1/forecast`;
      const weatherPromise = axios.get(weatherUrl, {
        params: {
          latitude: lat,
          longitude: lon,
          current: [
            'temperature_2m',
            'relative_humidity_2m',
            'apparent_temperature',
            'is_day',
            'weather_code',
            'cloud_cover',
            'pressure_msl',
            'wind_speed_10m',
            'wind_direction_10m',
            'visibility',
          ].join(','),
          hourly: ['temperature_2m', 'weather_code', 'precipitation_probability'].join(','),
          daily: ['weather_code', 'temperature_2m_max', 'temperature_2m_min', 'sunrise', 'sunset', 'uv_index_max'].join(','),
          timezone: 'auto',
        },
        timeout: 10000,
      });

      // 2. Fetch air quality
      const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality`;
      const aqiPromise = axios.get(aqiUrl, {
        params: {
          latitude: lat,
          longitude: lon,
          current: ['pm10', 'pm2_5', 'ozone', 'nitrogen_dioxide', 'us_aqi'].join(','),
          timezone: 'auto',
        },
        timeout: 10000,
      });

      // 3. Reverse geocode to get city name if not provided
      let resolvedCityName = cityName || `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
      let resolvedCountryCode = '';

      let geoPromise: Promise<any> = Promise.resolve(null);
      if (!cityName) {
        // We can fetch details using nominatim or open-meteo reverse, but since open-meteo does not support direct reverse geocoding via a clean endpoint,
        // we can use a free nominatim call or fallback. Let's use nominatim with a user-agent header.
        geoPromise = axios.get(`https://nominatim.openstreetmap.org/reverse`, {
          params: {
            lat,
            lon,
            format: 'json',
            zoom: 10,
          },
          headers: {
            'User-Agent': 'WeatherDashboardApp/1.0',
          },
          timeout: 5000,
        }).catch(() => null); // Ignore error and use default resolvedCityName
      }

      const [weatherRes, aqiRes, geoRes] = await Promise.all([weatherPromise, aqiPromise, geoPromise]);

      if (geoRes && geoRes.data) {
        const address = geoRes.data.address;
        resolvedCityName = address.city || address.town || address.village || address.suburb || address.county || resolvedCityName;
        resolvedCountryCode = address.country_code ? address.country_code.toUpperCase() : '';
      }

      const weather = weatherRes.data;
      const aqiData = aqiRes.data;

      // Process current weather
      const currentData = weather.current;
      const mappedWeather = mapWMOCodeToWeather(currentData.weather_code, currentData.is_day === 1);

      const dewPoint = calculateDewPoint(currentData.temperature_2m, currentData.relative_humidity_2m);

      // Extract timezone offset in seconds (e.g. utc_offset_seconds)
      const timezoneOffset = weather.utc_offset_seconds || 0;

      // Extract sunrise/sunset strings for today
      // Open-Meteo returns daily.sunrise as ["2026-07-02T05:30", ...]
      const parseLocalTime = (isoStr: string) => {
        const d = new Date(isoStr + 'Z'); // Parse in ISO context
        // Convert to seconds since epoch
        return Math.floor(d.getTime() / 1000) - timezoneOffset;
      };

      const sunriseToday = weather.daily.sunrise[0] ? parseLocalTime(weather.daily.sunrise[0]) : 0;
      const sunsetToday = weather.daily.sunset[0] ? parseLocalTime(weather.daily.sunset[0]) : 0;
      const uvToday = weather.daily.uv_index_max[0] || 0;

      // Process hourly forecast (limit to next 24 hours)
      const hourlyList: HourlyForecast[] = [];
      const nowEpoch = Math.floor(Date.now() / 1000);
      
      if (weather.hourly && weather.hourly.time) {
        for (let i = 0; i < weather.hourly.time.length; i++) {
          const isoTime = weather.hourly.time[i];
          const timeEpoch = parseLocalTime(isoTime);
          
          // Only show future hours (or very recent ones)
          if (timeEpoch >= nowEpoch - 3600 && hourlyList.length < 24) {
            const isHourDay = true; // We can estimate based on sunrise/sunset but true is standard for simplify
            const hourWeather = mapWMOCodeToWeather(weather.hourly.weather_code[i], isHourDay);
            hourlyList.push({
              time: timeEpoch,
              temp: weather.hourly.temperature_2m[i],
              icon: hourWeather.icon,
              description: hourWeather.description,
              rainProbability: weather.hourly.precipitation_probability[i] || 0,
            });
          }
        }
      }

      // Process daily forecast (7 days)
      const dailyList: DailyForecast[] = [];
      if (weather.daily && weather.daily.time) {
        for (let i = 0; i < weather.daily.time.length; i++) {
          const dateStr = weather.daily.time[i];
          const dateEpoch = Math.floor(new Date(dateStr).getTime() / 1000);
          const dayWeather = mapWMOCodeToWeather(weather.daily.weather_code[i], true);
          
          dailyList.push({
            date: dateEpoch,
            tempMin: weather.daily.temperature_2m_min[i],
            tempMax: weather.daily.temperature_2m_max[i],
            icon: dayWeather.icon,
            description: dayWeather.description,
            rainProbability: 0, // open-meteo daily precipitation probability is not requested/available in this grid, or we can approximate
            sunrise: parseLocalTime(weather.daily.sunrise[i]),
            sunset: parseLocalTime(weather.daily.sunset[i]),
            uvIndex: weather.daily.uv_index_max[i] || 0,
          });
        }
      }

      // Map Open-Meteo AQI to US AQI 1-5 scale
      // Open-Meteo current.us_aqi gives standard US AQI index (0-500)
      // 0-50: Good (1)
      // 51-100: Moderate (2)
      // 101-150: Unhealthy for Sensitive (3)
      // 151-200: Unhealthy (4)
      // 201+: Very Unhealthy/Hazardous (5)
      const usAqi = aqiData.current?.us_aqi || 0;
      let mappedAqi = 1;
      if (usAqi <= 50) mappedAqi = 1;
      else if (usAqi <= 100) mappedAqi = 2;
      else if (usAqi <= 150) mappedAqi = 3;
      else if (usAqi <= 200) mappedAqi = 4;
      else mappedAqi = 5;

      return {
        current: {
          temp: currentData.temperature_2m,
          feelsLike: currentData.apparent_temperature,
          tempMin: weather.daily.temperature_2m_min[0] || currentData.temperature_2m,
          tempMax: weather.daily.temperature_2m_max[0] || currentData.temperature_2m,
          humidity: currentData.relative_humidity_2m,
          pressure: currentData.pressure_msl,
          visibility: currentData.visibility,
          windSpeed: currentData.wind_speed_10m / 3.6, // km/h to m/s
          windDeg: currentData.wind_direction_10m,
          description: mappedWeather.description,
          icon: mappedWeather.icon,
          sunrise: sunriseToday,
          sunset: sunsetToday,
          uvIndex: uvToday,
          dewPoint,
          clouds: currentData.cloud_cover,
          cityName: resolvedCityName,
          countryCode: resolvedCountryCode,
        },
        hourly: hourlyList,
        daily: dailyList,
        airQuality: {
          aqi: mappedAqi,
          pm2_5: aqiData.current?.pm2_5 || 0,
          pm10: aqiData.current?.pm10 || 0,
          o3: aqiData.current?.ozone || 0,
          no2: aqiData.current?.nitrogen_dioxide || 0,
        },
        provider: 'openmeteo',
      };
    } catch (error) {
      console.error('Error fetching weather with Open-Meteo:', error);
      throw error;
    }
  },
};
