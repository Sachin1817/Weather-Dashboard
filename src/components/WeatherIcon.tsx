import React from 'react';
import {
  WiDaySunny,
  WiNightClear,
  WiDayCloudy,
  WiNightAltCloudy,
  WiCloud,
  WiCloudy,
  WiShowers,
  WiDayRain,
  WiNightAltRain,
  WiThunderstorm,
  WiSnow,
  WiFog,
} from 'react-icons/wi';

interface WeatherIconProps {
  iconCode: string;
  className?: string;
  size?: number;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({ iconCode, className = '', size }) => {
  const iconProps = {
    className: className,
    style: size ? { width: `${size}px`, height: `${size}px` } : undefined,
  };

  // Extract base icon ID (e.g. "01d" -> "01")
  const baseCode = iconCode.substring(0, 2);
  const isNight = iconCode.endsWith('n');

  switch (baseCode) {
    case '01': // Clear
      return isNight ? (
        <WiNightClear {...iconProps} className={`${className} text-yellow-200 dark:text-yellow-100`} />
      ) : (
        <WiDaySunny {...iconProps} className={`${className} text-amber-500`} />
      );
    case '02': // Partly Cloudy
      return isNight ? (
        <WiNightAltCloudy {...iconProps} className={`${className} text-indigo-200`} />
      ) : (
        <WiDayCloudy {...iconProps} className={`${className} text-amber-400`} />
      );
    case '03': // Scattered Clouds
      return <WiCloud {...iconProps} className={`${className} text-sky-400 dark:text-sky-300`} />;
    case '04': // Broken/Overcast Clouds
      return <WiCloudy {...iconProps} className={`${className} text-slate-400 dark:text-slate-300`} />;
    case '09': // Showers/Drizzle
      return <WiShowers {...iconProps} className={`${className} text-cyan-500`} />;
    case '10': // Rain
      return isNight ? (
        <WiNightAltRain {...iconProps} className={`${className} text-cyan-600`} />
      ) : (
        <WiDayRain {...iconProps} className={`${className} text-cyan-500`} />
      );
    case '11': // Thunderstorm
      return <WiThunderstorm {...iconProps} className={`${className} text-indigo-500 dark:text-indigo-400`} />;
    case '13': // Snow
      return <WiSnow {...iconProps} className={`${className} text-sky-200 dark:text-sky-100`} />;
    case '50': // Fog
      return <WiFog {...iconProps} className={`${className} text-slate-300 dark:text-slate-400`} />;
    default:
      return <WiCloudy {...iconProps} className={`${className} text-slate-400`} />;
  }
};
