import { Request, Response, NextFunction } from 'express';

export interface AppError extends Error {
  statusCode?: number;
  details?: any;
}

export function errorHandler(err: AppError, req: Request, res: Response, next: NextFunction) {
  // Log detailed error for debugging
  console.error('Error occurred:', {
    message: err.message,
    stack: err.stack,
    statusCode: err.statusCode,
    path: req.path,
    method: req.method,
    body: req.body,
    timestamp: new Date().toISOString()
  });

  // Determine status code
  const statusCode = err.statusCode || 500;

  // Prepare error response
  const errorResponse: any = {
    error: err.message || 'Internal server error'
  };

  // Add details for validation errors
  if (err.details) {
    errorResponse.details = err.details;
  }

  // Don't expose internal error details in production
  if (statusCode === 500) {
    errorResponse.error = 'An unexpected error occurred';
  }

  res.status(statusCode).json(errorResponse);
}

export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({ 
    error: 'Resource not found',
    path: req.path 
  });
}
