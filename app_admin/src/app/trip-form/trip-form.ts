import { Component, effect, inject, input, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Trip } from '../models/trip';

/** The trip form shared by the Add and Edit screens. */
@Component({
  selector: 'app-trip-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './trip-form.html',
})
export class TripForm {
  private readonly fb = inject(FormBuilder);

  /** Existing trip to edit; leave unset when adding */
  readonly trip = input<Trip>();
  readonly submitLabel = input('Save');
  readonly saving = input(false);
  readonly save = output<Trip>();

  protected submitted = false;

  protected readonly form = this.fb.nonNullable.group({
    code: ['', [Validators.required, Validators.pattern(/^\s*[A-Za-z]{4}\d{6}\s*$/)]],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    length: ['', Validators.required],
    start: ['', Validators.required],
    resort: ['', Validators.required],
    perPerson: [null as unknown as number, [Validators.required, Validators.min(0)]],
    image: ['', Validators.required],
    description: ['', [Validators.required, Validators.pattern(/[\s\S]*\S[\s\S]*/)]],
  });

  constructor() {
    // fill the form once the trip to edit arrives from the API
    effect(() => {
      const trip = this.trip();
      if (!trip) return;
      this.form.patchValue({
        ...trip,
        start: trip.start.slice(0, 10), // <input type="date"> wants yyyy-MM-dd
        perPerson: Number(trip.perPerson),
        description: trip.description.join('\n\n'),
      });
      this.form.controls.code.disable(); // the code identifies the trip, so it stays fixed
    });
  }

  protected invalid(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || this.submitted);
  }

  protected onSubmit(): void {
    this.submitted = true;
    if (this.form.invalid) return;

    const value = this.form.getRawValue(); // includes the disabled code field
    this.save.emit({
      ...value,
      code: value.code.trim().toUpperCase(),
      // one paragraph per block of text separated by a blank line
      description: value.description
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean),
    });
  }
}
