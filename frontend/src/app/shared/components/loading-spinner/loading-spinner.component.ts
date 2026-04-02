import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loading-spinner',
  template: `
    <div class="spinner-container" *ngIf="loading">
      <mat-progress-spinner
        mode="indeterminate"
        [diameter]="diameter">
      </mat-progress-spinner>
    </div>
  `,
  styles: [`
    .spinner-container {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 2rem;
    }
  `]
})
export class LoadingSpinnerComponent {
  @Input() loading = true;
  @Input() diameter = 48;
}