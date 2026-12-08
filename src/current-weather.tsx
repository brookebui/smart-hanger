import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { fetchWeather, type CurrentWeather } from './weather';

const refreshInterval = 15 * 60 * 1000;
const requestTimeout = 10 * 1000;

type WeatherState = {
  current?: CurrentWeather;
  status: 'loading' | 'ready' | 'unavailable';
};

const WeatherContext = createContext<(WeatherState & { retry: () => void }) | null>(null);

export function CurrentWeatherProvider({ children }: { children: ReactNode }) {
  const [weather, setWeather] = useState<WeatherState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let disposed = false;
    let pending: AbortController | undefined;

    async function refresh() {
      if (pending) return;
      const request = new AbortController();
      pending = request;
      const timeout = setTimeout(() => request.abort(), requestTimeout);
      try {
        const current = await fetchWeather(request.signal);
        if (!disposed) setWeather({ current, status: 'ready' });
      } catch {
        if (!disposed) setWeather((previous) => ({ ...previous, status: 'unavailable' }));
      } finally {
        clearTimeout(timeout);
        pending = undefined;
      }
    }

    void refresh();
    const interval = setInterval(() => {
      if (AppState.currentState === 'active') void refresh();
    }, refreshInterval);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });

    return () => {
      disposed = true;
      pending?.abort();
      clearInterval(interval);
      subscription.remove();
    };
  }, [attempt]);

  function retry() {
    setWeather((previous) => ({ ...previous, status: 'loading' }));
    setAttempt((previous) => previous + 1);
  }

  return <WeatherContext.Provider value={{ ...weather, retry }}>{children}</WeatherContext.Provider>;
}

export function useCurrentWeather() {
  const weather = useContext(WeatherContext);
  if (!weather) throw new Error('CurrentWeatherProvider is missing');
  return weather;
}
