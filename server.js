const express = require('express');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Enable CORS for frontend
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  next();
});

// Initialize SQLite Database
const db = new sqlite3.Database('./hotel_booking.db', (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('✓ Connected to SQLite database');
    initializeDatabase();
  }
});

// Initialize Database Tables
function initializeDatabase() {
  db.serialize(() => {
    // Create Rooms Table
    db.run(`
      CREATE TABLE IF NOT EXISTS rooms (
        id TEXT PRIMARY KEY,
        room_number TEXT UNIQUE NOT NULL,
        room_type TEXT NOT NULL,
        price_per_night REAL NOT NULL,
        capacity INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) console.error('Error creating rooms table:', err);
      else console.log('✓ Rooms table ready');
    });

    // Create Bookings Table
    db.run(`
      CREATE TABLE IF NOT EXISTS bookings (
        id TEXT PRIMARY KEY,
        guest_name TEXT NOT NULL,
        guest_email TEXT NOT NULL,
        guest_phone TEXT NOT NULL,
        room_id TEXT NOT NULL,
        check_in_date TEXT NOT NULL,
        check_out_date TEXT NOT NULL,
        num_guests INTEGER NOT NULL,
        status TEXT DEFAULT 'Confirmed',
        booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        total_price REAL,
        FOREIGN KEY (room_id) REFERENCES rooms(id)
      )
    `, (err) => {
      if (err) console.error('Error creating bookings table:', err);
      else console.log('✓ Bookings table ready');
    });
  });
}

// ==================== GET ALL ROOMS ====================
app.get('/api/rooms', (req, res) => {
  db.all('SELECT * FROM rooms ORDER BY room_number', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json(rows || []);
  });
});

// ==================== ADD NEW ROOM ====================
app.post('/api/rooms', (req, res) => {
  const { room_number, room_type, price_per_night, capacity } = req.body;

  // Validation
  if (!room_number || !room_type || !price_per_night || !capacity) {
    return res.status(400).json({ error: 'All fields required' });
  }

  if (price_per_night <= 0 || capacity <= 0) {
    return res.status(400).json({ error: 'Price and capacity must be positive' });
  }

  const roomId = uuidv4();
  db.run(
    'INSERT INTO rooms (id, room_number, room_type, price_per_night, capacity) VALUES (?, ?, ?, ?, ?)',
    [roomId, room_number, room_type, price_per_night, capacity],
    function (err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(400).json({ error: 'Room number already exists' });
        }
        return res.status(500).json({ error: 'Database error' });
      }
      res.status(201).json({ id: roomId, room_number, room_type, price_per_night, capacity });
    }
  );
});

// ==================== CHECK ROOM AVAILABILITY ====================
app.post('/api/check-availability', (req, res) => {
  const { room_id, check_in_date, check_out_date } = req.body;

  if (!room_id || !check_in_date || !check_out_date) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  if (check_in_date >= check_out_date) {
    return res.status(400).json({ error: 'Invalid dates' });
  }

  // Check for overlapping bookings
  db.get(
    `SELECT COUNT(*) as count FROM bookings 
     WHERE room_id = ? AND status = 'Confirmed'
     AND NOT (check_out_date <= ? OR check_in_date >= ?)`,
    [room_id, check_in_date, check_out_date],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json({ available: row.count === 0 });
    }
  );
});

// ==================== GET ALL BOOKINGS ====================
app.get('/api/bookings', (req, res) => {
  db.all(
    `SELECT b.*, r.room_number, r.price_per_night FROM bookings b 
     JOIN rooms r ON b.room_id = r.id 
     ORDER BY b.booking_date DESC`,
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(rows || []);
    }
  );
});

// ==================== CREATE NEW BOOKING ====================
app.post('/api/bookings', (req, res) => {
  const { guest_name, guest_email, guest_phone, room_id, check_in_date, check_out_date, num_guests } = req.body;

  // Validation
  if (!guest_name || !guest_email || !guest_phone || !room_id || !check_in_date || !check_out_date || !num_guests) {
    return res.status(400).json({ error: 'All fields required' });
  }

  // Email validation
  if (!guest_email.includes('@')) {
    return res.status(400).json({ error: 'Invalid email' });
  }

  // Phone validation
  if (guest_phone.length < 10) {
    return res.status(400).json({ error: 'Invalid phone number' });
  }

  if (check_in_date >= check_out_date) {
    return res.status(400).json({ error: 'Check-out must be after check-in' });
  }

  if (num_guests <= 0) {
    return res.status(400).json({ error: 'Invalid number of guests' });
  }

  // Get room details
  db.get('SELECT * FROM rooms WHERE id = ?', [room_id], (err, room) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!room) {
      return res.status(400).json({ error: 'Room not found' });
    }

    // Check capacity
    if (num_guests > room.capacity) {
      return res.status(400).json({ error: `Room capacity is ${room.capacity}` });
    }

    // Check availability
    db.get(
      `SELECT COUNT(*) as count FROM bookings 
       WHERE room_id = ? AND status = 'Confirmed'
       AND NOT (check_out_date <= ? OR check_in_date >= ?)`,
      [room_id, check_in_date, check_out_date],
      (err, row) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }

        if (row.count > 0) {
          return res.status(400).json({ error: 'Room is not available for these dates' });
        }

        // Calculate total price
        const checkIn = new Date(check_in_date);
        const checkOut = new Date(check_out_date);
        const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
        const totalPrice = nights * room.price_per_night;

        // Create booking
        const bookingId = uuidv4();
        db.run(
          `INSERT INTO bookings (id, guest_name, guest_email, guest_phone, room_id, check_in_date, check_out_date, num_guests, total_price) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [bookingId, guest_name, guest_email, guest_phone, room_id, check_in_date, check_out_date, num_guests, totalPrice],
          function (err) {
            if (err) {
              return res.status(500).json({ error: 'Database error' });
            }
            res.status(201).json({
              id: bookingId,
              guest_name,
              room_number: room.room_number,
              check_in_date,
              check_out_date,
              num_guests,
              total_price: totalPrice,
              nights,
              status: 'Confirmed'
            });
          }
        );
      }
    );
  });
});

// ==================== CANCEL BOOKING ====================
app.put('/api/bookings/:id/cancel', (req, res) => {
  const bookingId = req.params.id;

  db.run('UPDATE bookings SET status = ? WHERE id = ?', ['Cancelled', bookingId], function (err) {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }
    res.json({ message: 'Booking cancelled' });
  });
});

// ==================== START SERVER ====================
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║   Hotel Booking System Started!        ║
║   http://localhost:${PORT}               ║
║   Database: hotel_booking.db           ║
╚════════════════════════════════════════╝
  `);
});

// Handle shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down gracefully...');
  db.close();
  process.exit(0);
});
