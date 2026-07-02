import React from 'react';
import { motion } from 'framer-motion';
import { WiSunrise, WiSunset, WiThermometer } from 'react-icons/wi';
import { BiSun } from 'react-icons/bi';
import type { CurrentWeather, TempUnitType } from '../types/weather';
import { formatTemp, formatTime, formatShortDate } from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherCardProps {
  current: CurrentWeather;
  unit: TempUnitType;
}

export const CurrentWeatherCard: React.FC<CurrentWeatherCardProps> = ({ current, unit }) => {
  const formattedTemp = formatTemp(current.temp, unit);
  const formattedFeelsLike = formatTemp(current.feelsLike, unit);
  const formattedMin = formatTemp(current.tempMin, unit);
  const formattedMax = formatTemp(current.tempMax, unit);

  // Timezone adjustment offset helper
  const nowUnix = Math.floor(Date.now() / 1000);
  const formattedDate = formatShortDate(nowUnix);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-panel p-6 md:p-8 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-xl border border-white/20 dark:border-slate-800/40 relative overflow-hidden"
    >
      {/* Decorative gradient overlay behind weather icon */}
      <div className="absolute -right-10 -top-10 w-44 h-44 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none dark:bg-indigo-900/15" />

      {/* Temp and Location Details */}
      <div className="space-y-4 w-full md:w-auto relative z-10">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-800 dark:text-white tracking-tight flex items-baseline gap-2">
            {current.cityName}
            <span className="text-sm font-bold bg-slate-200/60 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded-lg border border-slate-300/20 dark:border-slate-800/30 uppercase">
              {current.countryCode}
            </span>
          </h1>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1">
            {formattedDate} • <span className="capitalize">{current.description}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-6xl md:text-7xl font-bold tracking-tighter text-slate-800 dark:text-white font-sans">
            {formattedTemp}
          </span>
          <div className="flex flex-col text-sm font-medium text-slate-500 dark:text-slate-400">
            <span className="text-rose-500 dark:text-rose-400 flex items-center">
              ▲ {formattedMax}
            </span>
            <span className="text-sky-500 dark:text-sky-400 flex items-center">
              ▼ {formattedMin}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-600 dark:text-slate-400 pt-1">
          <span className="flex items-center gap-1.5 bg-white/40 dark:bg-slate-800/40 px-3 py-1.5 rounded-xl border border-white/20 dark:border-slate-800/20">
            <WiThermometer className="w-5 h-5 text-indigo-500" />
            Feels like: <strong className="text-slate-800 dark:text-white font-bold">{formattedFeelsLike}</strong>
          </span>
          <span className="flex items-center gap-1.5 bg-white/40 dark:bg-slate-800/40 px-3 py-1.5 rounded-xl border border-white/20 dark:border-slate-800/20">
            <BiSun className="w-5 h-5 text-amber-500" />
            UV Index: <strong className="text-slate-800 dark:text-white font-bold">{current.uvIndex.toFixed(0)}</strong>
          </span>
        </div>
      </div>

      {/* Icon and Sunrise/Sunset Summary */}
      <div className="flex md:flex-col lg:flex-row items-center gap-6 justify-between w-full md:w-auto border-t border-slate-100 dark:border-slate-800/40 md:border-t-0 pt-4 md:pt-0">
        <div className="flex items-center gap-5">
          <div className="relative flex items-center justify-center w-24 h-24 md:w-28 md:h-28 rounded-3xl bg-white/30 dark:bg-slate-800/25 border border-white/10 dark:border-slate-800/10 shadow-inner">
            <WeatherIcon iconCode={current.icon} className="w-20 h-20 md:w-24 md:h-24 animate-pulse" />
          </div>
        </div>

        <div className="flex flex-col gap-3 font-semibold text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-500">
              <WiSunrise className="w-7 h-7" />
            </div>
            <div>
              <span className="block text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider">Sunrise</span>
              <strong className="text-slate-700 dark:text-slate-300 font-bold">{formatTime(current.sunrise)}</strong>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-500">
              <WiSunset className="w-7 h-7" />
            </div>
            <div>
              <span className="block text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider">Sunset</span>
              <strong className="text-slate-700 dark:text-slate-300 font-bold">{formatTime(current.sunset)}</strong>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
