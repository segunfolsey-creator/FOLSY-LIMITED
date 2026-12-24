const isDev = process.env.NODE_ENV === 'development';

/**
 * Simple edge-compatible logger for use in middleware and edge runtime.
 * For Node.js runtime (API routes), consider using pino or winston.
 */
export const logger = {
  info: (data: any, msg?: string) => {
    console.log(msg || 'INFO', data);
  },
  warn: (data: any, msg?: string) => {
    console.warn(msg || 'WARN', data);
  },
  error: (data: any, msg?: string) => {
    console.error(msg || 'ERROR', data);
  },
  debug: (data: any, msg?: string) => {
    if (isDev) console.debug(msg || 'DEBUG', data);
  },
};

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
  // Generate unique error ID for correlation (edge-compatible)
  const errorId = Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
  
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
