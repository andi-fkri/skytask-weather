import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';
import prisma from '../config/prisma';
import { getWeatherForCity, CityNotFoundError } from '../services/weatherService';

/**
 * Format task record for output by parsing weatherInfo JSON if present.
 */
function formatTask(task: any) {
  let parsedWeather = null;
  if (task.weatherInfo) {
    try {
      parsedWeather = typeof task.weatherInfo === 'string' ? JSON.parse(task.weatherInfo) : task.weatherInfo;
    } catch {
      parsedWeather = task.weatherInfo;
    }
  }

  return {
    id: task.id,
    userId: task.userId,
    title: task.title,
    city: task.city,
    weatherInfo: parsedWeather,
    isDone: task.isDone,
    createdAt: task.createdAt
  };
}

export async function getTasks(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.userId;

    const tasks = await prisma.task.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });

    return res.status(200).json({
      success: true,
      data: tasks.map(formatTask)
    });
  } catch (error) {
    next(error);
  }
}

export async function createTask(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.userId;
    const { title, city } = req.body;

    let weatherData = null;
    try {
      weatherData = await getWeatherForCity(city);
    } catch (err) {
      if (err instanceof CityNotFoundError) {
        return res.status(400).json({
          success: false,
          message: 'City not found'
        });
      }
      // If any unexpected error during weather fetch, fallback to null weatherInfo per spec
      console.warn('[TaskController] Unexpected weather error, proceeding with null weatherInfo:', err);
    }

    const weatherInfoString = weatherData ? JSON.stringify(weatherData) : null;

    const newTask = await prisma.task.create({
      data: {
        userId,
        title: title.trim(),
        city: city.trim(),
        weatherInfo: weatherInfoString,
        isDone: false
      }
    });

    return res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: formatTask(newTask)
    });
  } catch (error) {
    next(error);
  }
}

export async function updateTask(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.userId;
    const taskId = req.params.id;
    const { title, city, isDone } = req.body;

    const existingTask = await prisma.task.findUnique({
      where: { id: taskId }
    });

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    if (existingTask.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not own this task'
      });
    }

    const updateData: any = {};

    if (typeof isDone === 'boolean') {
      updateData.isDone = isDone;
    }

    if (title && typeof title === 'string' && title.trim()) {
      updateData.title = title.trim();
    }

    if (city && typeof city === 'string' && city.trim() && city.trim() !== existingTask.city) {
      updateData.city = city.trim();
      try {
        const weatherData = await getWeatherForCity(city);
        updateData.weatherInfo = weatherData ? JSON.stringify(weatherData) : null;
      } catch (err) {
        if (err instanceof CityNotFoundError) {
          return res.status(400).json({
            success: false,
            message: 'City not found'
          });
        }
      }
    }

    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: updateData
    });

    return res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: formatTask(updatedTask)
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteTask(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.userId;
    const taskId = req.params.id;

    const existingTask = await prisma.task.findUnique({
      where: { id: taskId }
    });

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    if (existingTask.userId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You do not own this task'
      });
    }

    await prisma.task.delete({
      where: { id: taskId }
    });

    return res.status(200).json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    next(error);
  }
}
