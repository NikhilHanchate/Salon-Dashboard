/**
 * Services Page - loads services from the API and renders cards with category filtering.
 */
document.addEventListener('DOMContentLoaded', async () => {
  const servicesList = document.getElementById('servicesList');
  if (!servicesList) return;

  const categoryMap = {
    'haircut': 'hair', 'hair': 'hair',
    'beard': 'beard', 'shave': 'beard',
    'facial': 'face', 'face': 'face', 'skin': 'face',
    'massage': 'body', 'body': 'body',
    'package': 'package', 'combo': 'package',
  };

  const serviceImages = [
    'https://images.unsplash.com/photo-1567894340315-735d7c361db0?auto=format&fit=crop&w=300&q=80',
    'https://images.unsplash.com/photo-1605497788044-5a32c7078486?auto=format&fit=crop&w=300&q=80',
    'https://images.unsplash.com/photo-1556228578-9c360e1d8d34?auto=format&fit=crop&w=300&q=80',
    'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?auto=format&fit=crop&w=300&q=80',
    'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=300&q=80',
    'https://images.unsplash.com/photo-1622288432450-277d0fef5ed6?auto=format&fit=crop&w=300&q=80',
  ];

  let allServices = [];
  let activeCategory = 'all';

  try {
    const response = await fetch('/api/services', { credentials: 'include' });
    if (response.ok) {
      const data = await response.json();
      allServices = data.services || data || [];
    }
  } catch (err) {
    console.error('Failed to load services:', err);
  }

  function getCategory(service) {
    const name = service.name.toLowerCase();
    for (const [key, cat] of Object.entries(categoryMap)) {
      if (name.includes(key)) return cat;
    }
    return 'hair';
  }

  function renderServices(services) {
    const filtered = activeCategory === 'all'
      ? services
      : services.filter(s => getCategory(s) === activeCategory);

    if (!filtered.length) {
      servicesList.innerHTML = `<div style="text-align:center;padding:3rem;color:var(--gray-500);grid-column:1/-1">
        <i class="fas fa-cut" style="font-size:2rem;margin-bottom:1rem;display:block"></i>
        No services found in this category.
      </div>`;
      return;
    }

    servicesList.innerHTML = filtered.map((service, i) => `
      <div class="service-item">
        <div class="service-item-header">
          <h3>${service.name}</h3>
          <span class="service-badge">${Math.floor(service.duration_minutes || 30)} min</span>
        </div>
        <p>${service.description || 'Professional grooming service tailored for you.'}</p>
        <ul class="service-features">
          <li><i class="fas fa-check-circle"></i> Expert stylist</li>
          <li><i class="fas fa-check-circle"></i> Premium products</li>
          <li><i class="fas fa-check-circle"></i> Hygienic environment</li>
        </ul>
        <div class="service-meta">
          <span class="price">₹${Number(service.price).toLocaleString('en-IN')}</span>
          <button class="btn-outline" onclick="openBookingModal(${JSON.stringify(service).replace(/"/g, '&quot;')})"
            style="font-size:0.85rem;padding:0.4rem 0.9rem">
            Book Now
          </button>
        </div>
      </div>
    `).join('');
  }

  renderServices(allServices);

  // Category tabs
  document.querySelectorAll('.category-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.category-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeCategory = tab.dataset.category;
      renderServices(allServices);
    });
  });

  // Booking Modal
  const modal = document.getElementById('bookingModal');
  const modalClose = document.getElementById('modalClose');
  const modalCancel = document.getElementById('modalCancel');
  const bookingDate = document.getElementById('bookingDate');

  // Set minimum date to today
  if (bookingDate) {
    const today = new Date().toISOString().split('T')[0];
    bookingDate.min = today;
  }

  window.openBookingModal = (service) => {
    document.getElementById('modalServiceName').textContent = service.name;
    document.getElementById('modalServicePrice').textContent = `₹${Number(service.price).toLocaleString('en-IN')}`;
    document.getElementById('modalServiceDuration').textContent = `${service.duration_minutes || 30} min`;
    document.getElementById('modalServiceDescription').textContent =
      service.description || 'Professional grooming service.';
    modal.classList.add('open');
  };

  modalClose?.addEventListener('click', () => modal.classList.remove('open'));
  modalCancel?.addEventListener('click', () => modal.classList.remove('open'));
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('open');
  });

  document.getElementById('modalBook')?.addEventListener('click', () => {
    const salon = document.getElementById('bookingSalon')?.value;
    const date = document.getElementById('bookingDate')?.value;
    const time = document.getElementById('bookingTime')?.value;

    if (!salon || !date || !time) {
      alert('Please select a salon, date, and time slot.');
      return;
    }

    const user = auth.getUser();
    if (!user) {
      alert('Please login to book an appointment.');
      window.location.href = 'login.html';
      return;
    }

    alert('Booking confirmed! You will receive a confirmation shortly.');
    modal.classList.remove('open');
  });
});
