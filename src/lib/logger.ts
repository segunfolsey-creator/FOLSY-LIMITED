import pino from 'pino';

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

export function sanitizeError(error: unknown): string {
  if (error instanceof Error) {
    return isDev ? error.message : 'An error occurred';
  }
  return 'An error occurred';
}
