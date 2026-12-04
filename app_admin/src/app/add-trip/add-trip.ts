import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { Trip } from '../models/trip';
import { errorMessage } from '../services/error-message';
import { TripDataService } from '../services/trip-data.service';
import { TripForm } from '../trip-form/trip-form';

@Component({
  selector: 'app-add-trip',
  imports: [TripForm],
  templateUrl: './add-trip.html',
})
export class AddTrip {
  private readonly tripData = inject(TripDataService);
  private readonly router = inject(Router);

  protected readonly saving = signal(false);
  protected readonly error = signal('');

  protected onSave(trip: Trip): void {
    this.saving.set(true);
    this.error.set('');
    this.tripData.addTrip(trip).subscribe({
      next: () => this.router.navigate(['/']),
      error: (err: HttpErrorResponse) => {
        this.error.set(errorMessage(err));
        this.saving.set(false);
      },
    });
  }
}
