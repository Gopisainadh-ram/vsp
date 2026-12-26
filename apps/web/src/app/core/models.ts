import { HttpErrorResponse } from '@angular/common/http';

export * from '@vsp/shared';
export const errMsg = (e: unknown, fallback = 'Something went wrong. Please try again.'): string => {
  if (!(e instanceof HttpErrorResponse)) return fallback;
  if (e.status === 0) return 'Cannot reach the API. Check the backend service and its CORS configuration.';
  if (e.status >= 500) return 'The API could not complete the request. Check the Render service logs and Neon database configuration.';
  return typeof e.error?.message === 'string' ? e.error.message : fallback;
};
