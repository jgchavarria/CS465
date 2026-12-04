import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, input, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';

import { Trip } from '../models/trip';
import { errorMessage } from '../services/error-message';
import { TripDataService } from '../services/trip-data.service';
import { TripForm } from '../trip-form/trip-form';

@Component({
  selector: 'app-edit-trip',
  imports: [TripForm],
  templateUrl: './edit-trip.html',
})
export class EditTrip implements OnInit {
  private readonly tripData = inject(TripDataService);
  private readonly router = inject(Router);

  /** Bound from the :tripCode route parameter */
  readonly tripCode = input.required<string>();

  protected readonly trip = signal<Trip | undefined>(undefined);
  protected readonly saving = signal(false);
  protected readonly error = signal('');

  ngOnInit(): void {
    this.tripData.getTrip(this.tripCode()).subscribe({
      next: (trip) => this.trip.set(trip),
      error: (err: HttpErrorResponse) => this.error.set(errorMessage(err)),
    });
  }

  protected onSave(trip: Trip): void {
    this.saving.set(true);
    this.error.set('');
    this.tripData.updateTrip(this.tripCode(), trip).subscribe({
      next: () => this.router.navigate(['/']),
      error: (err: HttpErrorResponse) => {
        this.error.set(errorMessage(err));
        this.saving.set(false);
      },
    });
  }
}
