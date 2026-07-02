import React from 'react';

export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`animate-pulse bg-slate-200 dark:bg-slate-700/50 rounded-xl ${className}`} />
  );
};

export const CurrentWeatherSkeleton: React.FC = () => {
  return (
    <div className="glass-card p-6 rounded-3xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
      <div className="space-y-4 w-full md:w-auto">
        <Skeleton className="h-6 w-32" />
        <div className="flex items-baseline gap-2">
          <Skeleton className="h-16 w-24" />
          <Skeleton className="h-8 w-8" />
        </div>
        <Skeleton className="h-4 w-40" />
      </div>
      <div className="flex gap-6 w-full md:w-auto justify-between md:justify-end">
        <div className="space-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-6 w-24" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-6 w-24" />
        </div>
        <Skeleton className="h-16 w-16 rounded-full" />
      </div>
    </div>
  );
};

export const HourlyForecastSkeleton: React.FC = () => {
  return (
    <div className="space-y-3">
      <Skeleton className="h-6 w-40" />
      <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="glass-card p-4 rounded-2xl flex flex-col items-center gap-3 min-w-[90px] flex-1">
            <Skeleton className="h-4 w-12" />
            <Skeleton className="h-8 w-8 rounded-full" />
            <Skeleton className="h-5 w-10" />
            <Skeleton className="h-3 w-8" />
          </div>
        ))}
      </div>
    </div>
  );
};

export const DailyForecastSkeleton: React.FC = () => {
  return (
    <div className="glass-card p-6 rounded-3xl space-y-4">
      <Skeleton className="h-6 w-36" />
      <div className="space-y-3">
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} className="flex items-center justify-between gap-4 py-2 border-b border-slate-100 dark:border-slate-800 last:border-0">
            <Skeleton className="h-4 w-20" />
            <div className="flex items-center gap-2">
              <Skeleton className="h-6 w-6 rounded-full" />
              <Skeleton className="h-4 w-16" />
            </div>
            <div className="flex items-center gap-3">
              <Skeleton className="h-4 w-8" />
              <Skeleton className="h-2 w-16 rounded-full" />
              <Skeleton className="h-4 w-8" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AirQualitySkeleton: React.FC = () => {
  return (
    <div className="glass-card p-6 rounded-3xl space-y-4">
      <div className="flex justify-between items-center">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
      <Skeleton className="h-4 w-full" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-slate-50/50 dark:bg-slate-800/30 p-3 rounded-2xl space-y-2">
            <Skeleton className="h-3 w-10" />
            <Skeleton className="h-5 w-16" />
          </div>
        ))}
      </div>
    </div>
  );
};

export const WeatherHighlightsSkeleton: React.FC = () => {
  return (
    <div className="space-y-4">
      <Skeleton className="h-6 w-48" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="glass-card p-5 rounded-3xl space-y-3">
            <div className="flex justify-between items-center">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-5 w-5 rounded-full" />
            </div>
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-3 w-32" />
          </div>
        ))}
      </div>
    </div>
  );
};

export const DashboardSkeleton: React.FC = () => {
  return (
    <div className="space-y-6">
      <CurrentWeatherSkeleton />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <HourlyForecastSkeleton />
          <AirQualitySkeleton />
          <WeatherHighlightsSkeleton />
        </div>
        <div className="space-y-6">
          <DailyForecastSkeleton />
        </div>
      </div>
    </div>
  );
};
