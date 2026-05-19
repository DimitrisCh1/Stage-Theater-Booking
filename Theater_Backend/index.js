const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bcrypt = require('bcryptjs'); 
const jwt = require('jsonwebtoken'); 
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = 'my_super_secret_key_123';

const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'theater_db'
});

db.connect(err => {
    if (err) {
        console.error('Αποτυχία σύνδεσης στη βάση:', err);
        return;
    }
    console.log('ΕΠΙΤΥΧΙΑ: Ο Server συνδέθηκε στη MariaDB!');
});

app.post('/register', async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10); 
        const sql = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";
        
        db.query(sql, [name, email, hashedPassword], (err, result) => {
            if (err) {
                return res.status(500).json({ error: "Το email υπάρχει ήδη ή σφάλμα βάσης" });
            }

            const userId = result.insertId;
            const user = { id: userId, name: name };

            const token = jwt.sign(user, JWT_SECRET, { expiresIn: '1d' });

            res.json({ 
                message: "Εγγραφή επιτυχής!", 
                token: token, 
                user: user 
            });
        });
    } catch (e) {
        res.status(500).json({ error: "Σφάλμα στον server" });
    }
});

app.post('/login', (req, res) => {
    const { email, password } = req.body;
    const sql = "SELECT * FROM users WHERE email = ?";
    db.query(sql, [email], async (err, results) => {
        if (err || results.length === 0) return res.status(401).json({ error: "Ο χρήστης δεν βρέθηκε" });

        const user = results[0];
        const isMatch = await bcrypt.compare(password, user.password); 
        if (!isMatch) return res.status(401).json({ error: "Λάθος κωδικός" });

        const token = jwt.sign({ id: user.id, name: user.name }, JWT_SECRET, { expiresIn: '1d' });
        res.json({ token, user: { id: user.id, name: user.name } });
    });
});

app.get('/events', (req, res) => {
    const sql = "SELECT * FROM events";
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: "Σφάλμα στη βάση" });
        res.json(results);
    });
});

app.get('/user/bookings/:userId', (req, res) => {
    const sql = `
        SELECT b.id, e.title, e.date_time AS event_date, b.seat_number, b.booking_date 
        FROM bookings b
        JOIN events e ON b.event_id = e.id
        WHERE b.user_id = ?
    `;
    db.query(sql, [req.params.userId], (err, results) => {
        if (err) return res.status(500).json({ error: "Σφάλμα στη βάση" });
        res.json(results);
    });
});

app.post('/bookings', (req, res) => {
    const { user_id, event_id, seats } = req.body;
    const sql = "INSERT INTO bookings (user_id, event_id, seat_number) VALUES (?, ?, ?)";
    
    db.query(sql, [user_id, event_id, seats], (err, result) => {
        if (err) return res.status(500).json({ error: "Αποτυχία κράτησης" });
        res.json({ message: "Η κράτηση αποθηκεύτηκε επιτυχώς!", id: result.insertId });
    });
});

app.delete('/bookings/:bookingId', (req, res) => {
    const bookingId = req.params.bookingId;
    const sql = "DELETE FROM bookings WHERE id = ?";
    
    db.query(sql, [bookingId], (err, result) => {
        if (err) return res.status(500).json({ error: "Σφάλμα κατά τη διαγραφή" });
        res.json({ message: "Η κράτηση ακυρώθηκε επιτυχώς!" });
    });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});