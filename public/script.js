// ==================== API BASE URL ====================
const API_URL = 'http://localhost:3000/api';

// ==================== TAB SWITCHING ====================
function switchTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected tab
    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');

    // Load data when switching to bookings tab
    if (tabName === 'bookings') {
        loadBookings();
    } else if (tabName === 'rooms') {
        loadRooms();
    }
}

// ==================== ROOM FUNCTIONS ====================
function loadRooms() {
    fetch(`${API_URL}/rooms`)
        .then(res => res.json())
        .then(rooms => {
            displayRooms(rooms);
            populateRoomSelect(rooms);
        })
        .catch(err => {
            console.error('Error loading rooms:', err);
            showMessage('addRoomMessage', 'Error loading rooms', 'error');
        });
}

function displayRooms(rooms) {
    const tbody = document.querySelector('#roomsTable tbody');
    
    if (rooms.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="text-center">No rooms added yet</td></tr>';
        return;
    }

    tbody.innerHTML = rooms.map(room => `
        <tr>
            <td>${room.room_number}</td>
            <td>${room.room_type}</td>
            <td>$${parseFloat(room.price_per_night).toFixed(2)}</td>
            <td>${room.capacity} persons</td>
        </tr>
    `).join('');
}

function populateRoomSelect(rooms) {
    const select = document.getElementById('bookingRoomId');
    const currentValue = select.value;
    
    select.innerHTML = '<option value="">Select Room</option>';
    
    rooms.forEach(room => {
        const option = document.createElement('option');
        option.value = room.id;
        option.text = `${room.room_number} - ${room.room_type} ($${room.price_per_night}/night)`;
        select.appendChild(option);
    });
    
    if (currentValue) select.value = currentValue;
}

document.getElementById('addRoomForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const roomData = {
        room_number: document.getElementById('roomNumber').value,
        room_type: document.getElementById('roomType').value,
        price_per_night: parseFloat(document.getElementById('pricePerNight').value),
        capacity: parseInt(document.getElementById('capacity').value)
    };

    fetch(`${API_URL}/rooms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(roomData)
    })
    .then(res => res.json())
    .then(data => {
        if (data.error) {
            showMessage('addRoomMessage', data.error, 'error');
        } else {
            showMessage('addRoomMessage', 'Room added successfully!', 'success');
            document.getElementById('addRoomForm').reset();
            loadRooms();
        }
    })
    .catch(err => {
        console.error('Error adding room:', err);
        showMessage('addRoomMessage', 'Error adding room', 'error');
    });
});

// ==================== BOOKING FUNCTIONS ====================
function loadBookings() {
    fetch(`${API_URL}/bookings`)
        .then(res => res.json())
        .then(bookings => displayBookings(bookings))
        .catch(err => {
            console.error('Error loading bookings:', err);
            showMessage('bookingMessage', 'Error loading bookings', 'error');
        });
}

function displayBookings(bookings) {
    const tbody = document.querySelector('#bookingsTable tbody');

    if (bookings.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No bookings yet</td></tr>';
        return;
    }

    tbody.innerHTML = bookings.map(booking => `
        <tr>
            <td>${booking.guest_name}</td>
            <td>${booking.room_number}</td>
            <td>${booking.check_in_date}</td>
            <td>${booking.check_out_date}</td>
            <td><span style="color: ${booking.status === 'Confirmed' ? 'green' : 'red'}">${booking.status}</span></td>
            <td>$${parseFloat(booking.total_price).toFixed(2)}</td>
            <td>
                ${booking.status === 'Confirmed' ? 
                    `<button class="btn btn-danger" onclick="cancelBooking('${booking.id}')">Cancel</button>` 
                    : '-'
                }
            </td>
        </tr>
    `).join('');
}

document.getElementById('bookingForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const checkIn = new Date(document.getElementById('checkInDate').value);
    const checkOut = new Date(document.getElementById('checkOutDate').value);

    // Validation
    if (checkIn >= checkOut) {
        showMessage('bookingMessage', 'Check-out date must be after check-in date', 'error');
        return;
    }

    const bookingData = {
        guest_name: document.getElementById('guestName').value,
        guest_email: document.getElementById('guestEmail').value,
        guest_phone: document.getElementById('guestPhone').value,
        room_id: document.getElementById('bookingRoomId').value,
        check_in_date: document.getElementById('checkInDate').value,
        check_out_date: document.getElementById('checkOutDate').value,
        num_guests: parseInt(document.getElementById('numGuests').value)
    };

    // Check availability before booking
    fetch(`${API_URL}/check-availability`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            room_id: bookingData.room_id,
            check_in_date: bookingData.check_in_date,
            check_out_date: bookingData.check_out_date
        })
    })
    .then(res => res.json())
    .then(availData => {
        if (!availData.available) {
            showMessage('bookingMessage', 'This room is not available for selected dates', 'error');
            return;
        }

        // Proceed with booking
        fetch(`${API_URL}/bookings`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(bookingData)
        })
        .then(res => res.json())
        .then(data => {
            if (data.error) {
                showMessage('bookingMessage', data.error, 'error');
            } else {
                showMessage('bookingMessage', 
                    `✓ Booking confirmed! Booking ID: ${data.id.substring(0, 8)}... Total: $${data.total_price.toFixed(2)}`, 
                    'success');
                document.getElementById('bookingForm').reset();
                loadBookings();
            }
        })
        .catch(err => {
            console.error('Error creating booking:', err);
            showMessage('bookingMessage', 'Error creating booking', 'error');
        });
    })
    .catch(err => {
        console.error('Error checking availability:', err);
        showMessage('bookingMessage', 'Error checking room availability', 'error');
    });
});

function cancelBooking(bookingId) {
    if (!confirm('Are you sure you want to cancel this booking?')) {
        return;
    }

    fetch(`${API_URL}/bookings/${bookingId}/cancel`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' }
    })
    .then(res => res.json())
    .then(data => {
        if (data.error) {
            showMessage('bookingMessage', data.error, 'error');
        } else {
            showMessage('bookingMessage', 'Booking cancelled successfully', 'success');
            loadBookings();
        }
    })
    .catch(err => {
        console.error('Error cancelling booking:', err);
        showMessage('bookingMessage', 'Error cancelling booking', 'error');
    });
}

// ==================== UTILITY FUNCTIONS ====================
function showMessage(elementId, message, type) {
    const element = document.getElementById(elementId);
    element.textContent = message;
    element.className = `message ${type}`;

    // Auto-hide success messages after 5 seconds
    if (type === 'success') {
        setTimeout(() => {
            element.className = 'message';
        }, 5000);
    }
}

// ==================== INITIALIZE ====================
document.addEventListener('DOMContentLoaded', function() {
    loadRooms();
});
