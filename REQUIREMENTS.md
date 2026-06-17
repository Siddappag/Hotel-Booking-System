# Hotel Booking System - Requirements Document

## Project Overview
Build a Hotel Booking System that allows users to manage rooms and make bookings with proper validation to prevent double booking.

---

## Functional Requirements

### 1. Room Management
- **Add Rooms**
  - Admin should be able to add new rooms to the system
  - Each room must have: Room ID, Room Number, Room Type, Price per Night, Total Capacity
  - Room types: Single, Double, Suite, Deluxe

- **View Rooms**
  - Display all available rooms with details
  - Show room availability status
  - Display room price and capacity

### 2. Booking System
- **Make a Booking**
  - Users can book available rooms
  - Input required: Guest Name, Email, Phone, Room ID, Check-in Date, Check-out Date, Number of Guests
  - System should validate room capacity against number of guests
  - Generate booking confirmation with booking ID

### 3. Double Booking Prevention
- **Validation Rules**
  - Check if room is available for requested dates
  - Prevent overlapping bookings for the same room
  - Display error message if room is not available
  - Suggest alternative rooms if available

### 4. Booking Storage
- **Store Booking Details**
  - Persist booking information to database/storage
  - Store: Booking ID, Guest Details, Room ID, Check-in/Check-out Dates, Status, Booking Date
  - Support booking status: Confirmed, Cancelled, Completed

### 5. Booking History
- **View Booking History**
  - Display all bookings in chronological order
  - Show guest information and room details
  - Show booking status
  - Filter bookings by date range or guest name (optional)
  - Option to cancel bookings (soft delete)

---

## Non-Functional Requirements

### Performance
- System should respond within 2 seconds
- Support at least 100 concurrent users

### Usability
- User-friendly interface
- Clear navigation
- Responsive design (works on desktop and tablet)

### Reliability
- Data persistence
- Proper error handling
- Input validation

### Security
- Email validation
- Phone number validation
- Safe data storage

---

## Technical Specifications

### Technology Stack (Proposed)
- **Frontend:** HTML5, CSS3, JavaScript (Vanilla JS)
- **Backend:** Node.js with Express.js
- **Database:** SQLite3 (lightweight, file-based)
- **Storage Format:** JSON/SQL
- **Deployment:** Local/Cloud

### Assumptions Made
1. Admin access to add rooms (no separate admin login required for MVP)
2. Bookings are for consecutive dates (check-in and check-out dates)
3. Date format: YYYY-MM-DD
4. No payment processing required (scope limited)
5. No multi-currency support
6. Single property/hotel (not multi-property)
7. Business hours: Bookings can be made 24/7
8. Cancellation allowed anytime (no cancellation fees)

---

## Use Cases

### Use Case 1: Add a Room
**Actor:** Admin
**Steps:**
1. Access room management section
2. Click "Add Room"
3. Enter room details (type, price, capacity)
4. Submit form
5. Confirmation message displayed

### Use Case 2: Book a Room
**Actor:** Guest
**Steps:**
1. View available rooms
2. Select room and dates
3. Enter guest details
4. Submit booking
5. Receive confirmation with booking ID

### Use Case 3: Prevent Double Booking
**Actor:** System
**Steps:**
1. Guest attempts to book room for dates X to Y
2. System checks existing bookings
3. If conflict found, show error and suggest alternatives
4. If available, proceed with booking

### Use Case 4: View Booking History
**Actor:** Admin/User
**Steps:**
1. Access booking history
2. View all bookings with details
3. Option to search or filter
4. Option to cancel bookings

---

## Success Criteria
- ✓ All functional requirements implemented
- ✓ No double bookings occur
- ✓ All data persists across sessions
- ✓ User can complete booking flow in under 5 steps
- ✓ Proper error messages for validation failures
- ✓ Clean, organized code
- ✓ Comprehensive README

