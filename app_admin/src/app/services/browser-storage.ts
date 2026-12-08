import { InjectionToken } from '@angular/core';

/** localStorage behind an injection token, so it can be swapped out in tests */
export const BROWSER_STORAGE = new InjectionToken<Storage>('Browser Storage', {
  providedIn: 'root',
  factory: () => localStorage,
});
