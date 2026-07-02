export interface Coordinate {
  lat: number;
  lon: number;
}

export interface CitySuggestion {
  name: string;
  lat: number;
  lon: number;
  country: string;
  state?: string;
}

export interface CurrentWeather {
  temp: number;
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  pressure: number;
  visibility: number; // in meters
  windSpeed: number; // in m/s
  windDeg: number;
  description: string;
  icon: string;
  sunrise: number; // UTC timestamp (seconds)
  sunset: number; // UTC timestamp (seconds)
  uvIndex: number;
  dewPoint: number;
  clouds: number; // percentage
  cityName: string;
  countryCode: string;
}

export interface HourlyForecast {
  time: number; // UTC timestamp (seconds)
  temp: number;
  icon: string;
  description: string;
  rainProbability: number; // percentage (0-100)
}

export interface DailyForecast {
  date: number; // UTC timestamp (seconds)
  tempMin: number;
  tempMax: number;
  icon: string;
  description: string;
  rainProbability: number;
  sunrise: number;
  sunset: number;
  uvIndex: number;
}

export interface AirQuality {
  aqi: number; // Normalized to 1-5 scale: 1=Good, 2=Fair, 3=Moderate, 4=Poor, 5=Very Poor
  pm2_5: number; // ug/m³
  pm10: number; // ug/m³
  o3: number; // ug/m³
  no2: number; // ug/m³
}

export interface WeatherData {
  current: CurrentWeather;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  airQuality: AirQuality;
  provider: 'openweathermap' | 'openmeteo';
}

export type WeatherProviderType = 'openweathermap' | 'openmeteo';
export type TempUnitType = 'celsius' | 'fahrenheit';
export type ThemeType = 'light' | 'dark' | 'system';
