import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pkg from 'pg';
import multer from 'multer';

dotenv.config();

const { Pool } = pkg;
const app = express();
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

// Настройка CORS
app.use(cors({
  origin: 'http://localhost:5173', // Адрес React приложения
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Подключение к PostgreSQL
const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_DATABASE,
});

// Проверка подключения к БД
pool.query('SELECT NOW()')
  .then(() => console.log('✅ Подключено к PostgreSQL'))
  .catch(err => console.error('❌ Ошибка подключения:', err));

// Создание таблицы, если её нет
const initDB = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS photos (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        image_data TEXT NOT NULL,
        likes INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Таблица photos готова');
  } catch (error) {
    console.error('❌ Ошибка создания таблицы:', error);
  }
};

initDB();

// API Роуты

// Получить все фото
app.get('/api/photos', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM photos ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Ошибка получения фото:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Загрузить фото
app.post('/api/photos', async (req, res) => {
  try {
    const { title, description, image_data } = req.body;

    if (!title || !image_data) {
      return res.status(400).json({ error: 'Название и фото обязательны' });
    }

    const result = await pool.query(
      'INSERT INTO photos (title, description, image_data) VALUES ($1, $2, $3) RETURNING *',
      [title, description || '', image_data]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Ошибка загрузки фото:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Загрузить фото через файл
app.post('/api/photos/upload', upload.single('photo'), async (req, res) => {
  try {
    const { title, description } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'Файл не загружен' });
    }

    if (!title) {
      return res.status(400).json({ error: 'Название обязательно' });
    }

    // Конвертируем файл в base64
    const base64Image = `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;

    const result = await pool.query(
      'INSERT INTO photos (title, description, image_data) VALUES ($1, $2, $3) RETURNING *',
      [title, description || '', base64Image]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Ошибка загрузки файла:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Удалить фото
app.delete('/api/photos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM photos WHERE id = $1', [id]);
    res.json({ message: 'Фото удалено' });
  } catch (error) {
    console.error('Ошибка удаления фото:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Поставить лайк
app.put('/api/photos/:id/like', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'UPDATE photos SET likes = likes + 1 WHERE id = $1 RETURNING *',
      [id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Фото не найдено' });
    }
    
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Ошибка лайка:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
});