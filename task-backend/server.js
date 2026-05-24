const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "http://localhost:3000" } });

app.use(cors());
app.use(express.json());

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10
});

const verifyToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];
    if (!token) return res.status(401).json({ error: "Access Denied." });
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch (err) {
        res.status(403).json({ error: "Invalid token." });
    }
};

// --- AUTH ROUTING INTERFACES ---
app.post('/api/auth/register', async (req, res) => {
    const { email, password, isAdmin } = req.body;
    try {
        const [existing] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (existing.length > 0) return res.status(400).json({ error: "Email already exists." });

        const hashedPass = await bcrypt.hash(password, 10);
        await db.query('INSERT INTO users (email, password, isAdmin) VALUES (?, ?, ?)', [email, hashedPass, isAdmin || false]);
        res.status(201).json({ msg: "User registered successfully!" });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) return res.status(400).json({ error: "User parameters not found." });

        const user = users[0];
        const validPass = await bcrypt.compare(password, user.password);
        if (!validPass) return res.status(400).json({ error: "Invalid password credentials." });

        const token = jwt.sign({ id: user.id, email: user.email, isAdmin: user.isAdmin }, process.env.JWT_SECRET, { expiresIn: '2h' });
        res.json({ token, email: user.email, role: user.isAdmin ? 'Admin' : 'User' });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/auth/forgot-password', async (req, res) => {
    const { email, newPassword } = req.body;
    try {
        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) return res.status(404).json({ error: "User account identity does not exist." });

        const hashedPass = await bcrypt.hash(newPassword, 10);
        await db.query('UPDATE users SET password = ? WHERE email = ?', [hashedPass, email]);
        res.json({ msg: "Password recovery overwrite complete!" });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// --- TASK DATA CRUD MANAGEMENT ---
app.get('/api/tasks', verifyToken, async (req, res) => {
    try {
        let query = 'SELECT t.*, u.email FROM tasks t JOIN users u ON t.user_id = u.id ';
        let params = [];
        
        if (!req.user.isAdmin) {
            query += 'WHERE t.user_id = ? ';
            params.push(req.user.id);
        }
        query += 'ORDER BY t.createdAt DESC';
        
        const [rows] = await db.query(query, params);
        res.json(rows);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/tasks', verifyToken, async (req, res) => {
    const { title } = req.body;
    try {
        const [result] = await db.query('INSERT INTO tasks (user_id, title) VALUES (?, ?)', [req.user.id, title]);
        io.emit('taskChange'); 
        res.status(201).json({ id: result.insertId, title, completed: false });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/tasks/:id', verifyToken, async (req, res) => {
    try {
        await db.query('UPDATE tasks SET completed = NOT completed WHERE id = ?', [req.params.id]);
        io.emit('taskChange');
        res.json({ msg: "Task updated completed flag." });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/tasks/:id', verifyToken, async (req, res) => {
    try {
        await db.query('DELETE FROM tasks WHERE id = ?', [req.params.id]);
        io.emit('taskChange');
        res.json({ msg: "Task deleted cleanly." });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

io.on('connection', (socket) => { console.log('WebSocket interface syncing channel opened:', socket.id); });

const PORT = process.env.PORT || 8080;
server.listen(PORT, '0.0.0.0', () => console.log(`🚀 Core System Backend active on port ${PORT}`));