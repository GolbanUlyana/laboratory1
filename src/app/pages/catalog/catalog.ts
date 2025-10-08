import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ApiService, Product } from '../../services/api.service';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-catalog',
  templateUrl: './catalog.html',
  styleUrls: ['./catalog.css'],
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule]
})
export class CatalogComponent implements OnInit {
  // Всі товари
  allProducts: Product[] = [];
  
  // Відфільтровані товари
  filteredProducts: Product[] = [];
  
  // Стан завантаження
  loading = true;
  error = '';
  
  // Фільтри
  categories = ['Знеболюючі', 'Вітаміни', 'Жарознижувальні', 'Протизастудні', 'Сорбенти'];
  selectedCategories: string[] = [];
  
  // Пошук
  searchTerm: string = '';
  
  // Модальне вікно
  showModal = false;
  selectedProduct: Product | null = null;
  selectedPharmacy: any = null;
  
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
    this.loadProducts();
  }

  loadProducts() {
    this.apiService.getProducts().subscribe({
      next: (products) => {
        console.log('✅ Товари завантажені:', products);
        this.allProducts = products;
        this.filteredProducts = products;
        this.loading = false;
        this.applyFilters(); // Застосовуємо фільтри після завантаження
      },
      error: (error) => {
        console.error('❌ Помилка завантаження товарів:', error);
        this.error = 'Не вдалося завантажити товари';
        this.loadTestData();
      }
    });
  }

  loadTestData() {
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
          }
        ]
      },
      {
        id: 7,
        name: "Ібупрофен",
        description: "Протизапальний засіб",
        price: 55.00,
        category: "Знеболюючі",
        image_url: "",
        requires_prescription: false,
        pharmacies: [
          {
            pharmacy_id: 3,
            pharmacy_name: "Аптека №3 - Оболонь",
            pharmacy_address: "м. Київ, пр. Перемоги, 45",
            pharmacy_phone: "+380 (44) 123-45-69",
            quantity: 18,
            price: 55.00
          }
        ]
      },
      {
        id: 8,
        name: "Мультивітаміни",
        description: "Комплекс вітамінів та мінералів",
        price: 150.00,
        category: "Вітаміни",
        image_url: "",
        requires_prescription: false,
        pharmacies: [
          {
            pharmacy_id: 2,
            pharmacy_name: "Аптека №2 - Поділ",
            pharmacy_address: "м. Київ, вул. Льва Толстого, 25",
            pharmacy_phone: "+380 (44) 123-45-68",
            quantity: 12,
            price: 150.00
          }
        ]
      }
    ];

    this.allProducts = testProducts;
    this.filteredProducts = testProducts;
    this.loading = false;
    this.applyFilters();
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
        product.description.toLowerCase().includes(searchLower) ||
        product.category.toLowerCase().includes(searchLower)
      );
    }

    this.filteredProducts = filtered;
    console.log('✅ Відфільтровані товари:', this.filteredProducts.length);
  }

  // Обробник зміни категорії
  onCategoryChange(category: string, event: any) {
    if (event.target.checked) {
      this.selectedCategories.push(category);
    } else {
      this.selectedCategories = this.selectedCategories.filter(c => c !== category);
    }
    this.applyFilters();
  }

  // Обробник пошуку
  onSearchChange() {
    this.applyFilters();
  }

  // Скинути всі фільтри
  resetFilters() {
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
    this.showModal = false;
    this.selectedProduct = null;
    this.selectedPharmacy = null;
    this.reservationSubmitted = false;
    this.reservationSuccess = false;
    this.reservationError = '';
  }

  // Вибір аптеки
  selectPharmacy(pharmacy: any) {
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
    return !!(
      this.selectedPharmacy &&
      this.reservationData.user_name &&
      this.reservationData.user_phone &&
      this.reservationData.quantity > 0 &&
      this.reservationData.quantity <= (this.selectedPharmacy?.quantity || 0)
    );
  }

  // Відправка бронювання
  submitReservation() {
    if (!this.selectedProduct || !this.selectedPharmacy) return;

    this.reservationSubmitted = true;
    this.reservationError = '';

    const reservation = {
      product_id: this.selectedProduct.id,
      pharmacy_id: this.selectedPharmacy.pharmacy_id,
      user_name: this.reservationData.user_name,
      user_phone: this.reservationData.user_phone,
      user_email: this.reservationData.user_email,
      quantity: this.reservationData.quantity
    };

    this.apiService.createReservation(reservation).subscribe({
      next: (response) => {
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