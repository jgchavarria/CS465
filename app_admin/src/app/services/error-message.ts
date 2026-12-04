import { HttpErrorResponse } from '@angular/common/http';

/** Readable text for a failed API call */
export function errorMessage(err: HttpErrorResponse): string {
  if (err.status === 0) {
    return 'Cannot reach the API. Is the Express server running on port 3000?';
  }
  return err.error?.message ?? `Request failed (${err.status})`;
}
