import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ApiService, Product, PharmacyAvailability, Reservation } from '../../services/api.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.html',
  styleUrls: ['./home.css'],
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule]
})
export class HomeComponent implements OnInit {
  // Дані товарів
  featuredProducts: Product[] = [];
  newProducts: Product[] = [];
  loading = true;
  error = '';

  // Модальне вікно
  showModal = false;
  selectedProduct: Product | null = null;
  selectedPharmacy: PharmacyAvailability | null = null;
  
  // Дані для бронювання
  reservationData = {
    user_name: '',
    user_phone: '',
    user_email: '',
    quantity: 1
  };

  // Стан форми
  reservationSubmitted = false;
  reservationSuccess = false;
  reservationError = '';

  // Лічильник кошика
  cartCount = 0;

  constructor(
    private apiService: ApiService,
    private cartService: CartService
  ) {}

  ngOnInit() {
    this.loadProducts();
    
    // Підписка на зміни в кошику
    this.cartService.cart$.subscribe(items => {
      this.cartCount = items.length;
    });
  }

  loadProducts() {
    console.log('🔄 Завантаження товарів з бази даних...');
    
    this.apiService.getProducts().subscribe({
      next: (products) => {
        console.log('✅ Товари завантажені з бази:', products.length);
        
        if (products.length === 0) {
          this.error = 'В базі даних немає товарів. Додайте товари до бази даних.';
          this.loading = false;
          return;
        }

        // Розділяємо товари на популярні та нові
        this.featuredProducts = products.slice(0, 4);
        this.newProducts = products.slice(4);
        this.loading = false;
        this.error = '';
      },
      error: (error) => {
        console.error('❌ Помилка завантаження товарів:', error);
        this.error = 'Не вдалося завантажити товари з бази даних. Перевірте підключення до сервера.';
        this.loading = false;
        
        // НЕ використовуємо тестові дані - показуємо помилку
        this.featuredProducts = [];
        this.newProducts = [];
      }
    });
  }

  // Відкриття модального вікна
  openReservationModal(product: Product) {
    console.log('📱 Відкриття модалки для:', product.name);
    this.selectedProduct = product;
    this.selectedPharmacy = null;
    this.reservationData = {
      user_name: '',
      user_phone: '',
      user_email: '',
      quantity: 1
    };
    this.reservationSubmitted = false;
    this.reservationSuccess = false;
    this.reservationError = '';
    this.showModal = true;
  }

  // Закриття модального вікна
  closeModal() {
    console.log('❌ Закриття модалки');
    this.showModal = false;
    this.selectedProduct = null;
    this.selectedPharmacy = null;
    this.reservationSubmitted = false;
    this.reservationSuccess = false;
    this.reservationError = '';
  }

  // Вибір аптеки
  selectPharmacy(pharmacy: PharmacyAvailability) {
    console.log('🏪 Вибрана аптека:', pharmacy.pharmacy_name);
    this.selectedPharmacy = pharmacy;
    this.reservationData.quantity = 1;
  }

  // Розрахунок мінімальної ціни
  getMinPrice(product: Product): number {
    if (!product.pharmacies || product.pharmacies.length === 0) {
      return product.price;
    }
    return Math.min(...product.pharmacies.map(p => p.price));
  }

  // Кількість доступних аптек
  getAvailablePharmaciesCount(product: Product): number {
    return product.pharmacies?.length || 0;
  }

  // Розрахунок загальної ціни
  getTotalPrice(): number {
    if (!this.selectedPharmacy) return 0;
    return this.selectedPharmacy.price * (this.reservationData.quantity || 1);
  }

  // Перевірка чи форма валідна
  isFormValid(): boolean {
    const isValid = !!(
      this.selectedPharmacy &&
      this.reservationData.user_name &&
      this.reservationData.user_phone &&
      this.reservationData.quantity > 0 &&
      this.reservationData.quantity <= (this.selectedPharmacy?.quantity || 0)
    );
    return isValid;
  }

  // Відправка бронювання
  submitReservation() {
    console.log('🚀 Початок бронювання...');
    
    if (!this.selectedProduct || !this.selectedPharmacy) {
      console.error('❌ Немає вибраного товару або аптеки');
      return;
    }

    this.reservationSubmitted = true;
    this.reservationError = '';

    const reservation: Reservation = {
      product_id: this.selectedProduct.id,
      pharmacy_id: this.selectedPharmacy.pharmacy_id,
      user_name: this.reservationData.user_name,
      user_phone: this.reservationData.user_phone,
      user_email: this.reservationData.user_email,
      quantity: this.reservationData.quantity
    };

    console.log('📤 Відправка бронювання на сервер:', reservation);

    this.apiService.createReservation(reservation).subscribe({
      next: (response) => {
        console.log('✅ Відповідь від сервера:', response);
        this.reservationSuccess = true;

        // Додаємо до кошика
        if (this.selectedProduct && this.selectedPharmacy) {
          this.cartService.addToCart(
            response.reservation,
            this.selectedProduct,
            this.selectedPharmacy,
            this.reservationData
          );
        }

        // Автоматично закриваємо модалку через 3 секунди
        setTimeout(() => {
          this.closeModal();
        }, 3000);
      },
      error: (error) => {
        console.error('❌ Помилка бронювання:', error);
        this.reservationError = error.error?.error || 'Сталася помилка при бронюванні. Спробуйте ще раз.';
        this.reservationSuccess = false;
        this.reservationSubmitted = false;
      }
    });
  }

  // Перевірка максимальної кількості
  getMaxQuantity(): number {
    return this.selectedPharmacy?.quantity || 1;
  }

  // Форматування ціни
  formatPrice(price: number): string {
    return price.toFixed(2);
  }

  // Перезавантажити дані
  reloadData() {
    this.loading = true;
    this.error = '';
    this.loadProducts();
  }
}