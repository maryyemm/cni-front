import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { User, AuthResponse } from '../models/index';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = 'http://localhost:5000/api';
  private assetsBaseUrl = 'http://localhost:5000';
  private currentUserSubject = new BehaviorSubject<User | null>(
    this.getUserFromStorage(),
  );
  public currentUser$ = this.currentUserSubject.asObservable();

  private currentRoleSubject = new BehaviorSubject<'admin' | 'user' | 'formateur' | null>(
    this.getRoleFromStorage(),
  );
  public currentRole$ = this.currentRoleSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Login user/admin with credentials
   */
  login(username: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/auth/login`, {
        username,
        password,
      })
      .pipe(
        map((response) => {
          if (response.success && response.token && response.user) {
            const normalizedRole = this.normalizeRole(response.user.role);
            const normalizedUser: User = {
              ...response.user,
              role: normalizedRole,
              image: this.normalizeImageUrl(response.user.image),
            };

            // Store token and user data
            localStorage.setItem('token', response.token);
            localStorage.setItem('user', JSON.stringify(normalizedUser));
            localStorage.setItem('role', normalizedRole);

            // Update subjects
            this.currentUserSubject.next(normalizedUser);
            this.currentRoleSubject.next(normalizedRole);

            // Keep returned payload consistent with normalized role
            response.user = normalizedUser;
          }
          return response;
        }),
      );
  }

  /**
   * Logout current user
   */
  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    this.currentUserSubject.next(null);
    this.currentRoleSubject.next(null);
  }

  /**
   * Get current user
   */
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  /**
   * Get current role
   */
  getCurrentRole(): 'admin' | 'user' | 'formateur' | null {
    return this.currentRoleSubject.value;
  }

  /**
   * Set auth state after login/signup
   */
  setAuthState(user: User, token: string): void {
    const normalizedRole = this.normalizeRole(user.role);
    const normalizedUser: User = {
      ...user,
      role: normalizedRole,
      image: this.normalizeImageUrl(user.image),
    };
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(normalizedUser));
    localStorage.setItem('role', normalizedRole);
    this.currentUserSubject.next(normalizedUser);
    this.currentRoleSubject.next(normalizedRole);
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }

  /**
   * Check if user is admin
   */
  isAdmin(): boolean {
    return this.currentRoleSubject.value === 'admin';
  }

  /**
   * Check if user is regular user
   */
  isUser(): boolean {
    return this.currentRoleSubject.value === 'user';
  }

  /**
   * Get auth token
   */
  getToken(): string | null {
    return localStorage.getItem('token');
  }

  /**
   * Get user from localStorage
   */
  private getUserFromStorage(): User | null {
    const raw = localStorage.getItem('user');
    if (!raw) return null;

    try {
      const parsed = JSON.parse(raw) as User;
      return {
        ...parsed,
        role: this.normalizeRole(parsed.role),
        image: this.normalizeImageUrl(parsed.image),
      };
    } catch {
      // Keep token for recovery, but clear invalid serialized user payload.
      localStorage.removeItem('user');
      return null;
    }
  }

  /**
   * Get role from localStorage with fallbacks for refresh/legacy sessions
   */
  private getRoleFromStorage(): 'admin' | 'user' | 'formateur' | null {
    const storedRole = localStorage.getItem('role');
    if (storedRole) {
      return this.normalizeRole(storedRole);
    }

    // Fallback 1: role from serialized user
    const userFromStorage = this.getUserFromStorage();
    if (userFromStorage?.role) {
      const role = this.normalizeRole(userFromStorage.role);
      localStorage.setItem('role', role);
      return role;
    }

    // Fallback 2: role from JWT payload
    const token = localStorage.getItem('token');
    const payloadRole = this.getRoleFromToken(token);
    if (payloadRole) {
      localStorage.setItem('role', payloadRole);
      return payloadRole;
    }

    return null;
  }

  private normalizeRole(role?: string | null): 'admin' | 'user' | 'formateur' {
    const value = String(role || '').trim().toLowerCase();

    if (value === 'admin' || value === 'formateur' || value === 'user') {
      return value;
    }
    if (value === 'etudiant') {
      return 'user';
    }
    return 'user';
  }

  private getRoleFromToken(token: string | null): 'admin' | 'user' | 'formateur' | null {
    if (!token) return null;

    try {
      const payload = token.split('.')[1];
      if (!payload) return null;
      const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
      const parsed = JSON.parse(json) as { role?: string };
      return parsed.role ? this.normalizeRole(parsed.role) : null;
    } catch {
      return null;
    }
  }

  private normalizeImageUrl(image?: string | null): string | undefined {
    if (!image) return undefined;
    const value = String(image).trim();
    if (!value) return undefined;
    if (/^https?:\/\//i.test(value)) return value;
    if (value.startsWith('/')) return `${this.assetsBaseUrl}${value}`;
    return `${this.assetsBaseUrl}/${value}`;
  }

  /**
   * Verify if token is still valid (optional)
   */
  verifyToken(): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/verify-token`, {
      token: this.getToken(),
    });
  }
  forgotPassword(emailOrPhone: string): Observable<any> {
  return this.http.post(`${this.apiUrl}/auth/forgot-password`, {
    email_or_phone: emailOrPhone
  });
}

}
