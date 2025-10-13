const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Connection string для PostgreSQL
const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:17022006@localhost:5432/pharmacy_db';

console.log('🔗 Connection string:', connectionString.replace(/:[^:]*@/, ':***@')); // Приховуємо пароль в логах

// Підключення до бази даних
const pool = new Pool({
  connectionString: connectionString
});

// Обробка помилок підключення
pool.on('connect', () => {
  console.log('✅ Підключено до PostgreSQL бази даних');
});

pool.on('error', (err) => {
  console.error('❌ Помилка підключення до бази даних:DIJIJIIJIJSI', err);
});

// Тест підключення до бази даних
app.get('/api/test-db', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW() as current_time');
    res.json({ 
      message: '✅ Підключено до PostgreSQL',
      database_time: result.rows[0].current_time,
      database: 'PostgreSQL'
    });
  } catch (err) {
    console.error('❌ Помилка підключення до бази:', err.message);
    res.status(500).json({ 
      error: 'Помилка підключення до бази даних',
      details: err.message
    });
  }
});

// Отримати всі товари
app.get('/api/products', async (req, res) => {
  try {
    console.log('🔄 Спроба отримати товари з бази...');
    
    const query = `
      SELECT 
        p.id,
        p.name,
        p.description,
        p.price,
        p.category,
        p.image_url,
        p.requires_prescription,
        p.created_at,
        COALESCE(
          json_agg(
            json_build_object(
              'pharmacy_id', ph.id,
              'pharmacy_name', ph.name,
              'pharmacy_address', ph.address,
              'pharmacy_phone', ph.phone,
              'quantity', pp.quantity,
              'price', pp.price
            )
          ) FILTER (WHERE ph.id IS NOT NULL), '[]'
        ) as pharmacies
      FROM products p
      LEFT JOIN pharmacy_products pp ON p.id = pp.product_id
      LEFT JOIN pharmacies ph ON pp.pharmacy_id = ph.id
      GROUP BY p.id, p.name, p.description, p.price, p.category, p.image_url, p.requires_prescription, p.created_at
      ORDER BY p.name
    `;
    
    const result = await pool.query(query);
    
    console.log(`✅ Отримано ${result.rows.length} товарів з бази даних`);
    res.json(result.rows);
    
  } catch (err) {
    console.error('❌ Помилка при отриманні товарів:', err.message);
    res.status(500).json({ 
      error: 'Помилка бази даних',
      details: err.message
    });
  }
});

// Отримати всі категорії
app.get('/api/categories', async (req, res) => {
  try {
    const query = `
      SELECT DISTINCT category 
      FROM products 
      ORDER BY category
    `;
    
    const result = await pool.query(query);
    const categories = result.rows.map(row => row.category);
    
    console.log(`✅ Отримано ${categories.length} категорій`);
    res.json(categories);
    
  } catch (err) {
    console.error('❌ Помилка при отриманні категорій:', err);
    res.status(500).json({ error: err.message });
  }
});

// Створити бронювання
app.post('/api/reservations', async (req, res) => {
  const { product_id, pharmacy_id, user_name, user_phone, user_email, quantity } = req.body;
  
  try {
    // Перевіряємо наявність товару
    const availabilityCheck = await pool.query(
      `SELECT pp.quantity, pp.price, p.name as product_name, ph.name as pharmacy_name, ph.address as pharmacy_address
       FROM pharmacy_products pp
       JOIN products p ON pp.product_id = p.id
       JOIN pharmacies ph ON pp.pharmacy_id = ph.id
       WHERE pp.product_id = $1 AND pp.pharmacy_id = $2`,
      [product_id, pharmacy_id]
    );
    
    if (availabilityCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Товар не знайдено в обраній аптеці' });
    }
    
    const availability = availabilityCheck.rows[0];
    
    if (availability.quantity < quantity) {
      return res.status(400).json({ error: 'Недостатня кількість товару' });
    }
    
    // Генеруємо унікальний код бронювання
    const reservation_code = 'RSV' + Date.now();
    
    // Бронюємо на 24 години
    const reserved_until = new Date(Date.now() + 24 * 60 * 60 * 1000);
    
    // Створюємо бронювання
    const reservationQuery = `
      INSERT INTO reservations 
      (product_id, pharmacy_id, user_name, user_phone, user_email, quantity, reservation_code, reserved_until)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;
    
    const result = await pool.query(reservationQuery, [
      product_id, pharmacy_id, user_name, user_phone, user_email, quantity, 
      reservation_code, reserved_until
    ]);
    
    const reservation = result.rows[0];
    
    // Додаємо інформацію про товар та аптеку до відповіді
    const reservationWithDetails = {
      ...reservation,
      product_name: availability.product_name,
      pharmacy_name: availability.pharmacy_name,
      pharmacy_address: availability.pharmacy_address,
      price: availability.price
    };
    
    console.log('✅ Нове бронювання створено:', reservationWithDetails);
    
    res.json({
      success: true,
      reservation: reservationWithDetails,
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
  console.log(`🔍 Тест підключення до БД: http://localhost:${port}/api/test-db`);
  console.log(`🛍️  Товари: http://localhost:${port}/api/products`);
});