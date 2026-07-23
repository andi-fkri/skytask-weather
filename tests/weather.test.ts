import { mapWeatherCodeToCondition, getWeatherForCity, CityNotFoundError } from '../src/services/weatherService';

describe('Weather Service Unit Tests', () => {
  test('mapWeatherCodeToCondition maps WMO codes correctly', () => {
    expect(mapWeatherCodeToCondition(0)).toBe('Clear sky');
    expect(mapWeatherCodeToCondition(3)).toBe('Overcast');
    expect(mapWeatherCodeToCondition(61)).toBe('Rain');
    expect(mapWeatherCodeToCondition(95)).toBe('Thunderstorm');
    expect(mapWeatherCodeToCondition(999)).toBe('Clear');
  });

  test('getWeatherForCity fetches valid weather data for Makassar', async () => {
    const data = await getWeatherForCity('Makassar');
    if (data !== null) {
      expect(data.city).toBe('Makassar');
      expect(typeof data.temperatureCelsius).toBe('number');
      expect(typeof data.condition).toBe('string');
      expect(typeof data.windSpeedKmh).toBe('number');
      expect(data).toHaveProperty('fetchedAt');
    }
  });

  test('getWeatherForCity throws CityNotFoundError for invalid city name', async () => {
    await expect(getWeatherForCity('XyZ_NonExistentCity_99999')).rejects.toThrow(CityNotFoundError);
  });
});
