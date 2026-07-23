/**
 * Custom Error Class Hierarchy for Centralized Error Handling
 */

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;
  public readonly errors?: any[];

  constructor(message: string, statusCode: number = 500, errors?: any[], isOperational: boolean = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.errors = errors;
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}

export class BadRequestError extends AppError {
  constructor(message: string = 'Permintaan tidak valid.', errors?: any[]) {
    super(message, 400, errors);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Akses ditolak. Silakan login terlebih dahulu.') {
    super(message, 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Anda tidak memiliki hak akses untuk tindakan ini.') {
    super(message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Sumber daya tidak ditemukan.') {
    super(message, 404);
  }
}

export class InternalServerError extends AppError {
  constructor(message: string = 'Terjadi kesalahan internal server.') {
    super(message, 500);
  }
}
