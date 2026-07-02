import React from 'react';
import { motion } from 'framer-motion';
import { WiWindy } from 'react-icons/wi';
import type { AirQuality } from '../types/weather';
import { getAQIDetails } from '../utils/weatherUtils';

interface AirQualityCardProps {
  airQuality: AirQuality;
}

export const AirQualityCard: React.FC<AirQualityCardProps> = ({ airQuality }) => {
  const details = getAQIDetails(airQuality.aqi);

  // Define thresholds for PM2.5, PM10, O3, NO2 (EU/EPA air safety limit standards)
  const stats = [
    { label: 'PM2.5', value: airQuality.pm2_5, max: 25, unit: 'µg/m³' },
    { label: 'PM10', value: airQuality.pm10, max: 50, unit: 'µg/m³' },
    { label: 'Ozone (O₃)', value: airQuality.o3, max: 100, unit: 'µg/m³' },
    { label: 'Nitrogen (NO₂)', value: airQuality.no2, max: 40, unit: 'µg/m³' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      className="glass-panel p-6 rounded-3xl border border-white/20 dark:border-slate-800/40 shadow-lg space-y-4"
    >
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <WiWindy className="w-6 h-6 text-slate-400" />
          Air Quality
        </h3>
        
        {/* AQI Badge */}
        <span className={`text-xs font-bold px-3 py-1 rounded-full bg-gradient-to-r shadow-sm ${details.color}`}>
          AQI {airQuality.aqi} - {details.label}
        </span>
      </div>

      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
        {details.description}
      </p>

      {/* Grid displaying indicators and pollutant concentrations */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat, idx) => {
          const percentage = Math.min((stat.value / stat.max) * 100, 100);
          
          let safetyColor = 'bg-emerald-500';
          if (percentage > 80) safetyColor = 'bg-rose-500';
          else if (percentage > 50) safetyColor = 'bg-amber-400';

          return (
            <div key={idx} className="bg-white/40 dark:bg-slate-800/20 p-3 rounded-2xl border border-white/10 dark:border-slate-800/10 space-y-2">
              <span className="block text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                {stat.label}
              </span>
              <div className="flex items-baseline gap-1">
                <strong className="text-base font-extrabold text-slate-800 dark:text-white font-sans">
                  {stat.value.toFixed(1)}
                </strong>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">
                  {stat.unit}
                </span>
              </div>

              {/* Progress bar indication */}
              <div className="w-full h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${safetyColor}`} 
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};
