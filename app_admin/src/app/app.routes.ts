import { Routes } from '@angular/router';

import { AddTrip } from './add-trip/add-trip';
import { EditTrip } from './edit-trip/edit-trip';
import { authGuard } from './guards/auth.guard';
import { Login } from './login/login';
import { TripListing } from './trip-listing/trip-listing';

export const routes: Routes = [
  { path: '', component: TripListing, title: 'Trips - Travlr Admin' },
  { path: 'add-trip', component: AddTrip, canActivate: [authGuard], title: 'Add Trip - Travlr Admin' },
  { path: 'edit-trip/:tripCode', component: EditTrip, canActivate: [authGuard], title: 'Edit Trip - Travlr Admin' },
  { path: 'login', component: Login, title: 'Log In - Travlr Admin' },
  { path: '**', redirectTo: '' },
];
