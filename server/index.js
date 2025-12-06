const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MySQL Connection
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'liteblog'
});

db.connect((err) => {
  if (err) {
    console.error('Database connection failed:', err);
    return;
  }
  console.log('Connected to MySQL database');
});

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Auth Routes
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if user already exists
    const [existingUsers] = await db.promise().query(
      'SELECT * FROM users WHERE email = ? OR username = ?',
      [email, username]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert new user
    const [result] = await db.promise().query(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
      [username, email, hashedPassword]
    );

    const token = jwt.sign(
      { id: result.insertId, username, email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: { id: result.insertId, username, email }
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const [users] = await db.promise().query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = users[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, email: user.email },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, username: user.username, email: user.email }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Blog Routes
app.get('/api/blogs', async (req, res) => {
  try {
    const [blogs] = await db.promise().query(`
      SELECT 
        b.*,
        u.username as author_name,
        COUNT(DISTINCT l.id) as like_count,
        COUNT(DISTINCT c.id) as comment_count
      FROM blogs b
      LEFT JOIN users u ON b.user_id = u.id
      LEFT JOIN likes l ON b.id = l.blog_id
      LEFT JOIN comments c ON b.id = c.blog_id
      GROUP BY b.id
      ORDER BY b.created_at DESC
    `);

    res.json(blogs);
  } catch (error) {
    console.error('Get blogs error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/blogs/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const [blogs] = await db.promise().query(`
      SELECT 
        b.*,
        u.username as author_name,
        COUNT(DISTINCT l.id) as like_count
      FROM blogs b
      LEFT JOIN users u ON b.user_id = u.id
      LEFT JOIN likes l ON b.id = l.blog_id
      WHERE b.id = ?
      GROUP BY b.id
    `, [id]);

    if (blogs.length === 0) {
      return res.status(404).json({ error: 'Blog not found' });
    }

    res.json(blogs[0]);
  } catch (error) {
    console.error('Get blog error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/blogs', authenticateToken, async (req, res) => {
  try {
    const { title, content } = req.body;
    const userId = req.user.id;

    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required' });
    }

    const [result] = await db.promise().query(
      'INSERT INTO blogs (title, content, user_id) VALUES (?, ?, ?)',
      [title, content, userId]
    );

    const [newBlog] = await db.promise().query(`
      SELECT 
        b.*,
        u.username as author_name,
        0 as like_count,
        0 as comment_count
      FROM blogs b
      LEFT JOIN users u ON b.user_id = u.id
      WHERE b.id = ?
    `, [result.insertId]);

    res.status(201).json(newBlog[0]);
  } catch (error) {
    console.error('Create blog error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.put('/api/blogs/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;
    const userId = req.user.id;

    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required' });
    }

    // Check if blog exists and user is the owner
    const [blogs] = await db.promise().query(
      'SELECT * FROM blogs WHERE id = ?',
      [id]
    );

    if (blogs.length === 0) {
      return res.status(404).json({ error: 'Blog not found' });
    }

    if (blogs[0].user_id !== userId) {
      return res.status(403).json({ error: 'You can only edit your own blogs' });
    }

    await db.promise().query(
      'UPDATE blogs SET title = ?, content = ?, updated_at = NOW() WHERE id = ?',
      [title, content, id]
    );

    const [updatedBlog] = await db.promise().query(`
      SELECT 
        b.*,
        u.username as author_name,
        COUNT(DISTINCT l.id) as like_count,
        COUNT(DISTINCT c.id) as comment_count
      FROM blogs b
      LEFT JOIN users u ON b.user_id = u.id
      LEFT JOIN likes l ON b.id = l.blog_id
      LEFT JOIN comments c ON b.id = c.blog_id
      WHERE b.id = ?
      GROUP BY b.id
    `, [id]);

    res.json(updatedBlog[0]);
  } catch (error) {
    console.error('Update blog error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.delete('/api/blogs/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check if blog exists and user is the owner
    const [blogs] = await db.promise().query(
      'SELECT * FROM blogs WHERE id = ?',
      [id]
    );

    if (blogs.length === 0) {
      return res.status(404).json({ error: 'Blog not found' });
    }

    if (blogs[0].user_id !== userId) {
      return res.status(403).json({ error: 'You can only delete your own blogs' });
    }

    // Delete related likes and comments first
    await db.promise().query('DELETE FROM likes WHERE blog_id = ?', [id]);
    await db.promise().query('DELETE FROM comments WHERE blog_id = ?', [id]);
    await db.promise().query('DELETE FROM blogs WHERE id = ?', [id]);

    res.json({ message: 'Blog deleted successfully' });
  } catch (error) {
    console.error('Delete blog error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Like Routes
app.post('/api/blogs/:id/like', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check if already liked
    const [existingLikes] = await db.promise().query(
      'SELECT * FROM likes WHERE blog_id = ? AND user_id = ?',
      [id, userId]
    );

    if (existingLikes.length > 0) {
      // Unlike
      await db.promise().query(
        'DELETE FROM likes WHERE blog_id = ? AND user_id = ?',
        [id, userId]
      );
      return res.json({ message: 'Unliked', liked: false });
    } else {
      // Like
      await db.promise().query(
        'INSERT INTO likes (blog_id, user_id) VALUES (?, ?)',
        [id, userId]
      );
      return res.json({ message: 'Liked', liked: true });
    }
  } catch (error) {
    console.error('Like error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/blogs/:id/like-status', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const [likes] = await db.promise().query(
      'SELECT * FROM likes WHERE blog_id = ? AND user_id = ?',
      [id, userId]
    );

    res.json({ liked: likes.length > 0 });
  } catch (error) {
    console.error('Like status error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Comment Routes
app.get('/api/blogs/:id/comments', async (req, res) => {
  try {
    const { id } = req.params;

    const [comments] = await db.promise().query(`
      SELECT 
        c.*,
        u.username as author_name
      FROM comments c
      LEFT JOIN users u ON c.user_id = u.id
      WHERE c.blog_id = ?
      ORDER BY c.created_at DESC
    `, [id]);

    res.json(comments);
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/blogs/:id/comments', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const userId = req.user.id;

    if (!content) {
      return res.status(400).json({ error: 'Comment content is required' });
    }

    const [result] = await db.promise().query(
      'INSERT INTO comments (blog_id, user_id, content) VALUES (?, ?, ?)',
      [id, userId, content]
    );

    const [newComment] = await db.promise().query(`
      SELECT 
        c.*,
        u.username as author_name
      FROM comments c
      LEFT JOIN users u ON c.user_id = u.id
      WHERE c.id = ?
    `, [result.insertId]);

    res.status(201).json(newComment[0]);
  } catch (error) {
    console.error('Create comment error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

