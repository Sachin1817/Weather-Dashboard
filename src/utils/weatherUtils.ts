export function celsiusToFahrenheit(c: number): number {
  return (c * 9) / 5 + 32;
}

export function fahrenheitToCelsius(f: number): number {
  return ((f - 32) * 5) / 9;
}

export function formatTemp(temp: number, unit: 'celsius' | 'fahrenheit'): string {
  if (unit === 'fahrenheit') {
    return `${Math.round(celsiusToFahrenheit(temp))}°F`;
  }
  return `${Math.round(temp)}°C`;
}

/**
 * Calculates Dew Point in Celsius using the Magnus-Tetens formula
 */
export function calculateDewPoint(temp: number, humidity: number): number {
  const a = 17.625;
  const b = 243.04;
  const alpha = (a * temp) / (b + temp) + Math.log(humidity / 100);
  const dewPoint = (b * alpha) / (a - alpha);
  return isNaN(dewPoint) ? temp : Math.round(dewPoint * 10) / 10;
}

/**
 * Formats a Unix timestamp (in seconds) to a human-readable local time string
 */
export function formatTime(timestamp: number, timezoneOffset: number = 0): string {
  // Multiply by 1000 to convert to ms
  // Since we want to display local time for that city, we adjust using the offset
  const date = new Date((timestamp + timezoneOffset) * 1000);
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC', // We force UTC because we manually added timezoneOffset
  });
}

/**
 * Formats a Unix timestamp (in seconds) to a day name
 */
export function formatDayName(timestamp: number): string {
  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString('en-US', { weekday: 'long' });
}

/**
 * Formats a Unix timestamp (in seconds) to a short date (e.g., Jul 2)
 */
export function formatShortDate(timestamp: number): string {
  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export interface AQIDetails {
  label: string;
  color: string;
  description: string;
}

/**
 * Maps standard 1-5 AQI rating to description and Tailwind color
 */
export function getAQIDetails(aqi: number): AQIDetails {
  switch (aqi) {
    case 1:
      return {
        label: 'Good',
        color: 'from-emerald-500 to-teal-500 text-emerald-100',
        description: 'Air quality is satisfactory, and air pollution poses little or no risk.',
      };
    case 2:
      return {
        label: 'Fair',
        color: 'from-green-400 to-emerald-400 text-green-950',
        description: 'Air quality is acceptable; however, some pollutants may affect sensitive people.',
      };
    case 3:
      return {
        label: 'Moderate',
        color: 'from-amber-400 to-yellow-500 text-amber-950',
        description: 'Members of sensitive groups may experience health effects.',
      };
    case 4:
      return {
        label: 'Poor',
        color: 'from-orange-500 to-rose-500 text-orange-100',
        description: 'Everyone may begin to experience health effects; sensitive members more seriously.',
      };
    case 5:
      return {
        label: 'Very Poor',
        color: 'from-rose-600 to-purple-600 text-rose-100',
        description: 'Health alert: everyone may experience more serious health effects.',
      };
    default:
      return {
        label: 'Unknown',
        color: 'from-gray-400 to-gray-500 text-gray-100',
        description: 'Air quality index information is currently unavailable.',
      };
  }
}
