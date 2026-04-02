import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Product } from '../../../core/models/product.model';

@Component({
  selector: 'app-product-card',
  template: `
    <mat-card class="product-card">
      <img mat-card-image
           [src]="product.imageUrl || 'assets/images/placeholder.png'"
           [alt]="product.name"
           class="product-image">
      <mat-card-content>
        <h3 class="product-name">{{ product.name }}</h3>
        <p class="product-price">LKR {{ product.price | number:'1.2-2' }}</p>
        <p class="product-stock" [class.out-of-stock]="product.stock === 0">
          {{ product.stock > 0 ? 'In Stock (' + product.stock + ')' : 'Out of Stock' }}
        </p>
      </mat-card-content>
      <mat-card-actions>
        <button mat-button color="primary"
                [routerLink]="['/products', product.id]">
          View Details
        </button>
        <button mat-raised-button color="accent"
                (click)="onAddToCart()"
                [disabled]="product.stock === 0">
          <mat-icon>add_shopping_cart</mat-icon>
          Add to Cart
        </button>
      </mat-card-actions>
    </mat-card>
  `,
  styles: [`
    .product-card {
      height: 100%;
      display: flex;
      flex-direction: column;
      transition: transform 0.2s, box-shadow 0.2s;
      cursor: pointer;
    }
    .product-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0,0,0,0.12);
    }
    .product-image {
      height: 200px;
      object-fit: cover;
    }
    .product-name {
      font-weight: 600;
      margin: 0 0 8px;
      font-size: 1rem;
    }
    .product-price {
      color: #3f51b5;
      font-size: 1.1rem;
      font-weight: 700;
      margin: 0;
    }
    .product-stock { font-size: 0.8rem; color: green; }
    .out-of-stock { color: red; }
    mat-card-actions { margin-top: auto; }
  `]
})
export class ProductCardComponent {
  @Input() product!: Product;
  @Output() addToCart = new EventEmitter<Product>();

  onAddToCart(): void {
    this.addToCart.emit(this.product);
  }
}