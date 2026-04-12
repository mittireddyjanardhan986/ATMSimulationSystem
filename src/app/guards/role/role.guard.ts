import { CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const requiredRole = route.data?.['role'];
  const requiredRoles = route.data?.['roles'];
  
  if (!authService.isAuthenticated()) {
    router.navigate(['/']);
    return false;
  }

  if (requiredRoles) {
    const hasAnyRole = requiredRoles.some((role: string) => authService.hasRole(role));
    if (!hasAnyRole) {
      router.navigate(['/']);
      return false;
    }
  } else if (requiredRole && !authService.hasRole(requiredRole)) {
    router.navigate(['/']);
    return false;
  }

  return true;
};