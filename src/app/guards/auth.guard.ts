import { Injectable } from '@angular/core';
import {
  Router,
  CanActivate,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
} from '@angular/router';
import { AuthService } from '../services/auth';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot,
  ): boolean {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return false;
    }

    // Check for role-based access
    const requiredRole = route.data['role'];
    if (requiredRole && !this.hasRole(requiredRole)) {
      this.router.navigate(['/login']);
      return false;
    }

    return true;
  }

  private hasRole(role: string | string[]): boolean {
    const currentRole = this.authService.getCurrentRole();
    if (typeof role === 'string') {
      return currentRole === role;
    }
    return role.includes(currentRole || '');
  }
}
