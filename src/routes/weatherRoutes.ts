import { Router, Request, Response, NextFunction } from 'express';
import { getWeatherForCity, CityNotFoundError } from '../services/weatherService';

const router = Router();

router.get('/preview', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const city = req.query.city as string;
    if (!city) {
      return res.status(400).json({ success: false, message: 'City parameter is required' });
    }

    const weather = await getWeatherForCity(city);
    if (!weather) {
      return res.status(400).json({ success: false, message: 'City not found or weather service unavailable' });
    }

    return res.status(200).json({ success: true, data: weather });
  } catch (error) {
    if (error instanceof CityNotFoundError) {
      return res.status(400).json({ success: false, message: 'City not found' });
    }
    next(error);
  }
});

export default router;
