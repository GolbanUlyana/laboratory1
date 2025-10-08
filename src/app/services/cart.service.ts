import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface CartItem {
  reservation_id: number;
  product_id: number;
  product_name: string;
  product_description: string;
  pharmacy_name: string;
  pharmacy_address: string;
  pharmacy_phone: string;
  quantity: number;
  price: number;
  total_price: number;
  reservation_code: string;
  reserved_until: string;
  user_name: string;
  user_phone: string;
  user_email: string;
  created_at: string;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private cartItems: CartItem[] = [];
  private cartSubject = new BehaviorSubject<CartItem[]>([]);
  public cart$ = this.cartSubject.asObservable();

  constructor() {
    this.loadCartFromStorage();
  }

  // Додати бронювання до кошика
  addToCart(reservation: any, product: any, pharmacy: any, userData: any): void {
    console.log('🛒 Початок додавання до кошика:', { reservation, product, pharmacy, userData });

    const cartItem: CartItem = {
      reservation_id: reservation.id || Date.now(),
      product_id: product.id,
      product_name: product.name,
      product_description: product.description,
      pharmacy_name: pharmacy.pharmacy_name,
      pharmacy_address: pharmacy.pharmacy_address,
      pharmacy_phone: pharmacy.pharmacy_phone,
      quantity: userData.quantity,
      price: pharmacy.price,
      total_price: pharmacy.price * userData.quantity,
      reservation_code: reservation.reservation_code || 'RSV' + Date.now(),
      reserved_until: reservation.reserved_until || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      user_name: userData.user_name,
      user_phone: userData.user_phone,
      user_email: userData.user_email || '',
      created_at: new Date().toISOString()
    };

    console.log('✅ Створено елемент кошика:', cartItem);

    this.cartItems.push(cartItem);
    this.updateCart();
    
    console.log('📦 Кошик після додавання:', this.cartItems);
    console.log('🔢 Кількість елементів у кошику:', this.cartItems.length);
  }

  // Видалити з кошика
  removeFromCart(reservationId: number): void {
    this.cartItems = this.cartItems.filter(item => item.reservation_id !== reservationId);
    this.updateCart();
  }

  // Очистити кошик
  clearCart(): void {
    this.cartItems = [];
    this.updateCart();
  }

  // Отримати всі елементи кошика
  getCartItems(): CartItem[] {
    return [...this.cartItems];
  }

  // Отримати кількість елементів у кошику
  getCartCount(): number {
    return this.cartItems.length;
  }

  // Отримати загальну суму
  getTotalPrice(): number {
    return this.cartItems.reduce((total, item) => total + item.total_price, 0);
  }

  // Отримати загальну кількість товарів
  getTotalQuantity(): number {
    return this.cartItems.reduce((total, item) => total + item.quantity, 0);
  }

  // Оновлення кошика
  private updateCart(): void {
    this.cartSubject.next([...this.cartItems]);
    this.saveCartToStorage();
    console.log('🔄 Кошик оновлено. Елементів:', this.cartItems.length);
  }

  // Збереження в localStorage
  private saveCartToStorage(): void {
    try {
      localStorage.setItem('pharmacy_cart', JSON.stringify(this.cartItems));
      console.log('💾 Кошик збережено в localStorage');
    } catch (error) {
      console.error('❌ Помилка збереження кошика:', error);
    }
  }

  // Завантаження з localStorage
  private loadCartFromStorage(): void {
    try {
      const savedCart = localStorage.getItem('pharmacy_cart');
      if (savedCart) {
        this.cartItems = JSON.parse(savedCart);
        this.cartSubject.next([...this.cartItems]);
        console.log('📥 Кошик завантажено з localStorage. Елементів:', this.cartItems.length);
      }
    } catch (error) {
      console.error('❌ Помилка завантаження кошика:', error);
      this.cartItems = [];
    }
  }

  // Перевірити чи є товар в кошику
  isInCart(productId: number): boolean {
    return this.cartItems.some(item => item.product_id === productId);
  }
}