const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const pool = require('./config/database');
const { requireAuth, requireGuest } = require('./middleware/auth');

const app = express();
const serverPort = process.env.PORT || 8000;

// Middleware
app.use(bodyParser.urlencoded({extended: true}));
app.use(express.json());
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));
app.use(express.static('public'));

// Session middleware
app.use(session({
    secret: 'your-secret-key-change-this-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// Set EJS as the view engine (legacy - kept for compatibility)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Make user data available to all views
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
});

// Authentication Routes
app.get('/signup', requireGuest, (req, res) => {
    res.render('signup');
});

app.post('/signup', requireGuest, async (req, res) => {
    const { user_id, name, password, confirmPassword } = req.body;
    
    // Validate input
    if (password !== confirmPassword) {
        return res.render('signup', { error: 'Passwords do not match' });
    }
    
    if (password.length < 6) {
        return res.render('signup', { error: 'Password must be at least 6 characters long' });
    }
    
    try {
        // Check if user already exists
        const existingUser = await pool.query('SELECT user_id FROM users WHERE user_id = $1', [user_id]);
        
        if (existingUser.rows.length > 0) {
            return res.render('signup', { error: 'User ID already taken. Please choose a different one.' });
        }
        
        // Hash password and create user
        const hashedPassword = await bcrypt.hash(password, 10);
        await pool.query(
            'INSERT INTO users (user_id, password, name) VALUES ($1, $2, $3)',
            [user_id, hashedPassword, name]
        );
        
        res.redirect('/signin?message=Account created successfully! Please sign in.');
    } catch (error) {
        console.error('Signup error:', error);
        res.render('signup', { error: 'An error occurred during signup. Please try again.' });
    }
});

app.get('/signin', requireGuest, (req, res) => {
    const message = req.query.message;
    res.render('signin', { message });
});

app.post('/signin', requireGuest, async (req, res) => {
    const { user_id, password } = req.body;
    
    try {
        // Find user by user_id
        const result = await pool.query('SELECT * FROM users WHERE user_id = $1', [user_id]);
        
        if (result.rows.length === 0) {
            return res.render('signin', { error: 'Invalid user ID or password' });
        }
        
        const user = result.rows[0];
        
        // Check password
        const isValidPassword = await bcrypt.compare(password, user.password);
        
        if (!isValidPassword) {
            return res.render('signin', { error: 'Invalid user ID or password' });
        }
        
        // Set session
        req.session.userId = user.user_id;
        req.session.user = {
            user_id: user.user_id,
            name: user.name
        };
        
        res.redirect('/');
    } catch (error) {
        console.error('Signin error:', error);
        res.render('signin', { error: 'An error occurred during signin. Please try again.' });
    }
});

app.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout error:', err);
        }
        res.redirect('/signin');
    });
});

// -----------------------------
// JSON API ROUTES FOR REACT APP
// -----------------------------

// Helper auth middleware for API responses
function apiRequireAuth(req, res, next) {
    if (req.session && req.session.userId) {
        return next();
    }
    return res.status(401).json({ error: 'Unauthorized' });
}

// Current user
app.get('/api/me', (req, res) => {
    if (req.session && req.session.user) {
        return res.json({ user: req.session.user });
    }
    return res.json({ user: null });
});

// Signup
app.post('/api/signup', async (req, res) => {
    const { user_id, name, password } = req.body;
    if (!user_id || !name || !password) {
        return res.status(400).json({ error: 'Missing required fields' });
    }
    if (password.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }
    try {
        const existingUser = await pool.query('SELECT user_id FROM users WHERE user_id = $1', [user_id]);
        if (existingUser.rows.length > 0) {
            return res.status(409).json({ error: 'User ID already taken' });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        await pool.query('INSERT INTO users (user_id, password, name) VALUES ($1, $2, $3)', [user_id, hashedPassword, name]);
        return res.status(201).json({ message: 'Account created. Please sign in.' });
    } catch (error) {
        console.error('API Signup error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});

// Signin
app.post('/api/signin', async (req, res) => {
    const { user_id, password } = req.body;
    if (!user_id || !password) {
        return res.status(400).json({ error: 'Missing credentials' });
    }
    try {
        const result = await pool.query('SELECT * FROM users WHERE user_id = $1', [user_id]);
        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Invalid user ID or password' });
        }
        const user = result.rows[0];
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid user ID or password' });
        }
        req.session.userId = user.user_id;
        req.session.user = { user_id: user.user_id, name: user.name };
        return res.json({ user: req.session.user });
    } catch (error) {
        console.error('API Signin error:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});

// Logout
app.post('/api/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('API Logout error:', err);
            return res.status(500).json({ error: 'Failed to logout' });
        }
        res.clearCookie('connect.sid');
        return res.json({ message: 'Logged out' });
    });
});

// Fetch posts
app.get('/api/posts', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM blogs ORDER BY date_created DESC');
        return res.json({ posts: result.rows });
    } catch (error) {
        console.error('API Error fetching posts:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});

// Create post
app.post('/api/posts', apiRequireAuth, async (req, res) => {
    const { title, body } = req.body;
    if (!title || !body) {
        return res.status(400).json({ error: 'Title and body are required' });
    }
    const userId = req.session.userId;
    const userName = req.session.user.name;
    try {
        const insert = await pool.query(
            'INSERT INTO blogs (creator_name, creator_user_id, title, body) VALUES ($1, $2, $3, $4) RETURNING *',
            [userName, userId, title, body]
        );
        return res.status(201).json({ post: insert.rows[0] });
    } catch (error) {
        console.error('API Error creating post:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});

// Update post
app.put('/api/posts/:id', apiRequireAuth, async (req, res) => {
    const postId = req.params.id;
    const { title, body } = req.body;
    const userId = req.session.userId;
    try {
        const result = await pool.query(
            'UPDATE blogs SET title = $1, body = $2, date_updated = CURRENT_TIMESTAMP WHERE blog_id = $3 AND creator_user_id = $4 RETURNING *',
            [title, body, postId, userId]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Post not found or not authorized' });
        }
        return res.json({ post: result.rows[0] });
    } catch (error) {
        console.error('API Error updating post:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});

// Delete post
app.delete('/api/posts/:id', apiRequireAuth, async (req, res) => {
    const postId = req.params.id;
    const userId = req.session.userId;
    try {
        const result = await pool.query('DELETE FROM blogs WHERE blog_id = $1 AND creator_user_id = $2', [postId, userId]);
        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Post not found or not authorized' });
        }
        return res.json({ success: true });
    } catch (error) {
        console.error('API Error deleting post:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
});

// (My posts endpoint removed as bonus feature is not required)

// Main Routes
app.get('/', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM blogs ORDER BY date_created DESC'
        );
        res.render('index', { posts: result.rows });
    } catch (error) {
        console.error('Error fetching posts:', error);
        res.render('index', { posts: [], error: 'Error loading posts' });
    }
});

app.post('/posts', requireAuth, async (req, res) => {
    const { title, content } = req.body;
    const userId = req.session.userId;
    const userName = req.session.user.name;
    
    try {
        await pool.query(
            'INSERT INTO blogs (creator_name, creator_user_id, title, body) VALUES ($1, $2, $3, $4)',
            [userName, userId, title, content]
        );
        res.redirect('/');
    } catch (error) {
        console.error('Error creating post:', error);
        res.redirect('/?error=Error creating post');
    }
});

app.get('/posts/:id/edit', requireAuth, async (req, res) => {
    const postId = req.params.id;
    const userId = req.session.userId;
    
    try {
        const result = await pool.query(
            'SELECT * FROM blogs WHERE blog_id = $1 AND creator_user_id = $2',
            [postId, userId]
        );
        
        if (result.rows.length === 0) {
            return res.redirect('/?error=Post not found or you do not have permission to edit it');
        }
        
        res.render('edit', { post: result.rows[0] });
    } catch (error) {
        console.error('Error fetching post for edit:', error);
        res.redirect('/?error=Error loading post');
    }
});

app.post('/posts/:id/edit', requireAuth, async (req, res) => {
    const postId = req.params.id;
    const { title, content } = req.body;
    const userId = req.session.userId;
    
    try {
        const result = await pool.query(
            'UPDATE blogs SET title = $1, body = $2, date_updated = CURRENT_TIMESTAMP WHERE blog_id = $3 AND creator_user_id = $4',
            [title, content, postId, userId]
        );
        
        if (result.rowCount === 0) {
            return res.redirect('/?error=Post not found or you do not have permission to edit it');
        }
        
        res.redirect('/');
    } catch (error) {
        console.error('Error updating post:', error);
        res.redirect('/?error=Error updating post');
    }
});

app.post('/posts/:id/delete', requireAuth, async (req, res) => {
    const postId = req.params.id;
    const userId = req.session.userId;
    
    try {
        const result = await pool.query(
            'DELETE FROM blogs WHERE blog_id = $1 AND creator_user_id = $2',
            [postId, userId]
        );
        
        if (result.rowCount === 0) {
            return res.redirect('/?error=Post not found or you do not have permission to delete it');
        }
        
        res.redirect('/');
    } catch (error) {
        console.error('Error deleting post:', error);
        res.redirect('/?error=Error deleting post');
    }
});

app.listen(serverPort, function() {
    console.log('Server is running on http://localhost:' + serverPort);
});

// Serve React build in production (single-port deployment)
const clientDistPath = path.join(__dirname, 'client', 'dist');
app.use(express.static(clientDistPath));
// Fallback to index.html for non-API routes
app.get(/^(?!\/api).*/, (req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
});
