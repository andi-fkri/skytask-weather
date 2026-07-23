export interface WeatherMeta {
  code: number;
  description: string;
  icon: string;
  bgClass: string;
}

/**
 * Translates WMO (World Meteorological Organization) weather codes to Indonesian.
 */
export function decodeWmoCode(code: number): WeatherMeta {
  switch (code) {
    case 0:
      return { code, description: 'Cerah', icon: '☀️', bgClass: 'weather-sunny' };
    case 1:
      return { code, description: 'Sebagian Cerah', icon: '🌤️', bgClass: 'weather-mostly-clear' };
    case 2:
      return { code, description: 'Cerah Berawan', icon: '⛅', bgClass: 'weather-partly-cloudy' };
    case 3:
      return { code, description: 'Berawan', icon: '☁️', bgClass: 'weather-cloudy' };
    case 45:
    case 48:
      return { code, description: 'Berkabut', icon: '🌫️', bgClass: 'weather-foggy' };
    case 51:
    case 53:
    case 55:
      return { code, description: 'Gerimis', icon: '🌦️', bgClass: 'weather-drizzle' };
    case 56:
    case 57:
      return { code, description: 'Gerimis Dingin/Salju', icon: '🌧️❄️', bgClass: 'weather-freezing-drizzle' };
    case 61:
      return { code, description: 'Hujan Ringan', icon: '🌧️', bgClass: 'weather-light-rain' };
    case 63:
      return { code, description: 'Hujan Sedang', icon: '🌧️', bgClass: 'weather-rainy' };
    case 65:
      return { code, description: 'Hujan Lebat', icon: '🌧️🌧️', bgClass: 'weather-heavy-rain' };
    case 66:
    case 67:
      return { code, description: 'Hujan Es/Dingin', icon: '🌧️🧊', bgClass: 'weather-freezing-rain' };
    case 71:
    case 73:
    case 75:
    case 77:
      return { code, description: 'Hujan Salju', icon: '❄️', bgClass: 'weather-snowy' };
    case 80:
    case 81:
    case 82:
      return { code, description: 'Hujan Lokal / Deras', icon: '🌧️⚡', bgClass: 'weather-shower-rain' };
    case 85:
    case 86:
      return { code, description: 'Badai Salju', icon: '🌨️', bgClass: 'weather-snow-shower' };
    case 95:
      return { code, description: 'Badai Petir', icon: '⛈️', bgClass: 'weather-thunderstorm' };
    case 96:
    case 99:
      return { code, description: 'Badai Petir & Hujan Es', icon: '⛈️🧊', bgClass: 'weather-thunderstorm-hail' };
    default:
      return { code, description: 'Berawan', icon: '🌤️', bgClass: 'weather-cloudy' };
  }
}
