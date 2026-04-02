import { Component } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-customer-layout',
  template: `
    <mat-toolbar color="primary" class="navbar">
      <a routerLink="/" class="brand">
        <mat-icon>shopping_bag</mat-icon>
        <span>ShopEase</span>
      </a>

      <span class="spacer"></span>

      <!-- Search bar -->
      <div class="search-bar">
        <mat-icon>search</mat-icon>
        <input placeholder="Search products..." (keyup.enter)="onSearch($event)">
      </div>

      <span class="spacer"></span>

      <!-- Nav links -->
      <a mat-button routerLink="/products">Products</a>

      <!-- Cart icon (logged in customer walata) -->
      <a mat-icon-button routerLink="/cart" *ngIf="authService.isLoggedIn && !authService.isAdmin">
        <mat-icon [matBadge]="cartCount" matBadgeColor="accent">shopping_cart</mat-icon>
      </a>

      <!-- User menu -->
      <ng-container *ngIf="authService.isLoggedIn; else guestMenu">
        <button mat-button [matMenuTriggerFor]="userMenu">
          <mat-icon>account_circle</mat-icon>
          {{ authService.currentUser?.name }}
        </button>
        <mat-menu #userMenu="matMenu">
          <a mat-menu-item routerLink="/profile">
            <mat-icon>person</mat-icon> Profile
          </a>
          <a mat-menu-item routerLink="/orders">
            <mat-icon>receipt</mat-icon> My Orders
          </a>
          <a mat-menu-item routerLink="/admin" *ngIf="authService.isAdmin">
            <mat-icon>admin_panel_settings</mat-icon> Admin Dashboard
          </a>
          <mat-divider></mat-divider>
          <button mat-menu-item (click)="logout()">
            <mat-icon>logout</mat-icon> Logout
          </button>
        </mat-menu>
      </ng-container>

      <ng-template #guestMenu>
        <a mat-button routerLink="/auth/login">Login</a>
        <a mat-raised-button color="accent" routerLink="/auth/register">Register</a>
      </ng-template>
    </mat-toolbar>

    <!-- Page content -->
    <main class="main-content">
      <router-outlet></router-outlet>
    </main>

    <!-- Footer -->
    <footer class="footer">
      <p>© 2025 ShopEase. Built with Angular + NestJS</p>
    </footer>
  `,
  styles: [`
    .navbar { position: sticky; top: 0; z-index: 1000; }
    .brand {
      display: flex; align-items: center; gap: 8px;
      text-decoration: none; color: white;
      font-size: 1.2rem; font-weight: 700;
    }
    .spacer { flex: 1; }
    .search-bar {
      display: flex; align-items: center;
      background: rgba(255,255,255,0.15);
      border-radius: 20px; padding: 4px 16px; gap: 8px;
    }
    .search-bar input {
      background: transparent; border: none;
      outline: none; color: white; width: 200px;
    }
    .search-bar input::placeholder { color: rgba(255,255,255,0.7); }
    .search-bar mat-icon { color: rgba(255,255,255,0.7); }
    .main-content { min-height: calc(100vh - 128px); padding: 24px; }
    .footer {
      background: #303030; color: #aaa;
      text-align: center; padding: 16px;
    }
  `]
})
export class CustomerLayoutComponent {
  cartCount = 0;

  constructor(public authService: AuthService, private router: Router) {}

  onSearch(event: Event): void {
    const query = (event.target as HTMLInputElement).value;
    this.router.navigate(['/products'], { queryParams: { search: query } });
  }

  logout(): void {
    this.authService.logout();
  }
}