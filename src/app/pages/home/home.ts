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
      console.log('🔄 Оновлення лічильника кошика:', this.cartCount);
    });

    // Перевірка початкового стану кошика
    console.log('🏁 Початковий стан кошика:', this.cartService.getCartItems());
  }

  loadProducts() {
    console.log('🔄 Завантаження товарів...');
    this.apiService.getProducts().subscribe({
      next: (products) => {
        console.log('✅ Товари завантажені:', products.length);
        this.featuredProducts = products.slice(0, 4);
        this.newProducts = products.slice(4);
        this.loading = false;
      },
      error: (error) => {
        console.error('❌ Помилка завантаження товарів:', error);
        this.error = 'Не вдалося завантажити товари з сервера';
        this.loadTestData();
      }
    });
  }

  loadTestData() {
    console.log('📦 Завантаження тестових даних...');
    const testProducts: Product[] = [
      {
        id: 1,
        name: "Нурофен",
        description: "Знеболюючий та протизапальний засіб",
        price: 85.50,
        category: "Знеболюючі",
        image_url: "",
        requires_prescription: false,
        pharmacies: [
          {
            pharmacy_id: 1,
            pharmacy_name: "Аптека №1 - Центр",
            pharmacy_address: "м. Київ, вул. Хрещатик, 1",
            pharmacy_phone: "+380 (44) 123-45-67",
            quantity: 15,
            price: 85.50
          },
          {
            pharmacy_id: 2,
            pharmacy_name: "Аптека №2 - Поділ",
            pharmacy_address: "м. Київ, вул. Льва Толстого, 25",
            pharmacy_phone: "+380 (44) 123-45-68",
            quantity: 8,
            price: 87.00
          }
        ]
      },
      {
        id: 2,
        name: "Аспірин",
        description: "Жарознижувальний препарат",
        price: 45.00,
        category: "Жарознижувальні",
        image_url: "",
        requires_prescription: false,
        pharmacies: [
          {
            pharmacy_id: 1,
            pharmacy_name: "Аптека №1 - Центр",
            pharmacy_address: "м. Київ, вул. Хрещатик, 1",
            pharmacy_phone: "+380 (44) 123-45-67",
            quantity: 20,
            price: 45.00
          },
          {
            pharmacy_id: 3,
            pharmacy_name: "Аптека №3 - Оболонь",
            pharmacy_address: "м. Київ, пр. Перемоги, 45",
            pharmacy_phone: "+380 (44) 123-45-69",
            quantity: 12,
            price: 44.50
          }
        ]
      },
      {
        id: 3,
        name: "Вітамін C",
        description: "Вітамінний комплекс для імунітету",
        price: 120.00,
        category: "Вітаміни",
        image_url: "",
        requires_prescription: false,
        pharmacies: [
          {
            pharmacy_id: 2,
            pharmacy_name: "Аптека №2 - Поділ",
            pharmacy_address: "м. Київ, вул. Льва Толстого, 25",
            pharmacy_phone: "+380 (44) 123-45-68",
            quantity: 25,
            price: 120.00
          },
          {
            pharmacy_id: 3,
            pharmacy_name: "Аптека №3 - Оболонь",
            pharmacy_address: "м. Київ, пр. Перемоги, 45",
            pharmacy_phone: "+380 (44) 123-45-69",
            quantity: 18,
            price: 119.00
          }
        ]
      },
      {
        id: 4,
        name: "Парацетамол",
        description: "Знеболюючий засіб",
        price: 35.00,
        category: "Знеболюючі",
        image_url: "",
        requires_prescription: false,
        pharmacies: [
          {
            pharmacy_id: 1,
            pharmacy_name: "Аптека №1 - Центр",
            pharmacy_address: "м. Київ, вул. Хрещатик, 1",
            pharmacy_phone: "+380 (44) 123-45-67",
            quantity: 30,
            price: 35.00
          }
        ]
      },
      {
        id: 5,
        name: "Називін",
        description: "Засіб від закладеного носа",
        price: 65.00,
        category: "Протизастудні",
        image_url: "",
        requires_prescription: false,
        pharmacies: [
          {
            pharmacy_id: 2,
            pharmacy_name: "Аптека №2 - Поділ",
            pharmacy_address: "м. Київ, вул. Льва Толстого, 25",
            pharmacy_phone: "+380 (44) 123-45-68",
            quantity: 10,
            price: 65.00
          },
          {
            pharmacy_id: 3,
            pharmacy_name: "Аптека №3 - Оболонь",
            pharmacy_address: "м. Київ, пр. Перемоги, 45",
            pharmacy_phone: "+380 (44) 123-45-69",
            quantity: 7,
            price: 66.00
          }
        ]
      },
      {
        id: 6,
        name: "Ентеросгель",
        description: "Для лікування отруєнь",
        price: 89.00,
        category: "Сорбенти",
        image_url: "",
        requires_prescription: false,
        pharmacies: [
          {
            pharmacy_id: 1,
            pharmacy_name: "Аптека №1 - Центр",
            pharmacy_address: "м. Київ, вул. Хрещатик, 1",
            pharmacy_phone: "+380 (44) 123-45-67",
            quantity: 15,
            price: 89.00
          },
          {
            pharmacy_id: 2,
            pharmacy_name: "Аптека №2 - Поділ",
            pharmacy_address: "м. Київ, вул. Льва Толстого, 25",
            pharmacy_phone: "+380 (44) 123-45-68",
            quantity: 8,
            price: 90.00
          }
        ]
      }
    ];

    this.featuredProducts = testProducts.slice(0, 4);
    this.newProducts = testProducts.slice(4);
    this.loading = false;
    console.log('✅ Тестові дані завантажено');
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
    console.log('✓ Перевірка форми:', isValid);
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

        // ДОДАЄМО ДО КОШИКА
        console.log('🛒 Додаємо до кошика...');
        console.log('- Відповідь сервера:', response);
        console.log('- Товар:', this.selectedProduct);
        console.log('- Аптека:', this.selectedPharmacy);
        console.log('- Дані користувача:', this.reservationData);

        if (this.selectedProduct && this.selectedPharmacy) {
          this.cartService.addToCart(
            response.reservation,
            this.selectedProduct,
            this.selectedPharmacy,
            this.reservationData
          );
          
          // Перевірка кошика після додавання
          const cartItems = this.cartService.getCartItems();
          console.log('📋 Вміст кошика після додавання:', cartItems);
          console.log('🔢 Кількість в кошику:', cartItems.length);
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
}