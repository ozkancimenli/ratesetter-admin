// Sentry wrapper - no-op if DSN not provided
const SENTRY_DSN = process.env.NEXT_PUBLIC_SENTRY_DSN;

export const sentry = {
  init: () => {
    if (!SENTRY_DSN) {
      console.log('[Sentry] DSN not provided, running in no-op mode');
      return;
    }
    // Initialize Sentry here if DSN is provided
    // import * as Sentry from '@sentry/nextjs';
    // Sentry.init({ dsn: SENTRY_DSN });
  },
  captureException: (error: Error) => {
    if (!SENTRY_DSN) return;
    // Sentry.captureException(error);
    console.error('[Sentry]', error);
  },
  captureMessage: (message: string) => {
    if (!SENTRY_DSN) return;
    // Sentry.captureMessage(message);
    console.log('[Sentry]', message);
  },
};

