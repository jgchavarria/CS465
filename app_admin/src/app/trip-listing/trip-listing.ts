import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Trip } from '../models/trip';
import { AuthenticationService } from '../services/authentication.service';
import { errorMessage } from '../services/error-message';
import { TripDataService } from '../services/trip-data.service';
import { TripCard } from '../trip-card/trip-card';

@Component({
  selector: 'app-trip-listing',
  imports: [RouterLink, TripCard],
  templateUrl: './trip-listing.html',
})
export class TripListing implements OnInit {
  protected readonly auth = inject(AuthenticationService);
  private readonly tripData = inject(TripDataService);

  protected readonly trips = signal<Trip[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');

  ngOnInit(): void {
    this.loadTrips();
  }

  protected loadTrips(): void {
    this.loading.set(true);
    this.error.set('');
    this.tripData.getTrips().subscribe({
      next: (trips) => {
        this.trips.set(trips);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(errorMessage(err));
        this.loading.set(false);
      },
    });
  }

  protected onDelete(trip: Trip): void {
    if (!window.confirm(`Delete "${trip.name}" (${trip.code})? This cannot be undone.`)) {
      return;
    }
    this.error.set('');
    this.tripData.deleteTrip(trip.code).subscribe({
      next: () => this.loadTrips(),
      error: (err: HttpErrorResponse) => this.error.set(errorMessage(err)),
    });
  }
}
