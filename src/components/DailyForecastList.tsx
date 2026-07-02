import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import type { DailyForecast, TempUnitType } from '../types/weather';
import { formatTemp, formatDayName, formatShortDate } from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';

interface DailyForecastListProps {
  daily: DailyForecast[];
  unit: TempUnitType;
}

export const DailyForecastList: React.FC<DailyForecastListProps> = ({ daily, unit }) => {
  // Calculate weekly temperature range extremes to plot relative span bars
  const bounds = useMemo(() => {
    if (daily.length === 0) return { min: 0, max: 100 };
    const mins = daily.map((d) => d.tempMin);
    const maxs = daily.map((d) => d.tempMax);
    return {
      min: Math.min(...mins),
      max: Math.max(...maxs),
    };
  }, [daily]);

  const range = bounds.max - bounds.min || 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="glass-panel p-6 rounded-3xl border border-white/20 dark:border-slate-800/40 shadow-lg space-y-4"
    >
      <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 px-1">
        7-Day Forecast
      </h3>

      <div className="space-y-3.5">
        {daily.map((day, idx) => {
          const isToday = idx === 0;
          const dayName = isToday ? 'Today' : formatDayName(day.date);
          const shortDate = formatShortDate(day.date);

          // Calculate percentage offsets for relative range bar
          const minPercent = ((day.tempMin - bounds.min) / range) * 100;
          const maxPercent = ((day.tempMax - bounds.min) / range) * 100;

          return (
            <div
              key={`${day.date}-${idx}`}
              className="flex items-center justify-between gap-4 py-2 border-b border-slate-100 dark:border-slate-800/30 last:border-0 text-sm font-semibold text-slate-600 dark:text-slate-400"
            >
              {/* Day Name */}
              <div className="w-24 sm:w-28 flex flex-col">
                <span className={`font-extrabold ${isToday ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-800 dark:text-slate-200'}`}>
                  {dayName}
                </span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase mt-0.5">
                  {shortDate}
                </span>
              </div>

              {/* Icon and Description */}
              <div className="flex items-center gap-2 flex-1 max-w-[120px] sm:max-w-[140px]">
                <WeatherIcon iconCode={day.icon} className="w-6.5 h-6.5" />
                <span className="text-xs truncate capitalize text-slate-700 dark:text-slate-300 font-medium">
                  {day.description}
                </span>
              </div>

              {/* Range bar (Temperature bar) */}
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-slate-500 w-8 text-right">
                  {formatTemp(day.tempMin, unit).replace(/[^\d-]/g, '')}°
                </span>

                {/* Relative bar track */}
                <div className="w-16 sm:w-24 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                  <div
                    className="absolute h-full rounded-full bg-gradient-to-r from-sky-400 to-amber-400 dark:from-sky-500 dark:to-orange-500"
                    style={{
                      left: `${minPercent}%`,
                      width: `${maxPercent - minPercent}%`,
                    }}
                  />
                </div>

                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 w-8">
                  {formatTemp(day.tempMax, unit).replace(/[^\d-]/g, '')}°
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};
