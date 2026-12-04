// All communication with the Express REST API goes through this service.
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, Observable, of, throwError } from 'rxjs';

import { API_URL } from '../config';
import { Trip } from '../models/trip';

@Injectable({ providedIn: 'root' })
export class TripDataService {
  private readonly http = inject(HttpClient);
  private readonly tripsUrl = `${API_URL}/trips`;

  /** GET /api/trips */
  getTrips(): Observable<Trip[]> {
    return this.http.get<Trip[]>(this.tripsUrl).pipe(
      // the API answers 404 when the collection is empty
      catchError((err: HttpErrorResponse) =>
        err.status === 404 ? of([]) : throwError(() => err),
      ),
    );
  }

  /** GET /api/trips/:tripCode (the API replies with a one-item array) */
  getTrip(code: string): Observable<Trip> {
    return this.http.get<Trip[]>(this.tripUrl(code)).pipe(map((trips) => trips[0]));
  }

  /** POST /api/trips */
  addTrip(trip: Trip): Observable<Trip> {
    return this.http.post<Trip>(this.tripsUrl, trip);
  }

  /** PUT /api/trips/:tripCode */
  updateTrip(code: string, trip: Trip): Observable<Trip> {
    return this.http.put<Trip>(this.tripUrl(code), trip);
  }

  /** DELETE /api/trips/:tripCode */
  deleteTrip(code: string): Observable<void> {
    return this.http.delete<void>(this.tripUrl(code));
  }

  private tripUrl(code: string): string {
    return `${this.tripsUrl}/${encodeURIComponent(code)}`;
  }
}
