import { Component } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-admin-layout',
  template: `
    <mat-sidenav-container class="sidenav-container">

      <!-- Sidebar -->
      <mat-sidenav mode="side" opened class="sidenav">
        <div class="sidenav-header">
          <mat-icon>admin_panel_settings</mat-icon>
          <span>Admin Panel</span>
        </div>

        <mat-nav-list>
          <a mat-list-item routerLink="/admin/dashboard" routerLinkActive="active-link">
            <mat-icon matListItemIcon>dashboard</mat-icon>
            <span matListItemTitle>Dashboard</span>
          </a>
          <a mat-list-item routerLink="/admin/products" routerLinkActive="active-link">
            <mat-icon matListItemIcon>inventory_2</mat-icon>
            <span matListItemTitle>Products</span>
          </a>
          <a mat-list-item routerLink="/admin/categories" routerLinkActive="active-link">
            <mat-icon matListItemIcon>category</mat-icon>
            <span matListItemTitle>Categories</span>
          </a>
          <a mat-list-item routerLink="/admin/orders" routerLinkActive="active-link">
            <mat-icon matListItemIcon>receipt_long</mat-icon>
            <span matListItemTitle>Orders</span>
          </a>
          <a mat-list-item routerLink="/admin/users" routerLinkActive="active-link">
            <mat-icon matListItemIcon>people</mat-icon>
            <span matListItemTitle>Users</span>
          </a>
          <mat-divider></mat-divider>
          <a mat-list-item routerLink="/">
            <mat-icon matListItemIcon>storefront</mat-icon>
            <span matListItemTitle>View Store</span>
          </a>
          <button mat-list-item (click)="logout()">
            <mat-icon matListItemIcon>logout</mat-icon>
            <span matListItemTitle>Logout</span>
          </button>
        </mat-nav-list>
      </mat-sidenav>

      <!-- Main content -->
      <mat-sidenav-content class="sidenav-content">
        <mat-toolbar color="primary">
          <span>Admin Dashboard</span>
          <span class="spacer"></span>
          <span>Welcome, {{ authService.currentUser?.name }}</span>
        </mat-toolbar>
        <div class="content-area">
          <router-outlet></router-outlet>
        </div>
      </mat-sidenav-content>

    </mat-sidenav-container>
  `,
  styles: [`
    .sidenav-container { height: 100vh; }
    .sidenav {
      width: 240px;
      background: #1a237e;
      color: white;
    }
    .sidenav-header {
      display: flex; align-items: center; gap: 12px;
      padding: 20px 16px;
      font-size: 1.1rem; font-weight: 700;
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .active-link { background: rgba(255,255,255,0.15) !important; }
    .spacer { flex: 1; }
    .content-area { padding: 24px; }
    mat-nav-list a, mat-nav-list button { color: rgba(255,255,255,0.85); }
    mat-nav-list mat-icon { color: rgba(255,255,255,0.7); }
  `]
})
export class AdminLayoutComponent {
  constructor(public authService: AuthService) {}

  logout(): void {
    this.authService.logout();
  }
}