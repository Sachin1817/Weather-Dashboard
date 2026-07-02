import React from 'react';
import { WiRaindrops, WiCloudyWindy, WiCloudy } from 'react-icons/wi';
import { BiRefresh, BiSearchAlt, BiCompass } from 'react-icons/bi';

interface ErrorDisplayProps {
  error: any;
  resetErrorBoundary?: () => void;
  onRetry?: () => void;
  type?: 'general' | 'location' | 'search' | 'network';
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  error,
  onRetry,
  type = 'general',
}) => {
  const getErrorContent = () => {
    const message = typeof error === 'string' ? error : error?.message || '';
    const isOffline = !navigator.onLine || message.toLowerCase().includes('network');
    const isNotFound = message.toLowerCase().includes('not found') || message.toLowerCase().includes('404');
    const isLimit = message.toLowerCase().includes('limit') || message.toLowerCase().includes('429');

    if (isOffline || type === 'network') {
      return {
        icon: <WiCloudyWindy className="w-20 h-20 text-indigo-400 animate-pulse" />,
        title: 'Connection Lost',
        description: 'We cannot connect to the weather service. Please check your internet connection and try again.',
        buttonText: 'Try Reconnecting',
      };
    }

    if (isNotFound || type === 'search') {
      return {
        icon: <BiSearchAlt className="w-16 h-16 text-amber-500" />,
        title: 'Location Not Found',
        description: "We couldn't find the city you searched for. Please double-check spelling or try searching for a larger city.",
        buttonText: 'Clear Search',
      };
    }

    if (isLimit) {
      return {
        icon: <WiRaindrops className="w-20 h-20 text-rose-500 animate-bounce" />,
        title: 'API Limit Exceeded',
        description: 'The weather service has received too many requests from this client. Please wait a minute and refresh.',
        buttonText: 'Try Again',
      };
    }

    if (type === 'location' || message.toLowerCase().includes('denied') || message.toLowerCase().includes('location')) {
      return {
        icon: <BiCompass className="w-16 h-16 text-rose-400" />,
        title: 'Location Access Denied',
        description: 'Permission to access your location was denied. Please search for your city manually above, or enable location access in your browser settings.',
        buttonText: 'Try Geolocation Again',
      };
    }

    return {
      icon: <WiCloudy className="w-20 h-20 text-slate-400" />,
      title: 'Something Went Wrong',
      description: message || 'An unexpected error occurred while loading weather data. Please try again later.',
      buttonText: 'Reload Page',
    };
  };

  const content = getErrorContent();

  return (
    <div className="glass-panel p-8 rounded-3xl max-w-md mx-auto text-center flex flex-col items-center gap-4 my-8 shadow-xl">
      <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-full">
        {content.icon}
      </div>
      <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100">{content.title}</h2>
      <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
        {content.description}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-2 flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition-all shadow-md shadow-indigo-500/10 cursor-pointer active:scale-95"
        >
          <BiRefresh className="w-5 h-5" />
          {content.buttonText}
        </button>
      )}
    </div>
  );
};
