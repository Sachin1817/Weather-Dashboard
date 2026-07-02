import React from 'react';
import { motion } from 'framer-motion';
import { WiRaindrop } from 'react-icons/wi';
import type { HourlyForecast, TempUnitType } from '../types/weather';
import { formatTemp, formatTime } from '../utils/weatherUtils';
import { WeatherIcon } from './WeatherIcon';

interface HourlyForecastListProps {
  hourly: HourlyForecast[];
  unit: TempUnitType;
}

export const HourlyForecastList: React.FC<HourlyForecastListProps> = ({ hourly, unit }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2 px-1">
        Hourly Forecast
      </h3>
      
      {/* Horizontal Scroll wrapper */}
      <div className="flex gap-4 overflow-x-auto pb-3 pt-1 px-1 no-scrollbar scroll-smooth snap-x snap-mandatory">
        {hourly.map((hour, idx) => {
          const isNow = idx === 0;
          const timeFormatted = isNow ? 'Now' : formatTime(hour.time).replace(':00', '');

          return (
            <motion.div
              key={`${hour.time}-${idx}`}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: idx * 0.03 }}
              className={`glass-card p-4 rounded-2xl flex flex-col items-center gap-2.5 min-w-[95px] flex-grow sm:flex-grow-0 snap-align-start border text-center shadow-sm select-none ${
                isNow 
                  ? 'border-indigo-500/30 bg-indigo-500/10 dark:bg-indigo-500/15 ring-2 ring-indigo-500/10' 
                  : 'border-white/20 dark:border-slate-800/30'
              }`}
            >
              <span className={`text-xs font-bold ${isNow ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}`}>
                {timeFormatted}
              </span>
              
              <div className="w-10 h-10 flex items-center justify-center">
                <WeatherIcon iconCode={hour.icon} className="w-9 h-9" />
              </div>
              
              <span className="text-base font-extrabold text-slate-800 dark:text-white">
                {formatTemp(hour.temp, unit)}
              </span>

              {/* Rain Probability Badge */}
              <div className="flex items-center justify-center min-h-[16px]">
                {hour.rainProbability > 0 ? (
                  <span className="text-[10px] font-bold text-cyan-600 dark:text-cyan-400 flex items-center gap-0.5">
                    <WiRaindrop className="w-4 h-4 text-cyan-500 animate-pulse" />
                    {hour.rainProbability}%
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-400 dark:text-slate-600 font-semibold">-</span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
