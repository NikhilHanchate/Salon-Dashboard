/**
 * Salons Page - loads salons from the API and renders cards.
 */
document.addEventListener('DOMContentLoaded', async () => {
  const container = document.getElementById('salonsContainer');
  if (!container) return;

  // Salon images from Unsplash
  const salonImages = [
    'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1512690459411-b9245aed614b?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1559599101-f09722fb4948?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=500&q=80',
  ];

  let allSalons = [];

  try {
    const response = await fetch('/api/salons', { credentials: 'include' });
    if (response.ok) {
      const data = await response.json();
      allSalons = data.salons || data || [];
    }
  } catch (err) {
    console.error('Failed to load salons:', err);
  }

  function renderSalons(salons) {
    if (!salons.length) {
      container.innerHTML = `
        <div class="empty-state" style="display:block;grid-column:1/-1">
          <i class="fas fa-store-slash"></i>
          <h3>No salons found</h3>
          <p>Try adjusting your filters</p>
        </div>`;
      return;
    }

    container.innerHTML = salons.map((salon, i) => `
      <div class="salon-card" data-id="${salon.id}">
        <div class="salon-image">
          <img src="${salonImages[i % salonImages.length]}" alt="${salon.name}" loading="lazy">
        </div>
        <div class="salon-content">
          <h3>${salon.name}</h3>
          <div class="salon-location">
            <i class="fas fa-map-marker-alt"></i> ${salon.address || 'Haveri, Karnataka'}
          </div>
          <div class="salon-rating">
            <i class="fas fa-star"></i>
            ${(4 + Math.random()).toFixed(1)}
            <span>(${Math.floor(Math.random() * 200 + 20)} reviews)</span>
          </div>
          <div class="salon-tags">
            <span class="salon-tag">Haircut</span>
            <span class="salon-tag">Beard</span>
            <span class="salon-tag">Facial</span>
          </div>
          <div class="salon-footer">
            <span class="salon-price">₹150 onwards</span>
            <a href="bookings.html" class="btn-primary" style="font-size:0.85rem;padding:0.4rem 0.9rem">Book Now</a>
          </div>
        </div>
      </div>
    `).join('');
  }

  renderSalons(allSalons);

  // Search & Filter
  const searchInput = document.getElementById('searchInput');
  const locationFilter = document.getElementById('locationFilter');
  const ratingFilter = document.getElementById('ratingFilter');
  const resetBtn = document.getElementById('resetFilters');

  function applyFilters() {
    const search = searchInput?.value.toLowerCase() || '';
    const location = locationFilter?.value.toLowerCase() || '';

    const filtered = allSalons.filter(salon => {
      const name = salon.name.toLowerCase();
      const addr = (salon.address || '').toLowerCase();
      const matchSearch = !search || name.includes(search) || addr.includes(search);
      const matchLocation = !location || addr.includes(location);
      return matchSearch && matchLocation;
    });

    renderSalons(filtered);
  }

  searchInput?.addEventListener('input', applyFilters);
  locationFilter?.addEventListener('change', applyFilters);
  ratingFilter?.addEventListener('change', applyFilters);

  resetBtn?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    if (locationFilter) locationFilter.value = '';
    if (ratingFilter) ratingFilter.value = '';
    renderSalons(allSalons);
  });
});
