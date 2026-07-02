import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface RootLayoutProps {
  children: React.ReactNode;
  iconCode?: string;
}

export function getBackgroundClass(iconCode?: string): string {
  if (!iconCode) return 'bg-gradient-clear-day';
  const baseCode = iconCode.substring(0, 2);
  const isNight = iconCode.endsWith('n');

  switch (baseCode) {
    case '01':
    case '02':
      return isNight ? 'bg-gradient-clear-night' : 'bg-gradient-clear-day';
    case '03':
    case '04':
      return isNight ? 'bg-gradient-cloudy-night' : 'bg-gradient-cloudy-day';
    case '09':
    case '10':
      return 'bg-gradient-rainy';
    case '11':
      return 'bg-gradient-stormy';
    case '13':
      return 'bg-gradient-snowy';
    case '50':
      return 'bg-gradient-foggy';
    default:
      return isNight ? 'bg-gradient-clear-night' : 'bg-gradient-clear-day';
  }
}

export const RootLayout: React.FC<RootLayoutProps> = ({ children, iconCode }) => {
  const backgroundClass = useMemo(() => getBackgroundClass(iconCode), [iconCode]);

  return (
    <div className={`min-h-screen w-full relative flex flex-col transition-all duration-1000 ease-in-out overflow-y-auto ${backgroundClass}`}>
      {/* Premium background grid overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px] pointer-events-none" />
      
      {/* Light glow effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-400/10 rounded-full blur-[120px] pointer-events-none dark:bg-indigo-900/10" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-sky-400/10 rounded-full blur-[120px] pointer-events-none dark:bg-purple-900/10" />

      {/* Main glass panel container */}
      <div className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 md:py-10 flex flex-col z-10">
        <main className="flex-grow flex flex-col gap-6 md:gap-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={backgroundClass}
              initial={{ opacity: 0.8 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0.8 }}
              transition={{ duration: 0.8 }}
              className="flex flex-col gap-6 md:gap-10 flex-grow"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="mt-12 text-center text-xs font-medium text-slate-500 dark:text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/20 dark:border-slate-800/40 pt-6">
          <p>© {new Date().getFullYear()} Weather Dashboard. Built with React 19, TypeScript & Vite.</p>
          <div className="flex gap-4">
            <span className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">API Status: Online</span>
            <span>•</span>
            <span className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-semibold">Dual-engine (OWM & Meteo)</span>
          </div>
        </footer>
      </div>
    </div>
  );
};
