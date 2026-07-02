import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BiSearch, BiCompass, BiSun, BiMoon, BiStar, BiTrash, BiSolidStar, BiLaptop
} from 'react-icons/bi';
import { useSettings } from '../context/SettingsContext';
import { useDebounce } from '../hooks/useDebounce';
import { weatherService } from '../services/weatherService';
import type { CitySuggestion } from '../types/weather';

interface HeaderProps {
  currentCity: CitySuggestion | null;
  onSelectCity: (city: CitySuggestion) => void;
  isLoadingLocation: boolean;
  onTriggerLocation: () => void;
  favorites: CitySuggestion[];
  onToggleFavorite: (city: CitySuggestion) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentCity,
  onSelectCity,
  isLoadingLocation,
  onTriggerLocation,
  favorites,
  onToggleFavorite,
}) => {
  const { theme, setTheme, unit, setUnit, provider, setProvider } = useSettings();
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<CitySuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [history, setHistory] = useState<CitySuggestion[]>(() => {
    try {
      const stored = localStorage.getItem('wd_search_history');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [activeIndex, setActiveIndex] = useState(-1);
  const debouncedSearch = useDebounce(searchQuery, 400);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync Search History to local storage
  const saveHistory = (updatedHistory: CitySuggestion[]) => {
    setHistory(updatedHistory);
    localStorage.setItem('wd_search_history', JSON.stringify(updatedHistory));
  };

  const addToHistory = (city: CitySuggestion) => {
    const filtered = history.filter(
      (item) => !(item.lat === city.lat && item.lon === city.lon)
    );
    const updated = [city, ...filtered].slice(0, 5); // limit to 5 items
    saveHistory(updated);
  };

  const deleteHistoryItem = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    const updated = history.filter((_, i) => i !== index);
    saveHistory(updated);
  };

  const clearAllHistory = (e: React.MouseEvent) => {
    e.stopPropagation();
    saveHistory([]);
  };

  // Keyboard shortcut '/' to focus search input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Fetch suggestions
  useEffect(() => {
    if (debouncedSearch.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const fetchSuggestions = async () => {
      setIsSearching(true);
      try {
        const results = await weatherService.searchCities(debouncedSearch, provider);
        setSuggestions(results);
        setActiveIndex(-1);
      } catch (err) {
        console.error('Error fetching suggestions:', err);
      } finally {
        setIsSearching(false);
      }
    };

    fetchSuggestions();
  }, [debouncedSearch, provider]);

  // Handle outside click to close dropdowns
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectSuggestion = (city: CitySuggestion) => {
    onSelectCity(city);
    addToHistory(city);
    setSearchQuery('');
    setSuggestions([]);
    setIsFocused(false);
    inputRef.current?.blur();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const listLength = searchQuery.trim().length >= 2 ? suggestions.length : history.length;
      setActiveIndex((prev) => (prev < listLength - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const listLength = searchQuery.trim().length >= 2 ? suggestions.length : history.length;
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : listLength - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (searchQuery.trim().length >= 2) {
        if (activeIndex >= 0 && activeIndex < suggestions.length) {
          handleSelectSuggestion(suggestions[activeIndex]);
        } else if (suggestions.length > 0) {
          handleSelectSuggestion(suggestions[0]);
        }
      } else {
        if (activeIndex >= 0 && activeIndex < history.length) {
          handleSelectSuggestion(history[activeIndex]);
        }
      }
    } else if (e.key === 'Escape') {
      setIsFocused(false);
      inputRef.current?.blur();
    }
  };

  const isFavorite = currentCity && favorites.some(
    (item) => item.lat === currentCity.lat && item.lon === currentCity.lon
  );

  return (
    <header className="glass-panel p-4 md:p-6 rounded-3xl flex flex-col md:flex-row justify-between items-center gap-4 shadow-lg border border-white/20 dark:border-slate-800/40 relative">
      {/* Brand Logo & Name */}
      <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-between p-1.5 shadow-md shadow-indigo-600/20">
            {/* Minimal wind/sun icon design */}
            <div className="w-full h-full bg-white dark:bg-slate-900 rounded-lg flex items-center justify-center font-bold text-indigo-600 text-lg">
              W
            </div>
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-800 dark:text-white">
            Clima<span className="text-indigo-600">SaaS</span>
          </span>
        </div>

        {/* Favorite Star (Mobile display) */}
        {currentCity && (
          <button
            onClick={() => onToggleFavorite(currentCity)}
            className="md:hidden p-2 rounded-xl bg-white/40 dark:bg-slate-800/30 hover:bg-slate-100/50 dark:hover:bg-slate-800/60 border border-white/10 dark:border-slate-800/20 text-yellow-500 hover:scale-105 active:scale-95 transition-all cursor-pointer"
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            {isFavorite ? <BiSolidStar className="w-6 h-6" /> : <BiStar className="w-6 h-6" />}
          </button>
        )}
      </div>

      {/* Main Search Panel */}
      <div ref={searchRef} className="relative w-full md:max-w-md flex-grow">
        <div className="relative">
          <BiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search city... (Press '/' to focus)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onKeyDown={handleKeyDown}
            className="w-full glass-input pl-12 pr-16 py-3 rounded-2xl text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 outline-none text-sm transition-all focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 shadow-sm"
          />
          
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
            {isSearching && (
              <div className="w-4 h-4 border-2 border-indigo-600/30 border-t-indigo-600 rounded-full animate-spin mr-1" />
            )}
            <kbd className="hidden sm:inline-flex px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 text-[10px] font-semibold border border-slate-200 dark:border-slate-700/60 rounded">
              /
            </kbd>
            <button
              onClick={onTriggerLocation}
              disabled={isLoadingLocation}
              className={`p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-950/60 transition-all border border-indigo-100/50 dark:border-indigo-950/30 cursor-pointer ${isLoadingLocation ? 'animate-pulse' : 'active:scale-95'}`}
              title="Use current location"
            >
              <BiCompass className={`w-4 h-4 ${isLoadingLocation ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Dropdown Suggestions & History */}
        <AnimatePresence>
          {isFocused && (searchQuery.trim().length >= 2 || history.length > 0) && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.15 }}
              className="absolute left-0 right-0 mt-2 glass-panel border border-white/30 dark:border-slate-800/60 rounded-2xl shadow-xl z-50 overflow-hidden"
            >
              {searchQuery.trim().length >= 2 ? (
                // Suggestions Panel
                <div className="max-h-72 overflow-y-auto p-2 space-y-1">
                  {suggestions.length === 0 && !isSearching ? (
                    <div className="p-4 text-center text-sm text-slate-500 dark:text-slate-400">
                      No cities found.
                    </div>
                  ) : (
                    suggestions.map((city, idx) => (
                      <button
                        key={`${city.lat}-${city.lon}-${idx}`}
                        onClick={() => handleSelectSuggestion(city)}
                        className={`w-full text-left px-4 py-2.5 rounded-xl flex justify-between items-center text-sm font-medium transition-colors cursor-pointer ${
                          idx === activeIndex
                            ? 'bg-indigo-500 text-white'
                            : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        <div>
                          <span>{city.name}</span>
                          {city.state && (
                            <span className={`text-xs ml-1 opacity-80 ${idx === activeIndex ? 'text-white/80' : 'text-slate-400 dark:text-slate-500'}`}>
                              , {city.state}
                            </span>
                          )}
                        </div>
                        <span className={`text-xs uppercase px-1.5 py-0.5 rounded font-bold ${
                          idx === activeIndex 
                            ? 'bg-white/20 text-white' 
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200/50 dark:border-slate-700/50'
                        }`}>
                          {city.country}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              ) : (
                // History Panel
                <div className="p-2 space-y-1">
                  <div className="px-3 py-1.5 flex justify-between items-center border-b border-slate-100 dark:border-slate-800/50 mb-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      Recent Searches
                    </span>
                    <button
                      onClick={clearAllHistory}
                      className="text-[10px] font-bold text-rose-500 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      Clear All
                    </button>
                  </div>
                  {history.map((city, idx) => (
                    <button
                      key={`${city.lat}-${city.lon}-${idx}`}
                      onClick={() => handleSelectSuggestion(city)}
                      className={`w-full text-left px-3 py-2 rounded-xl flex justify-between items-center text-sm font-medium transition-colors cursor-pointer ${
                        idx === activeIndex
                          ? 'bg-indigo-500 text-white'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <div>
                        <span>{city.name}</span>
                        <span className={`text-xs ml-1 opacity-80 ${idx === activeIndex ? 'text-white/80' : 'text-slate-400 dark:text-slate-500'}`}>
                          ({city.country})
                        </span>
                      </div>
                      <button
                        onClick={(e) => deleteHistoryItem(e, idx)}
                        className={`p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700/60 ${
                          idx === activeIndex ? 'text-white hover:bg-white/10' : 'text-slate-400 hover:text-rose-500'
                        }`}
                        title="Delete search"
                      >
                        <BiTrash className="w-3.5 h-3.5" />
                      </button>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Control Widgets Settings */}
      <div className="flex flex-wrap items-center justify-center gap-3 w-full md:w-auto">
        {/* Favorite Star (Desktop) */}
        {currentCity && (
          <button
            onClick={() => onToggleFavorite(currentCity)}
            className="hidden md:flex p-2.5 rounded-xl bg-white/40 dark:bg-slate-800/30 hover:bg-slate-100/50 dark:hover:bg-slate-800/60 border border-white/10 dark:border-slate-800/20 text-yellow-500 hover:scale-105 active:scale-95 transition-all cursor-pointer"
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            {isFavorite ? <BiSolidStar className="w-5 h-5" /> : <BiStar className="w-5 h-5" />}
          </button>
        )}

        {/* Weather Engine Switcher */}
        <div className="flex bg-white/40 dark:bg-slate-800/30 rounded-xl p-1 border border-white/10 dark:border-slate-800/20 shadow-inner">
          <button
            onClick={() => setProvider('openweathermap')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              provider === 'openweathermap'
                ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            OWM
          </button>
          <button
            onClick={() => setProvider('openmeteo')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              provider === 'openmeteo'
                ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Meteo
          </button>
        </div>

        {/* Celsius/Fahrenheit Unit Switcher */}
        <div className="flex bg-white/40 dark:bg-slate-800/30 rounded-xl p-1 border border-white/10 dark:border-slate-800/20 shadow-inner">
          <button
            onClick={() => setUnit('celsius')}
            className={`w-8 h-8 rounded-lg text-xs font-bold transition-all flex items-center justify-center cursor-pointer ${
              unit === 'celsius'
                ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            °C
          </button>
          <button
            onClick={() => setUnit('fahrenheit')}
            className={`w-8 h-8 rounded-lg text-xs font-bold transition-all flex items-center justify-center cursor-pointer ${
              unit === 'fahrenheit'
                ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            °F
          </button>
        </div>

        {/* Theme Preference Switcher */}
        <div className="flex bg-white/40 dark:bg-slate-800/30 rounded-xl p-1 border border-white/10 dark:border-slate-800/20 shadow-inner">
          <button
            onClick={() => setTheme('light')}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
              theme === 'light'
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
            title="Light mode"
          >
            <BiSun className="w-4.5 h-4.5" />
          </button>
          <button
            onClick={() => setTheme('dark')}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
              theme === 'dark'
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
            title="Dark mode"
          >
            <BiMoon className="w-4.5 h-4.5" />
          </button>
          <button
            onClick={() => setTheme('system')}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
              theme === 'system'
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
            title="System theme"
          >
            <BiLaptop className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
