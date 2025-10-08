const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Простий тест підключення
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Бекенд працює! ✅',
    timestamp: new Date().toISOString()
  });
});

// Тестові дані товарів
const testProducts = [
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
        pharmacy_name: "Аптека №1",
        pharmacy_address: "м. Київ, вул. Хрещатик, 1",
        pharmacy_phone: "+380441234567",
        quantity: 15,
        price: 85.50
      },
      {
        pharmacy_id: 2,
        pharmacy_name: "Аптека №2", 
        pharmacy_address: "м. Київ, вул. Льва Толстого, 25",
        pharmacy_phone: "+380441234568",
        quantity: 10,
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
        pharmacy_name: "Аптека №1",
        pharmacy_address: "м. Київ, вул. Хрещатик, 1",
        pharmacy_phone: "+380441234567",
        quantity: 8,
        price: 45.00
      },
      {
        pharmacy_id: 3,
        pharmacy_name: "Аптека №3",
        pharmacy_address: "м. Київ, пр. Перемоги, 45", 
        pharmacy_phone: "+380441234569",
        quantity: 25,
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
        pharmacy_id: 1,
        pharmacy_name: "Аптека №1",
        pharmacy_address: "м. Київ, вул. Хрещатик, 1",
        pharmacy_phone: "+380441234567",
        quantity: 20,
        price: 120.00
      },
      {
        pharmacy_id: 3,
        pharmacy_name: "Аптека №3",
        pharmacy_address: "м. Київ, пр. Перемоги, 45",
        pharmacy_phone: "+380441234569", 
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
        pharmacy_id: 2,
        pharmacy_name: "Аптека №2",
        pharmacy_address: "м. Київ, вул. Льва Толстого, 25",
        pharmacy_phone: "+380441234568",
        quantity: 12,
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
        pharmacy_name: "Аптека №2",
        pharmacy_address: "м. Київ, вул. Льва Толстого, 25",
        pharmacy_phone: "+380441234568",
        quantity: 5,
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
        pharmacy_id: 3,
        pharmacy_name: "Аптека №3",
        pharmacy_address: "м. Київ, пр. Перемоги, 45",
        pharmacy_phone: "+380441234569",
        quantity: 7,
        price: 89.00
      }
    ]
  }
];

// Отримати всі товари
app.get('/api/products', (req, res) => {
  try {
    console.log('Запит на отримання товарів');
    res.json(testProducts);
  } catch (err) {
    console.error('Помилка при отриманні товарів:', err);
    res.status(500).json({ error: err.message });
  }
});

// Отримати товар по ID
app.get('/api/products/:id', (req, res) => {
  try {
    const productId = parseInt(req.params.id);
    const product = testProducts.find(p => p.id === productId);
    
    if (!product) {
      return res.status(404).json({ error: 'Товар не знайдено' });
    }
    
    res.json(product);
  } catch (err) {
    console.error('Помилка при отриманні товару:', err);
    res.status(500).json({ error: err.message });
  }
});

// Створити бронювання
app.post('/api/reservations', (req, res) => {
  const { product_id, pharmacy_id, user_name, user_phone, user_email, quantity } = req.body;
  
  try {
    // Знаходимо товар та аптеку
    const product = testProducts.find(p => p.id === product_id);
    const pharmacy = product?.pharmacies?.find(p => p.pharmacy_id === pharmacy_id);
    
    if (!product || !pharmacy) {
      return res.status(404).json({ error: 'Товар або аптека не знайдена' });
    }
    
    if (pharmacy.quantity < quantity) {
      return res.status(400).json({ error: 'Недостатня кількість товару' });
    }
    
    // Генеруємо унікальний код бронювання
    const reservation_code = 'RSV' + Date.now();
    
    // Бронюємо на 24 години
    const reserved_until = new Date(Date.now() + 24 * 60 * 60 * 1000);
    
    const reservation = {
      id: Date.now(),
      product_id,
      pharmacy_id,
      user_name,
      user_phone,
      user_email,
      quantity,
      reservation_code,
      reserved_until,
      status: 'pending',
      created_at: new Date(),
      product_name: product.name,
      pharmacy_name: pharmacy.pharmacy_name,
      pharmacy_address: pharmacy.pharmacy_address
    };
    
    console.log('✅ Нове бронювання:', reservation);
    
    res.json({
      success: true,
      reservation: reservation,
      message: 'Товар успішно заброньовано! Заберіть його в аптеці протягом 24 годин.'
    });
    
  } catch (err) {
    console.error('❌ Помилка при бронюванні:', err);
    res.status(500).json({ error: err.message });
  }
});

// Запуск сервера
app.listen(port, () => {
  console.log(`🚀 Сервер запущено на порті ${port}`);
  console.log(`📡 API доступне за адресою: http://localhost:${port}/api`);
  console.log(`🔍 Тестова сторінка: http://localhost:${port}/api/test`);
  console.log(`🛍️  Товари: http://localhost:${port}/api/products`);
});
       

