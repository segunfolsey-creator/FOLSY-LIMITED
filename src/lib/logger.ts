import pino from 'pino';
import { randomBytes } from 'crypto';

const isDev = process.env.NODE_ENV === 'development';

export const logger = pino({
  level: isDev ? 'debug' : 'info',
  ...(isDev && {
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
      },
    },
  }),
  redact: {
    paths: [
      'password',
      'token',
      'accessToken',
      'refreshToken',
      'secret',
      'authorization',
      'cookie',
      'email',
      'phone',
      'address',
    ],
    remove: true,
  },
});

/**
 * Enhanced error sanitization with error codes for correlation.
 * Logs full error details server-side while returning safe messages to clients.
 * 
 * @param error - The error to sanitize
 * @param context - Optional context about where the error occurred
 * @returns Object with safe message and correlation code
 */
export function sanitizeError(error: unknown, context?: string): {
  message: string;
  code: string;
} {
  // Generate unique error ID for correlation
  const errorId = randomBytes(4).toString('hex');
  
  if (error instanceof Error) {
    // Log full error server-side with correlation ID
    logger.error({ 
      errorId, 
      context, 
      error: error.message, 
      stack: isDev ? error.stack : undefined,
      name: error.name 
    }, 'Error occurred');
    
    // Return safe error to client
    return {
      message: isDev ? error.message : 'An error occurred. Please try again.',
      code: errorId,
    };
  }
  
  logger.error({ errorId, context, error: String(error) }, 'Unknown error type');
  
  return {
    message: 'An unexpected error occurred.',
    code: errorId,
  };
}

/**
 * Legacy sanitizeError for backward compatibility.
 * Returns just the message string.
 */
export function sanitizeErrorMessage(error: unknown): string {
  return sanitizeError(error).message;
}
