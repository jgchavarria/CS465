// Logs in and out, and keeps the JWT the API issued.
import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { map, Observable } from 'rxjs';

import { API_URL } from '../config';
import { AuthResponse } from '../models/auth-response';
import { User } from '../models/user';
import { BROWSER_STORAGE } from './browser-storage';

const TOKEN_KEY = 'travlr-token';

interface TokenPayload extends User {
  exp: number; // seconds since 1970
}

@Injectable({ providedIn: 'root' })
export class AuthenticationService {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(BROWSER_STORAGE);
  private readonly token = signal(this.storage.getItem(TOKEN_KEY) ?? '');

  /** POST /api/login, then remember the token */
  login(email: string, password: string): Observable<void> {
    return this.http
      .post<AuthResponse>(`${API_URL}/login`, { email, password })
      .pipe(map((response) => this.saveToken(response.token)));
  }

  logout(): void {
    this.storage.removeItem(TOKEN_KEY);
    this.token.set('');
  }

  getToken(): string {
    return this.token();
  }

  /** True while there is an unexpired token. The API still verifies it on every change. */
  isLoggedIn(): boolean {
    const payload = this.payload();
    return !!payload && payload.exp > Date.now() / 1000;
  }

  currentUser(): User | null {
    const payload = this.payload();
    return payload && this.isLoggedIn() ? { email: payload.email, name: payload.name } : null;
  }

  private saveToken(token: string): void {
    this.storage.setItem(TOKEN_KEY, token);
    this.token.set(token);
  }

  /** Reads the middle part of the JWT (base64url-encoded JSON) */
  private payload(): TokenPayload | null {
    try {
      const base64 = this.token().split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
      return JSON.parse(new TextDecoder().decode(bytes));
    } catch {
      return null;
    }
  }
}
