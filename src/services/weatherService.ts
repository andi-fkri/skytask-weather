import axios from 'axios';

export interface WeatherData {
  city: string;
  temperatureCelsius: number;
  condition: string;
  windSpeedKmh: number;
  fetchedAt: string;
}

export class CityNotFoundError extends Error {
  constructor(city: string) {
    super(`City not found: ${city}`);
    this.name = 'CityNotFoundError';
  }
}

/**
 * Maps WMO Weather Code to a readable text condition.
 */
export function mapWeatherCodeToCondition(code: number): string {
  switch (code) {
    case 0:
      return 'Clear sky';
    case 1:
      return 'Mainly clear';
    case 2:
      return 'Partly cloudy';
    case 3:
      return 'Overcast';
    case 45:
    case 48:
      return 'Foggy';
    case 51:
    case 53:
    case 55:
    case 56:
    case 57:
      return 'Drizzle';
    case 61:
    case 63:
    case 65:
    case 66:
    case 67:
      return 'Rain';
    case 71:
    case 73:
    case 75:
    case 77:
      return 'Snow';
    case 80:
    case 81:
    case 82:
      return 'Rain showers';
    case 85:
    case 86:
      return 'Snow showers';
    case 95:
    case 96:
    case 99:
      return 'Thunderstorm';
    default:
      return 'Clear';
  }
}

/**
 * Fetches weather info from Open-Meteo for a given city name.
 * 1. Geocodes city -> (lat, lon)
 * 2. Fetches current weather using lat & lon
 * 3. Transforms and returns formatted weather object
 * 
 * If city is invalid or not found, throws CityNotFoundError.
 * If external weather service is down or times out, returns null so task creation does not fail.
 */
export async function getWeatherForCity(city: string): Promise<WeatherData | null> {
  const trimmedCity = city.trim();
  if (!trimmedCity) {
    throw new CityNotFoundError(city);
  }

  // 1. Geocoding
  let lat: number;
  let lon: number;
  let resolvedCityName = trimmedCity;

  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmedCity)}&count=1&language=en&format=json`;
    const geoRes = await axios.get(geoUrl, { timeout: 5000 });

    if (!geoRes.data || !geoRes.data.results || geoRes.data.results.length === 0) {
      throw new CityNotFoundError(trimmedCity);
    }

    const firstResult = geoRes.data.results[0];
    lat = firstResult.latitude;
    lon = firstResult.longitude;
    resolvedCityName = firstResult.name || trimmedCity;
  } catch (err: any) {
    if (err instanceof CityNotFoundError) {
      throw err;
    }
    // Network or API failure during geocoding: check if 404 or bad response
    if (err.response && err.response.status === 404) {
      throw new CityNotFoundError(trimmedCity);
    }
    // If external service is completely down/timed out, log warning and return null
    console.warn(`[WeatherService] Geocoding API failed or timed out for city "${trimmedCity}":`, err.message);
    return null;
  }

  // 2. Fetch current weather forecast
  try {
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
    const weatherRes = await axios.get(weatherUrl, { timeout: 5000 });

    const currentWeather = weatherRes.data?.current_weather;
    if (!currentWeather) {
      return null;
    }

    const condition = mapWeatherCodeToCondition(currentWeather.weathercode);
    const fetchedAt = currentWeather.time ? new Date(currentWeather.time).toISOString() : new Date().toISOString();

    return {
      city: resolvedCityName,
      temperatureCelsius: currentWeather.temperature,
      condition,
      windSpeedKmh: currentWeather.windspeed,
      fetchedAt
    };
  } catch (err: any) {
    console.warn(`[WeatherService] External Weather API failed or timed out for city "${trimmedCity}":`, err.message);
    // As per requirement: API cuaca eksternal down/timeout -> return null, task creation still succeeds!
    return null;
  }
}
