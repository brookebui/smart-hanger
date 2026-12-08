const defaultLocation = { latitude: 42.2808, longitude: -83.743, name: 'Ann Arbor, MI' };

function configuredLocation() {
  const latitude = process.env.EXPO_PUBLIC_WEATHER_LATITUDE?.trim();
  const longitude = process.env.EXPO_PUBLIC_WEATHER_LONGITUDE?.trim();
  const name = process.env.EXPO_PUBLIC_WEATHER_LOCATION?.trim();
  if (!latitude || !longitude || !name) return defaultLocation;

  const lat = Number(latitude);
  const lon = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return defaultLocation;
  }
  return { latitude: lat, longitude: lon, name };
}

export const weatherLocation = configuredLocation();

export type CurrentWeather = {
  temperature: number;
  feelsLike: number;
  condition: string;
  icon: 'sunny-outline' | 'moon-outline' | 'partly-sunny-outline' | 'cloud-outline' | 'rainy-outline' | 'snow-outline' | 'thunderstorm-outline';
};

function describeConditions(code: number, isDay: boolean): Pick<CurrentWeather, 'condition' | 'icon'> {
  if (code === 0 || code === 1) return { condition: code === 0 ? 'Clear' : 'Mostly clear', icon: isDay ? 'sunny-outline' : 'moon-outline' };
  if (code === 2) return { condition: 'Partly cloudy', icon: isDay ? 'partly-sunny-outline' : 'cloud-outline' };
  if (code === 3) return { condition: 'Overcast', icon: 'cloud-outline' };
  if (code === 45 || code === 48) return { condition: 'Fog', icon: 'cloud-outline' };
  if ([51, 53, 55].includes(code)) return { condition: 'Drizzle', icon: 'rainy-outline' };
  if ([56, 57].includes(code)) return { condition: 'Freezing drizzle', icon: 'rainy-outline' };
  if ([61, 63, 65].includes(code)) return { condition: 'Rain', icon: 'rainy-outline' };
  if ([66, 67].includes(code)) return { condition: 'Freezing rain', icon: 'rainy-outline' };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { condition: 'Snow', icon: 'snow-outline' };
  if ([80, 81, 82].includes(code)) return { condition: 'Rain showers', icon: 'rainy-outline' };
  if ([95, 96, 97, 99].includes(code)) return { condition: 'Thunderstorms', icon: 'thunderstorm-outline' };
  return { condition: 'Conditions unavailable', icon: 'cloud-outline' };
}

export async function fetchWeather(signal: AbortSignal): Promise<CurrentWeather> {
  const query = new URLSearchParams({
    latitude: String(weatherLocation.latitude),
    longitude: String(weatherLocation.longitude),
    current: 'temperature_2m,apparent_temperature,weather_code,is_day',
    temperature_unit: 'fahrenheit',
  });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${query}`, { signal });
  if (!response.ok) throw new Error(`Weather request failed: ${response.status}`);

  const { current } = await response.json();
  const { temperature_2m, apparent_temperature, weather_code, is_day } = current ?? {};
  if (!Number.isFinite(temperature_2m) || !Number.isFinite(apparent_temperature) || !Number.isInteger(weather_code)) {
    throw new Error('Weather response is missing current conditions');
  }

  return {
    temperature: Math.round(temperature_2m),
    feelsLike: Math.round(apparent_temperature),
    ...describeConditions(weather_code, is_day !== 0),
  };
}
