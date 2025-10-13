import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ApiService, Product, PharmacyAvailability, Reservation } from '../../services/api.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-catalog',
  templateUrl: './catalog.html',
  styleUrls: ['./catalog.css'],
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule]
})
export class CatalogComponent implements OnInit {
  // Всі товари з бази даних
  allProducts: Product[] = [];
  
  // Відфільтровані товари
  filteredProducts: Product[] = [];
  
  // Категорії з бази даних
  categories: string[] = [];
  
  // Стан завантаження
  loading = true;
  error = '';
  
  // Фільтри
  selectedCategories: string[] = [];
  searchTerm: string = '';
  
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

  constructor(
    private apiService: ApiService,
    private cartService: CartService
  ) {}

  ngOnInit() {
    this.loadData();
  }

  // Завантаження даних з бази
  loadData() {
    this.loading = true;
    this.error = '';
    
    console.log('🔄 Завантаження даних з бази...');

    // Завантажуємо товари
    this.apiService.getProducts().subscribe({
      next: (products) => {
        console.log('✅ Товари завантажені з бази:', products.length);
        this.allProducts = products;
        this.filteredProducts = products;
        this.loading = false;
        this.applyFilters();
      },
      error: (error) => {
        console.error('❌ Помилка завантаження товарів:', error);
        this.error = 'Не вдалося завантажити товари з бази даних';
        this.loading = false;
      }
    });

    // Завантажуємо категорії
    this.apiService.getCategories().subscribe({
      next: (categories) => {
        console.log('✅ Категорії завантажені:', categories);
        this.categories = categories;
      },
      error: (error) => {
        console.error('❌ Помилка завантаження категорій:', error);
        this.error += ' Не вдалося завантажити категорії';
      }
    });
  }

  // Фільтрація товарів
  applyFilters() {
    console.log('🔍 Застосування фільтрів:', {
      categories: this.selectedCategories,
      search: this.searchTerm
    });

    let filtered = [...this.allProducts];

    // Фільтрація по категоріях
    if (this.selectedCategories.length > 0) {
      filtered = filtered.filter(product => 
        this.selectedCategories.includes(product.category)
      );
    }

    // Фільтрація по пошуку
    if (this.searchTerm.trim()) {
      const searchLower = this.searchTerm.toLowerCase().trim();
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchLower) ||
        (product.description && product.description.toLowerCase().includes(searchLower)) ||
        product.category.toLowerCase().includes(searchLower)
      );
    }

    this.filteredProducts = filtered;
    console.log('✅ Відфільтровані товари:', this.filteredProducts.length);
  }

  // Обробник зміни категорії
  onCategoryChange(category: string, event: any) {
    console.log('📝 Зміна категорії:', category, event.target.checked);
    
    if (event.target.checked) {
      this.selectedCategories.push(category);
    } else {
      this.selectedCategories = this.selectedCategories.filter(c => c !== category);
    }
    this.applyFilters();
  }

  // Обробник пошуку
  onSearchChange() {
    console.log('🔎 Зміна пошуку:', this.searchTerm);
    this.applyFilters();
  }

  // Скинути всі фільтри
  resetFilters() {
    console.log('🗑️ Скидання фільтрів');
    this.selectedCategories = [];
    this.searchTerm = '';
    this.applyFilters();
    
    // Скидаємо всі checkbox
    const checkboxes = document.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach((checkbox: any) => {
      checkbox.checked = false;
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

        // Додаємо до кошика
        console.log('🛒 Додаємо до кошика...');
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
    this.loadData();
  }
}