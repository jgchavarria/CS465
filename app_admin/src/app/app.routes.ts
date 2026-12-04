import { Routes } from '@angular/router';

import { AddTrip } from './add-trip/add-trip';
import { EditTrip } from './edit-trip/edit-trip';
import { TripListing } from './trip-listing/trip-listing';

export const routes: Routes = [
  { path: '', component: TripListing, title: 'Trips - Travlr Admin' },
  { path: 'add-trip', component: AddTrip, title: 'Add Trip - Travlr Admin' },
  { path: 'edit-trip/:tripCode', component: EditTrip, title: 'Edit Trip - Travlr Admin' },
  { path: '**', redirectTo: '' },
];
