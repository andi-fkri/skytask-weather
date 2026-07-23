import { Request, Response } from 'express';

// WMO Weather Code Translator to Indonesian description & icon
export function decodeWmoWeatherCode(code: number): { description: string; icon: string; bgClass: string } {
  switch (code) {
    case 0:
      return { description: 'Cerah', icon: '☀️', bgClass: 'weather-sunny' };
    case 1:
    case 2:
      return { description: 'Cerah Berawan', icon: 'PartlyCloudy', bgClass: 'weather-partly-cloudy' };
    case 3:
      return { description: 'Berawan', icon: '☁️', bgClass: 'weather-cloudy' };
    case 45:
    case 48:
      return { description: 'Berkabut', icon: '🌫️', bgClass: 'weather-foggy' };
    case 51:
    case 53:
    case 55:
      return { description: 'Gerimis', icon: '🌦️', bgClass: 'weather-drizzle' };
    case 61:
    case 63:
    case 65:
      return { description: 'Hujan', icon: '🌧️', bgClass: 'weather-rainy' };
    case 71:
    case 73:
    case 75:
    case 77:
      return { description: 'Hujan Salju', icon: '❄️', bgClass: 'weather-snowy' };
    case 80:
    case 81:
    case 82:
      return { description: 'Hujan Deras', icon: '🌧️⚡', bgClass: 'weather-heavy-rain' };
    case 95:
    case 96:
    case 99:
      return { description: 'Badai Petir', icon: '⛈️', bgClass: 'weather-thunderstorm' };
    default:
      return { description: 'Berawan', icon: '🌤️', bgClass: 'weather-cloudy' };
  }
}

// Search Location / City using Open-Meteo Geocoding API
export async function searchLocation(req: Request, res: Response) {
  try {
    const { q } = req.query;
    if (!q || typeof q !== 'string' || q.trim().length === 0) {
      return res.json({ results: [] });
    }

    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q.trim())}&count=8&language=id&format=json`;
    const response = await fetch(geoUrl);
    
    if (!response.ok) {
      throw new Error(`Open-Meteo Geocoding HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    const results = (data.results || []).map((item: any) => ({
      id: item.id,
      name: item.name,
      country: item.country || '',
      admin1: item.admin1 || '', // State/Province
      latitude: item.latitude,
      longitude: item.longitude,
      displayName: `${item.name}${item.admin1 ? ', ' + item.admin1 : ''}${item.country ? ', ' + item.country : ''}`
    }));

    res.json({ results });
  } catch (error: any) {
    console.error('Geocoding search error:', error);
    res.status(500).json({ message: 'Gagal mengambil data lokasi dari Open-Meteo Geocoding.', error: error.message });
  }
}

// Get Weather Forecast by Latitude & Longitude using Open-Meteo Weather API
export async function getWeatherForecast(req: Request, res: Response) {
  try {
    const { lat, lon } = req.query;

    if (!lat || !lon) {
      return res.status(400).json({ message: 'Parameter latitude (lat) dan longitude (lon) diperlukan.' });
    }

    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;
    const response = await fetch(weatherUrl);

    if (!response.ok) {
      throw new Error(`Open-Meteo Weather HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    const current = data.current || {};
    const weatherCode = current.weather_code ?? 0;
    const weatherMeta = decodeWmoWeatherCode(weatherCode);

    res.json({
      latitude: data.latitude,
      longitude: data.longitude,
      timezone: data.timezone,
      current: {
        temperature: current.temperature_2m,
        humidity: current.relative_humidity_2m,
        windSpeed: current.wind_speed_10m,
        weatherCode: weatherCode,
        condition: weatherMeta.description,
        icon: weatherMeta.icon,
        bgClass: weatherMeta.bgClass,
      },
      daily: data.daily ? {
        time: data.daily.time,
        tempMax: data.daily.temperature_2m_max,
        tempMin: data.daily.temperature_2m_min,
        weatherCode: data.daily.weather_code
      } : null
    });
  } catch (error: any) {
    console.error('Weather forecast error:', error);
    res.status(500).json({ message: 'Gagal mengambil data cuaca dari Open-Meteo API.', error: error.message });
  }
}
