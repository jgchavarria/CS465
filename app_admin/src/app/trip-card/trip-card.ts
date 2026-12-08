import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SERVER_URL } from '../config';
import { Trip } from '../models/trip';
import { AuthenticationService } from '../services/authentication.service';

/** Displays one trip; the parent list decides what editing and deleting do. */
@Component({
  selector: 'app-trip-card',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './trip-card.html',
  styleUrl: './trip-card.css',
})
export class TripCard {
  protected readonly auth = inject(AuthenticationService);
  readonly trip = input.required<Trip>();
  readonly deleteTrip = output<Trip>();
  protected readonly imageBase = `${SERVER_URL}/images`;
}
