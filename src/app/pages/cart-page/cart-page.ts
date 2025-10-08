import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CartService, CartItem } from '../../services/cart.service';

@Component({
  selector: 'app-cart-page',
  templateUrl: './cart-page.html',
  styleUrls: ['./cart-page.css'],
  standalone: true,
  imports: [CommonModule, RouterModule]
})
export class CartPageComponent implements OnInit {
  cartItems: CartItem[] = [];

  constructor(private cartService: CartService) {
    console.log('🛒 CartPageComponent створено');
  }

  ngOnInit() {
    console.log('🔄 Ініціалізація сторінки кошика');
    
    this.cartService.cart$.subscribe(items => {
      this.cartItems = items;
      console.log('📦 Оновлення кошика на сторінці:', this.cartItems.length, 'елементів');
    });

    // Перевірка початкового стану
    const initialItems = this.cartService.getCartItems();
    console.log('🏁 Початковий стан кошика на сторінці:', initialItems);
  }

  removeItem(reservationId: number) {
    console.log('🗑️ Видалення елемента:', reservationId);
    if (confirm('Видалити це бронювання з кошика?')) {
      this.cartService.removeFromCart(reservationId);
    }
  }

  clearCart() {
    console.log('🧹 Очищення кошика');
    if (confirm('Очистити весь кошик?')) {
      this.cartService.clearCart();
    }
  }

  getTotalPrice(): number {
    return this.cartService.getTotalPrice();
  }

  getTotalQuantity(): number {
    return this.cartService.getTotalQuantity();
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleString('uk-UA', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}