import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pkg from 'pg';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();

const { Pool } = pkg;
const app = express();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

app.use(cors({
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_DATABASE,
});

// Middleware для проверки JWT
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access denied' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Инициализация БД
const initDB = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        avatar_url TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS photos (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        image_data TEXT NOT NULL,
        likes INTEGER DEFAULT 0,
        user_id INTEGER REFERENCES users(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS likes (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        photo_id INTEGER REFERENCES photos(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, photo_id)
      )
    `);

    console.log('✅ База данных готова');
  } catch (error) {
    console.error('❌ Ошибка инициализации БД:', error);
  }
};

initDB();

// ============ АВТОРИЗАЦИЯ ============

// Регистрация
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Все поля обязательны' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Пароль должен быть минимум 6 символов' });
    }

    const existingUser = await pool.query(
      'SELECT * FROM users WHERE username = $1 OR email = $2',
      [username, email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ error: 'Пользователь или email уже существует' });
    }

    const password_hash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING id, username, email, created_at',
      [username, email, password_hash]
    );

    const user = result.rows[0];
    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '24h' });

    res.status(201).json({ user, token });
  } catch (error) {
    console.error('Ошибка регистрации:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Вход
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Логин и пароль обязательны' });
    }

    const result = await pool.query(
      'SELECT * FROM users WHERE username = $1 OR email = $1',
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Неверный логин или пароль' });
    }

    const user = result.rows[0];
    const validPassword = await bcrypt.compare(password, user.password_hash);

    if (!validPassword) {
      return res.status(401).json({ error: 'Неверный логин или пароль' });
    }

    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '24h' });

    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar_url: user.avatar_url,
        created_at: user.created_at
      },
      token
    });
  } catch (error) {
    console.error('Ошибка входа:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Получить профиль
app.get('/api/auth/profile', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const userResult = await pool.query(
      'SELECT id, username, email, avatar_url, created_at FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    const photosCount = await pool.query(
      'SELECT COUNT(*) FROM photos WHERE user_id = $1',
      [userId]
    );

    const totalLikesResult = await pool.query(
      'SELECT COALESCE(SUM(likes), 0) as total_likes FROM photos WHERE user_id = $1',
      [userId]
    );

    const givenLikesResult = await pool.query(
      'SELECT COUNT(*) as given_likes FROM likes WHERE user_id = $1',
      [userId]
    );

    res.json({
      ...userResult.rows[0],
      photos_count: parseInt(photosCount.rows[0].count),
      total_likes: parseInt(totalLikesResult.rows[0].total_likes),
      given_likes: parseInt(givenLikesResult.rows[0].given_likes)
    });
  } catch (error) {
    console.error('Ошибка получения профиля:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// ============ ФОТОГРАФИИ ============

// Получить все фото
app.get('/api/photos', async (req, res) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    let userId = null;
    
    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET);
        userId = decoded.id;
      } catch (err) {
        // Токен невалидный
      }
    }

    let query = `SELECT p.*, u.username, u.avatar_url`;
    
    if (userId) {
      query += `, EXISTS(SELECT 1 FROM likes WHERE photo_id = p.id AND user_id = $1) as user_liked`;
    }
    
    query += ` FROM photos p JOIN users u ON p.user_id = u.id ORDER BY p.created_at DESC`;
    
    const result = userId 
      ? await pool.query(query, [userId])
      : await pool.query(query);
    
    res.json(result.rows);
  } catch (error) {
    console.error('Ошибка получения фото:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});
// Обновить аватар
app.put('/api/auth/avatar', authenticateToken, async (req, res) => {
  try {
    const { avatar_url } = req.body;
    const userId = req.user.id;

    if (!avatar_url) {
      return res.status(400).json({ error: 'URL аватара обязателен' });
    }

    const result = await pool.query(
      'UPDATE users SET avatar_url = $1 WHERE id = $2 RETURNING id, username, email, avatar_url, created_at',
      [avatar_url, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Ошибка обновления аватара:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});
// Загрузить фото
app.post('/api/photos', authenticateToken, async (req, res) => {
  try {
    const { title, description, image_data } = req.body;

    if (!title || !image_data) {
      return res.status(400).json({ error: 'Название и фото обязательны' });
    }

    const result = await pool.query(
      'INSERT INTO photos (title, description, image_data, user_id) VALUES ($1, $2, $3, $4) RETURNING *',
      [title, description || '', image_data, req.user.id]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Ошибка загрузки фото:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Удалить фото
app.delete('/api/photos/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    const photo = await pool.query('SELECT * FROM photos WHERE id = $1 AND user_id = $2', [id, req.user.id]);
    
    if (photo.rows.length === 0) {
      return res.status(403).json({ error: 'Нет прав на удаление' });
    }

    await pool.query('DELETE FROM photos WHERE id = $1', [id]);
    res.json({ message: 'Фото удалено' });
  } catch (error) {
    console.error('Ошибка удаления фото:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Лайк/анлайк фото
app.put('/api/photos/:id/like', authenticateToken, async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { id } = req.params;
    const userId = req.user.id;

    await client.query('BEGIN');

    const existingLike = await client.query(
      'SELECT * FROM likes WHERE user_id = $1 AND photo_id = $2',
      [userId, id]
    );

    if (existingLike.rows.length > 0) {
      await client.query(
        'DELETE FROM likes WHERE user_id = $1 AND photo_id = $2',
        [userId, id]
      );
      await client.query(
        'UPDATE photos SET likes = likes - 1 WHERE id = $1',
        [id]
      );
    } else {
      await client.query(
        'INSERT INTO likes (user_id, photo_id) VALUES ($1, $2)',
        [userId, id]
      );
      await client.query(
        'UPDATE photos SET likes = likes + 1 WHERE id = $1',
        [id]
      );
    }

    await client.query('COMMIT');

    const result = await client.query(
      `SELECT p.*, u.username, u.avatar_url,
       EXISTS(SELECT 1 FROM likes WHERE photo_id = p.id AND user_id = $1) as user_liked
       FROM photos p 
       JOIN users u ON p.user_id = u.id 
       WHERE p.id = $2`,
      [userId, id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Ошибка лайка:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  } finally {
    client.release();
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на http://localhost:${PORT}`);
});