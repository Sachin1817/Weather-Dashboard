import React from 'react';
import { motion } from 'framer-motion';
import { 
  WiHumidity, WiStrongWind, WiBarometer, WiThermometer, WiCloudy 
} from 'react-icons/wi';
import { BiShow } from 'react-icons/bi';
import type { CurrentWeather, TempUnitType } from '../types/weather';
import { formatTemp } from '../utils/weatherUtils';

interface WeatherHighlightsProps {
  current: CurrentWeather;
  unit: TempUnitType;
}

export const WeatherHighlights: React.FC<WeatherHighlightsProps> = ({ current, unit }) => {
  // 1. Wind mapping
  const windDirection = (deg: number) => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return directions[Math.round(((deg %= 360) < 0 ? deg + 360 : deg) / 45) % 8];
  };

  // Convert wind speed from m/s to km/h for display ease
  const windKmH = Math.round(current.windSpeed * 3.6);

  // 2. Humidity commentary
  const getHumidityComment = (h: number) => {
    if (h < 30) return 'Very dry air. Can cause dry skin.';
    if (h < 60) return 'Comfortable humidity level.';
    if (h < 80) return 'Sticky, humid air. Fairly warm feel.';
    return 'Extremely damp. High moisture saturation.';
  };

  // 3. Pressure commentary
  const getPressureComment = (hpa: number) => {
    if (hpa < 1009) return 'Low pressure. Weather may turn rainy.';
    if (hpa < 1022) return 'Normal atmospheric pressure.';
    return 'High pressure. Stable, clear weather expected.';
  };

  // 4. Visibility commentary
  const getVisibilityComment = (m: number) => {
    const km = m / 1000;
    if (km >= 10) return 'Perfect visibility clarity.';
    if (km >= 5) return 'Minor haze. Safe driving.';
    if (km >= 2) return 'Moderate fog or heavy rain.';
    return 'Dangerously low visibility. Fog hazard.';
  };

  // 5. Cloud cover commentary
  const getCloudComment = (c: number) => {
    if (c < 10) return 'Completely clear skies.';
    if (c < 30) return 'Mostly sunny conditions.';
    if (c < 70) return 'Partially cloudy views.';
    return 'Heavily overcast sky.';
  };

  const highlights = [
    {
      title: 'Wind Status',
      value: `${windKmH} km/h`,
      icon: <WiStrongWind className="w-8 h-8 text-indigo-500" />,
      comment: `Wind is blowing from the ${windDirection(current.windDeg)} (${current.windDeg}°)`,
      // Compass element
      extra: (
        <div className="flex items-center gap-3 mt-1.5 bg-slate-50/50 dark:bg-slate-800/20 px-3 py-2 rounded-2xl border border-slate-100 dark:border-slate-800/10">
          <div className="w-7 h-7 rounded-full border border-slate-300 dark:border-slate-700 flex items-center justify-center relative">
            <span className="text-[7px] text-slate-400 font-bold absolute top-0.5">N</span>
            <div 
              className="w-1.5 h-3 bg-indigo-600 rounded-full transition-transform duration-500"
              style={{ transform: `rotate(${current.windDeg}deg)` }}
            />
          </div>
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Compass Bearing</span>
        </div>
      ),
    },
    {
      title: 'Humidity',
      value: `${current.humidity}%`,
      icon: <WiHumidity className="w-8 h-8 text-cyan-500" />,
      comment: getHumidityComment(current.humidity),
      extra: (
        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold block mt-1">
          Dew point is {formatTemp(current.dewPoint, unit)}
        </span>
      ),
    },
    {
      title: 'Pressure',
      value: `${current.pressure} hPa`,
      icon: <WiBarometer className="w-8 h-8 text-emerald-500" />,
      comment: getPressureComment(current.pressure),
    },
    {
      title: 'Visibility',
      value: `${(current.visibility / 1000).toFixed(1)} km`,
      icon: <BiShow className="w-8 h-8 text-amber-500" />,
      comment: getVisibilityComment(current.visibility),
    },
    {
      title: 'Dew Point',
      value: formatTemp(current.dewPoint, unit),
      icon: <WiThermometer className="w-8 h-8 text-rose-500" />,
      comment: `Atmospheric moisture condensation threshold.`,
    },
    {
      title: 'Cloud Coverage',
      value: `${current.clouds}%`,
      icon: <WiCloudy className="w-8 h-8 text-sky-500" />,
      comment: getCloudComment(current.clouds),
    },
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 px-1">
        Weather Highlights
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {highlights.map((item, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: idx * 0.05 }}
            className="glass-card p-5 rounded-3xl border border-white/20 dark:border-slate-800/40 shadow-sm flex flex-col justify-between min-h-[145px]"
          >
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                {item.title}
              </span>
              <div className="p-1 bg-slate-50 dark:bg-slate-800/30 rounded-xl">
                {item.icon}
              </div>
            </div>

            <div className="my-2.5">
              <strong className="text-2xl font-extrabold text-slate-800 dark:text-white font-sans">
                {item.value}
              </strong>
            </div>

            <div className="space-y-1">
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 leading-normal">
                {item.comment}
              </p>
              {item.extra}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
