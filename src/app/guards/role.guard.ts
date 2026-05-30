import { Injectable } from '@angular/core';
import {
  Router,
  CanActivate,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
} from '@angular/router';
import { AuthService } from '../services/auth';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot,
  ): boolean {
    const requiredRole = route.data['role'];
    const currentRole = this.authService.getCurrentRole();

    if (!currentRole) {
      this.router.navigate(['/login']);
      return false;
    }

    if (typeof requiredRole === 'string') {
      if (currentRole === requiredRole) {
        return true;
      }
    } else if (Array.isArray(requiredRole)) {
      if (requiredRole.includes(currentRole)) {
        return true;
      }
    }

    this.router.navigate(['/login']);
    return false;
  }
}
