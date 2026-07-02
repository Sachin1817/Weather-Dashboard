import React from 'react';
import { motion } from 'framer-motion';
import { BiX, BiMapPin } from 'react-icons/bi';
import type { CitySuggestion } from '../types/weather';

interface FavoritesBarProps {
  favorites: CitySuggestion[];
  onSelectFavorite: (city: CitySuggestion) => void;
  onRemoveFavorite: (city: CitySuggestion) => void;
  currentCity: CitySuggestion | null;
}

export const FavoritesBar: React.FC<FavoritesBarProps> = ({
  favorites,
  onSelectFavorite,
  onRemoveFavorite,
  currentCity,
}) => {
  if (favorites.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-2 px-1"
    >
      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
        <BiMapPin className="w-3.5 h-3.5 text-indigo-500" />
        <span>Favorite Locations</span>
      </div>

      <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar scroll-smooth snap-x">
        {favorites.map((city, idx) => {
          const isActive = currentCity && currentCity.lat === city.lat && currentCity.lon === city.lon;

          return (
            <motion.div
              key={`${city.lat}-${city.lon}-${idx}`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-bold shadow-sm select-none transition-all cursor-pointer snap-align-start ${
                isActive
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/10'
                  : 'bg-white/40 dark:bg-slate-800/30 text-slate-700 dark:text-slate-300 border-white/20 dark:border-slate-800/20 hover:bg-slate-50 dark:hover:bg-slate-800/55'
              }`}
              onClick={() => onSelectFavorite(city)}
            >
              <span>{city.name}</span>
              <span className={`text-[9px] uppercase px-1 rounded-sm ${isActive ? 'bg-white/25 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                {city.country}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRemoveFavorite(city);
                }}
                className={`p-0.5 rounded-full transition-colors ${
                  isActive ? 'hover:bg-white/20 text-white' : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 hover:text-rose-500'
                }`}
                title="Remove from favorites"
              >
                <BiX className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};
