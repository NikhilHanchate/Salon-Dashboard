/**
 * Bookings Page - shows the current user's bookings from the API.
 */
document.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('bookingsContainer');
  const emptyState = document.getElementById('emptyState');
  if (!container) return;

  const user = auth.getUser();
  if (!user) {
    alert('Please login to view your bookings.');
    window.location.href = 'login.html';
    return;
  }

  const statusLabels = {
    pending: 'Pending',
    confirmed: 'Confirmed',
    completed: 'Completed',
    cancelled: 'Cancelled',
  };

  const statusClasses = {
    pending: 'status-pending',
    confirmed: 'status-confirmed',
    completed: 'status-completed',
    cancelled: 'status-cancelled',
  };

  let bookings = [];

  try {
    const response = await fetch('/api/bookings', { credentials: 'include' });
    if (response.ok) {
      const data = await response.json();
      bookings = data.bookings || data || [];
    }
  } catch (err) {
    console.error('Failed to load bookings:', err);
  }

  function renderBookings(list) {
    if (!list.length) {
      container.style.display = 'none';
      if (emptyState) emptyState.style.display = 'block';
      return;
    }

    container.style.display = 'flex';
    if (emptyState) emptyState.style.display = 'none';

    container.innerHTML = list.map(booking => {
      const status = booking.status || 'pending';
      const canCancel = status === 'pending' || status === 'confirmed';
      const date = new Date(booking.booking_date || booking.date).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric'
      });
      const time = booking.booking_time || booking.time || '';

      return `
        <div class="booking-card" id="booking-${booking.id}">
          <div class="booking-info">
            <h3>${booking.service_name || 'Grooming Service'}</h3>
            <p style="font-size:0.9rem;margin:0.2rem 0">${booking.salon_name || 'StyleSync Salon'}</p>
            <div class="booking-details">
              <span class="booking-detail"><i class="fas fa-calendar"></i> ${date}</span>
              ${time ? `<span class="booking-detail"><i class="fas fa-clock"></i> ${time}</span>` : ''}
              <span class="booking-detail"><i class="fas fa-rupee-sign"></i> ${Number(booking.price || 0).toLocaleString('en-IN')}</span>
              <span class="booking-status ${statusClasses[status]}">${statusLabels[status] || status}</span>
            </div>
          </div>
          <div class="booking-actions">
            ${canCancel ? `<button class="btn-outline" style="font-size:0.85rem;padding:0.4rem 0.9rem" onclick="cancelBooking(${booking.id})">Cancel</button>` : ''}
          </div>
        </div>
      `;
    }).join('');
  }

  renderBookings(bookings);

  window.cancelBooking = async (id) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    try {
      const response = await fetch(`/api/bookings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status: 'cancelled' }),
      });
      if (response.ok) {
        const card = document.getElementById(`booking-${id}`);
        if (card) {
          card.querySelector('.booking-status').textContent = 'Cancelled';
          card.querySelector('.booking-status').className = 'booking-status status-cancelled';
          const btn = card.querySelector('button');
          if (btn) btn.remove();
        }
      } else {
        alert('Failed to cancel booking. Please try again.');
      }
    } catch {
      alert('Failed to cancel booking. Please try again.');
    }
  };
});
