import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
  requires_prescription: boolean;
  pharmacies?: PharmacyAvailability[];
}

export interface PharmacyAvailability {
  pharmacy_id: number;
  pharmacy_name: string;
  pharmacy_address: string;
  pharmacy_phone: string;
  quantity: number;
  price: number;
}

export interface Reservation {
  product_id: number;
  pharmacy_id: number;
  user_name: string;
  user_phone: string;
  user_email?: string;
  quantity: number;
}

export interface ReservationResponse {
  success: boolean;
  reservation: any;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) { }

  // Отримати всі товари
  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiUrl}/products`);
  }

  // Отримати всі категорії
  getCategories(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/categories`);
  }

  // Отримати товари по категорії
  getProductsByCategory(category: string): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiUrl}/products/category/${category}`);
  }

  // Створити бронювання
  createReservation(reservation: Reservation): Observable<ReservationResponse> {
    return this.http.post<ReservationResponse>(`${this.apiUrl}/reservations`, reservation);
  }

  // Перевірити підключення до БД
  testConnection(): Observable<any> {
    return this.http.get(`${this.apiUrl}/test-db`);
  }
}