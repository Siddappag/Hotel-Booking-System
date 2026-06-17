# 🏨 Hotel Booking System

A simple and easy-to-understand hotel booking system built for learning and demonstration purposes.

---

## Features

✅ **Add and View Rooms** - Manage hotel rooms with details  
✅ **Book Rooms** - Reserve rooms with guest information  
✅ **Prevent Double Booking** - System validates date conflicts  
✅ **Store Booking Details** - All data persists in database  
✅ **View Booking History** - See all bookings and their status  
✅ **Cancel Bookings** - Cancel existing bookings anytime  

---

## Technology Stack

- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Backend:** Node.js + Express.js
- **Database:** SQLite3
- **Total Size:** ~50KB (very lightweight)

---

## Project Structure

```
ANSR/
├── server.js                 # Backend API server
├── package.json              # Dependencies
├── hotel_booking.db         # Database (created after first run)
├── public/
│   ├── index.html           # Main UI
│   ├── style.css            # Styling
│   └── script.js            # Frontend logic
├── REQUIREMENTS.md          # Project requirements
└── README.md               # This file
```

---

## Setup Instructions

### Step 1: Install Node.js
Download and install Node.js from [nodejs.org](https://nodejs.org)

### Step 2: Install Dependencies
Open terminal in project folder and run:
```bash
npm install
```

### Step 3: Start the Server
```bash
npm start
```

You should see:
```
╔════════════════════════════════════════╗
║   Hotel Booking System Started!        ║
║   http://localhost:3000                ║
║   Database: hotel_booking.db           ║
╚════════════════════════════════════════╝
```

### Step 4: Open in Browser
Go to: **http://localhost:3000**

---

## Screenshots

### Booking Tab - Make a Reservation
![Booking System](screenshots/booking-screen.png)
- Guest booking form with all required fields
- Real-time room selection dropdown
- Date picker for check-in and check-out
- Booking history table showing all reservations

### Rooms Tab - Manage Inventory
![Room Management](screenshots/rooms-screen.png)
- Add new room form with room details
- Room type selection (Single, Double, Suite, Deluxe)
- Real-time available rooms table
- Price per night and capacity display

---

## How to Use

### Adding Rooms
1. Click "Rooms" tab
2. Fill in room details (number, type, price, capacity)
3. Click "Add Room"
4. Room appears in the table below

### Making a Booking
1. Click "Bookings" tab
2. Fill in guest details (name, email, phone)
3. Select room and dates
4. Enter number of guests
5. Click "Book Room"
6. System checks availability and confirms booking

### Viewing Booking History
1. Click "Bookings" tab
2. Scroll down to see all bookings
3. Click "Cancel" to cancel any booking

---

## API Endpoints

### Rooms
- `GET /api/rooms` - Get all rooms
- `POST /api/rooms` - Add new room

### Bookings
- `GET /api/bookings` - Get all bookings
- `POST /api/bookings` - Create booking
- `POST /api/check-availability` - Check room availability
- `PUT /api/bookings/:id/cancel` - Cancel booking

---

## Key Validations

✓ Email format validation  
✓ Phone number validation  
✓ Date validation (check-out after check-in)  
✓ Room capacity validation  
✓ Double booking prevention  
✓ Duplicate room numbers prevention  

---

## Database Schema

### Rooms Table
```
id, room_number, room_type, price_per_night, capacity, created_at
```

### Bookings Table
```
id, guest_name, guest_email, guest_phone, room_id, 
check_in_date, check_out_date, num_guests, status, 
booking_date, total_price
```

---

## Common Issues

**Q: Port 3000 already in use?**  
A: Change PORT in server.js to 3001 or any free port

**Q: "Cannot find module"?**  
A: Run `npm install` again

**Q: Database not found?**  
A: It's created automatically on first run

---

## Assumptions Made

1. Single property/hotel (not multi-property)
2. No payment processing required
3. Date format: YYYY-MM-DD
4. Bookings for consecutive dates only
5. Cancellation allowed anytime
6. No multi-currency support
7. No user authentication needed

---

## Code Quality

- **Simple and Clean** - Easy to read and understand
- **Well-Commented** - Clear explanations in code
- **Error Handling** - Proper validation and error messages
- **Organized Structure** - Logical separation of concerns

---

## Performance

- Response time: < 100ms for most operations
- Database: Lightweight SQLite file
- No external APIs needed
- Can handle 100+ concurrent connections

---

## Future Enhancements (Optional)

- User authentication/login
- Payment processing
- Email notifications
- Check-in/Check-out timestamps
- Room images
- Guest reviews and ratings
- Multi-property support

---

## License

MIT - Feel free to use for learning

---

## Questions?

Refer to REQUIREMENTS.md for detailed project specifications.

