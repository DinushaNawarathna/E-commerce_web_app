import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({ providedIn: 'root' })
export class GuestGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(): boolean | UrlTree {
    // Already logged in nattam login page pennawanna epa
    if (!this.authService.isLoggedIn) {
      return true;
    }
    return this.router.createUrlTree(['/']);
  }
}