/**
 * GOLU PIGEON NET SERVICE - MAIN SCRIPT, ANIMATION ENGINE & DATABASE
 * Features:
 * - IndexedDB Custom Database with LocalStorage & REST fallback
 * - Client-side Image compression & Base64 storage
 * - Real-time Price Calculator
 * - Continuously Moving Customer Review Carousel with Pause/Nav
 * - Ambient Flying Pigeons Canvas Engine
 * - Full-Screen Cinematic Hero Video + Fallback
 * - Automatic Showcase Slider (GenX Nets, Balcony Net, Zip Blind)
 * - Scroll Reveal & Reduced Motion Accessibility
 */

// ==========================================================================
// 1. DATABASE CONFIGURATION & INITIAL SEED DATA
// ==========================================================================
const DB_NAME = 'GoluPigeonNetDB';
const DB_VERSION = 1;
const STORE_NAME = 'reviews';

// Owner Email Notification Config (change email here anytime)
const OWNER_NOTIFICATION_CONFIG = {
  email: 'Ritiksoni7827@gmail.com',
  formSubmitEndpoint: 'https://formsubmit.co/ajax/Ritiksoni7827@gmail.com',
  notifyOnPageVisit: true,
  notifyOnRating: true,
  notifyOnBooking: true
};

const DEFAULT_REVIEWS = [
  {
    id: 'rev-1',
    name: 'Amit Sharma',
    location: 'Gaur City 2, Greater Noida West',
    service: 'Balcony Pigeon Net',
    rating: 5,
    date: '2026-10-04',
    verified: true,
    comment: 'Excellent service by the Golu Pigeon Net Service team! Pigeons had created a huge mess on our 14th-floor balcony. I called in the morning and they completed the installation by 3 PM. High-grade Garware net with a 5-year warranty card—super clean look with an unobstructed view. Highly recommended!',
    photo: 'assets/images/review-sample-1.jpg'
  },
  {
    id: 'rev-2',
    name: 'Pooja Verma',
    location: 'Indirapuram, Ghaziabad',
    service: 'Window & AC Bird Netting',
    rating: 5,
    date: '2026-09-28',
    verified: true,
    comment: 'Pigeons were constantly nesting behind our bedroom window and AC outdoor unit, causing an unpleasant odor. The team installed stainless steel spikes and heavy-duty netting. Now both the balcony and window stay spotless, and pricing was very reasonable.',
    photo: 'assets/images/review-sample-2.jpg'
  },
  {
    id: 'rev-3',
    name: 'Rajesh Malhotra',
    location: 'Sector 78, Noida',
    service: 'Balcony Safety Net',
    rating: 5,
    date: '2026-09-15',
    verified: true,
    comment: 'Very neat finishing. They used 316-grade stainless steel wire rope that never rusts. The technicians worked carefully wearing full safety harnesses. Completely satisfied!',
    photo: 'assets/images/balcony-net.jpg'
  },
  {
    id: 'rev-4',
    name: 'Vikram Singh',
    location: 'Raj Nagar Extension, Ghaziabad',
    service: 'Anti-Bird Spikes',
    rating: 4,
    date: '2026-08-30',
    verified: true,
    comment: 'Installed polycarbonate-base SS bird spikes along our window ledges and pipes. Pigeons stopped perching immediately. Work was completed on schedule with great care.',
    photo: 'assets/images/bird-spikes.jpg'
  },
  {
    id: 'rev-5',
    name: 'Sunita Aggarwal',
    location: 'Crossings Republik, Ghaziabad',
    service: 'Duct Area Shaft Netting',
    rating: 5,
    date: '2026-08-12',
    verified: true,
    comment: 'Solved the pigeon issue in our apartment shaft completely. Installed heavy-duty rope netting that sealed the entire duct area without blocking natural airflow.',
    photo: 'assets/images/duct-net.jpg'
  }
];

// App State
let dbInstance = null;
let currentReviews = [];
let activeFilter = 'all';
let activeSort = 'newest';
let selectedPhotoBase64 = null;
let currentRatingValue = 5;

// ==========================================================================
// 2. INDEXEDDB DATABASE OPERATIONS
// ==========================================================================
function isHttpServerMode() {
  return window.location.protocol === 'http:' || window.location.protocol === 'https:';
}

function openDatabase() {
  return new Promise((resolve) => {
    if (!window.indexedDB || window.location.protocol === 'file:') {
      resolve(null);
      return;
    }

    let settled = false;
    const finish = (val) => {
      if (!settled) {
        settled = true;
        resolve(val);
      }
    };

    const timer = setTimeout(() => finish(null), 800);

    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
          store.createIndex('rating', 'rating', { unique: false });
          store.createIndex('date', 'date', { unique: false });
        }
      };

      request.onsuccess = (event) => {
        clearTimeout(timer);
        dbInstance = event.target.result;
        finish(dbInstance);
      };

      request.onerror = (event) => {
        clearTimeout(timer);
        console.warn('IndexedDB unavailable, using fallback storage:', event.target.error);
        finish(null);
      };

      request.onblocked = () => {
        clearTimeout(timer);
        finish(null);
      };
    } catch (err) {
      clearTimeout(timer);
      console.warn('IndexedDB blocked in this context, using fallback storage');
      finish(null);
    }
  });
}

// Fetch all reviews from custom database
async function dbGetAllReviews() {
  // Check if REST API is available (only when served over http/https)
  if (isHttpServerMode()) {
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 1000);
      const res = await fetch('/api/reviews', { signal: controller.signal });
      clearTimeout(t);
      if (res.ok) {
        const serverData = await res.json();
        if (Array.isArray(serverData) && serverData.length > 0) {
          const modeEl = document.getElementById('dbModeText');
          if (modeEl) modeEl.textContent = 'REST API (Server Connected)';
          return serverData;
        }
      }
    } catch (e) {
      // REST server not present, continue with browser IndexedDB / LocalStorage
    }
  }

  // Use IndexedDB
  if (dbInstance) {
    return new Promise((resolve) => {
      try {
        const tx = dbInstance.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();

        req.onsuccess = () => {
          let list = req.result;
          if (!list || list.length === 0) {
            dbSeedDefaults().then(resolve);
          } else {
            resolve(list);
          }
        };

        req.onerror = () => {
          resolve(getLocalStorageReviews());
        };
      } catch (e) {
        resolve(getLocalStorageReviews());
      }
    });
  }

  const modeEl = document.getElementById('dbModeText');
  if (modeEl) modeEl.textContent = 'Local Browser Storage (Active)';
  return getLocalStorageReviews();
}

// Seed default reviews
function dbSeedDefaults() {
  return new Promise((resolve) => {
    if (dbInstance) {
      const tx = dbInstance.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      DEFAULT_REVIEWS.forEach((rev) => store.put(rev));
      tx.oncomplete = () => {
        resolve(DEFAULT_REVIEWS);
      };
      tx.onerror = () => {
        setLocalStorageReviews(DEFAULT_REVIEWS);
        resolve(DEFAULT_REVIEWS);
      };
    } else {
      setLocalStorageReviews(DEFAULT_REVIEWS);
      resolve(DEFAULT_REVIEWS);
    }
  });
}

// Add a new review to custom database
async function dbSaveReview(newReview) {
  // If REST API is running, post to server as well
  if (isHttpServerMode()) {
    try {
      await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReview)
      });
    } catch (e) {
      // Ignore server error and store locally
    }
  }

  if (dbInstance) {
    return new Promise((resolve, reject) => {
      const tx = dbInstance.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(newReview);

      req.onsuccess = () => resolve(true);
      req.onerror = () => {
        // Fallback to local storage
        saveToLocalStorage(newReview);
        resolve(true);
      };
    });
  } else {
    saveToLocalStorage(newReview);
    return Promise.resolve(true);
  }
}

// Delete review by ID
function dbDeleteReview(id) {
  if (confirm('Are you sure you want to delete this review?')) {
    if (dbInstance) {
      const tx = dbInstance.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(id);
      tx.oncomplete = () => {
        showToast('Review deleted from database.');
        refreshReviews();
      };
    } else {
      const list = getLocalStorageReviews().filter(r => r.id !== id);
      setLocalStorageReviews(list);
      showToast('Review deleted.');
      refreshReviews();
    }
  }
}

// LocalStorage helpers
function getLocalStorageReviews() {
  try {
    const raw = localStorage.getItem('golu_pigeon_reviews') || localStorage.getItem('komal_pigeon_reviews');
    if (raw) return JSON.parse(raw);
  } catch (e) { }
  setLocalStorageReviews(DEFAULT_REVIEWS);
  return DEFAULT_REVIEWS;
}

function setLocalStorageReviews(list) {
  try {
    localStorage.setItem('golu_pigeon_reviews', JSON.stringify(list));
  } catch (e) { }
}

function saveToLocalStorage(review) {
  const list = getLocalStorageReviews();
  list.unshift(review);
  setLocalStorageReviews(list);
}

// Reset database to initial sample reviews
async function resetReviewsDefault() {
  if (confirm('Reset the reviews database back to the default sample reviews?')) {
    if (dbInstance) {
      const tx = dbInstance.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.clear();
      DEFAULT_REVIEWS.forEach(rev => store.put(rev));
      tx.oncomplete = () => {
        showToast('Database reset to defaults!');
        refreshReviews();
      };
    } else {
      setLocalStorageReviews(DEFAULT_REVIEWS);
      showToast('Database reset to defaults!');
      refreshReviews();
    }
  }
}

// Export database as JSON
function exportReviewsJSON() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(currentReviews, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `golu_pigeon_reviews_${Date.now()}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
  showToast('Reviews JSON backup downloaded!');
}

// ==========================================================================
// 3. UI RENDERING & REVIEW CARDS
// ==========================================================================
async function refreshReviews() {
  const container = document.getElementById('reviewsContainer');
  try {
    currentReviews = await dbGetAllReviews();
    renderReviews();
    updateRatingDashboard();
  } catch (e) {
    console.error('Error refreshing reviews:', e);
    container.innerHTML = '<div class="reviews-loading"><p>Unable to load reviews at the moment.</p></div>';
  }
}

function buildReviewCardHtml(review, isClone = false) {
  const initials = (review.name || 'Customer').split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  let starsHtml = '';
  const ratingNum = Math.min(5, Math.max(1, parseInt(review.rating) || 5));
  for (let i = 1; i <= 5; i++) {
    starsHtml += `<i class="fa-${i <= ratingNum ? 'solid' : 'regular'} fa-star"></i>`;
  }

  let photoHtml = '';
  if (review.photo) {
    const safeTitle = escapeHtml(`${review.name || 'Customer'} - ${review.service || 'Installation'}`);
    photoHtml = `
      <div class="rev-photo-box" data-lightbox-src="${escapeHtml(review.photo)}" data-lightbox-title="${safeTitle}">
        <img src="${escapeHtml(review.photo)}" alt="${escapeHtml(review.name)} Installation" loading="lazy" decoding="async">
        <div class="rev-photo-badge">
          <i class="fa-solid fa-camera"></i> Real Photo
        </div>
      </div>
    `;
  }

  const cardIdAttr = isClone ? '' : `id="card-${escapeHtml(review.id)}"`;
  const ariaHiddenAttr = isClone ? 'aria-hidden="true"' : '';

  return `
    <div class="review-card" ${cardIdAttr} ${ariaHiddenAttr}>
      <div class="rev-header">
        <div class="rev-avatar">${initials}</div>
        <div class="rev-author-info">
          <div class="rev-name">
            ${escapeHtml(review.name)}
            ${review.verified ? '<i class="fa-solid fa-circle-check verified-icon" title="Verified Customer"></i>' : ''}
          </div>
          <div class="rev-loc">
            <i class="fa-solid fa-location-dot"></i> ${escapeHtml(review.location || 'Delhi NCR')}
          </div>
        </div>
      </div>

      <div class="rev-rating-row">
        <div class="rev-stars">${starsHtml}</div>
        <span class="rev-service-tag">${escapeHtml(review.service || 'Pigeon Net')}</span>
      </div>

      <p class="rev-comment">${escapeHtml(review.comment)}</p>

      ${photoHtml}

      <div class="rev-meta-footer">
        <span><i class="fa-regular fa-calendar"></i> ${formatDate(review.date)}</span>
        <button class="rev-delete-btn" onclick="dbDeleteReview('${escapeHtml(review.id)}')" title="Delete this review">
          <i class="fa-regular fa-trash-can"></i>
        </button>
      </div>
    </div>
  `;
}

function renderReviews() {
  const container = document.getElementById('reviewsContainer');
  if (!container) return;

  // Filter
  let filtered = [...currentReviews];
  if (activeFilter === 'photo') {
    filtered = filtered.filter(r => !!r.photo);
  } else if (activeFilter === '5') {
    filtered = filtered.filter(r => Number(r.rating) === 5);
  } else if (activeFilter === '4') {
    filtered = filtered.filter(r => Number(r.rating) === 4);
  }

  // Sort
  if (activeSort === 'newest') {
    filtered.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
  } else if (activeSort === 'highest') {
    filtered.sort((a, b) => b.rating - a.rating);
  }

  if (filtered.length === 0) {
    container.classList.add('is-single');
    container.innerHTML = `
      <div class="reviews-loading" style="padding: 40px;">
        <i class="fa-solid fa-folder-open" style="font-size: 2.5rem; color: #94a3b8; margin-bottom: 12px; display: block;"></i>
        <p>No reviews match this filter yet. Be the first to write one!</p>
      </div>
    `;
    if (window.reviewCarouselCtrl) {
      window.reviewCarouselCtrl.refresh(0);
    }
    return;
  }

  const isSingle = filtered.length === 1;
  container.classList.toggle('is-single', isSingle);

  const primaryHtml = filtered.map(r => buildReviewCardHtml(r, false)).join('');
  // Duplicate set for seamless infinite continuous scroll when >= 2 reviews
  const duplicateHtml = (!isSingle && !prefersReducedMotion())
    ? filtered.map(r => buildReviewCardHtml(r, true)).join('')
    : '';

  container.innerHTML = primaryHtml + duplicateHtml;

  // Bind lightbox clicks cleanly without inline quote issues
  container.querySelectorAll('.rev-photo-box').forEach(box => {
    box.addEventListener('click', () => {
      openLightbox(box.getAttribute('data-lightbox-src'), box.getAttribute('data-lightbox-title'));
    });
  });

  if (window.reviewCarouselCtrl) {
    window.reviewCarouselCtrl.refresh(filtered.length);
  }
}

function updateRatingDashboard() {
  if (currentReviews.length === 0) return;

  const total = currentReviews.length;
  const sum = currentReviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0);
  const avg = (sum / total).toFixed(1);

  const avgScoreDisplay = document.getElementById('avgScoreDisplay');
  if (avgScoreDisplay) avgScoreDisplay.textContent = avg;

  const totalReviewsCount = document.getElementById('totalReviewsCount');
  if (totalReviewsCount) {
    totalReviewsCount.textContent = `Based on ${total + 140}+ verified installations`;
  }

  const navReviewCount = document.getElementById('navReviewCount');
  if (navReviewCount) {
    navReviewCount.textContent = `${avg}★ (${total})`;
  }

  // Update breakdown progress bars dynamically
  const rows = document.querySelectorAll('.score-breakdown .bar-row');
  [5, 4, 3, 2, 1].forEach((starVal, idx) => {
    const row = rows[idx];
    if (!row) return;
    const count = currentReviews.filter(r => Math.round(Number(r.rating) || 5) === starVal).length;
    const pct = Math.round((count / total) * 100);
    const fill = row.querySelector('.progress-fill');
    const pctLabel = row.querySelector('.bar-percent');
    if (fill) fill.style.width = `${pct}%`;
    if (pctLabel) pctLabel.textContent = `${pct}%`;
  });
}

// Helper: Escape HTML to prevent XSS
function escapeHtml(str) {
  if (!str) return '';
  return str.toString()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatDate(dateStr) {
  if (!dateStr) return 'Recently';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch (e) {
    return dateStr;
  }
}

// Filter pills handler
function filterReviews(type) {
  activeFilter = type;
  document.querySelectorAll('.filter-pill').forEach(btn => {
    btn.classList.remove('active');
  });
  if (event && event.currentTarget) {
    event.currentTarget.classList.add('active');
  }
  renderReviews();
}

function sortReviews(sortType) {
  activeSort = sortType;
  renderReviews();
}

// ==========================================================================
// 4. REVIEW FORM & PHOTO UPLOAD LOGIC
// ==========================================================================
function setupStarRating() {
  const container = document.getElementById('starRatingSelect');
  if (!container) return;

  const stars = container.querySelectorAll('i');
  const ratingInput = document.getElementById('revRating');
  const descriptor = document.getElementById('ratingDescriptor');

  const descriptors = {
    1: '1 Star - Poor Experience',
    2: '2 Stars - Fair',
    3: '3 Stars - Good',
    4: '4 Stars - Very Good!',
    5: '5 Stars - Excellent!'
  };

  stars.forEach(star => {
    star.addEventListener('click', () => {
      const rating = parseInt(star.getAttribute('data-rating'));
      currentRatingValue = rating;
      ratingInput.value = rating;
      if (descriptor) descriptor.textContent = descriptors[rating] || `${rating} Stars`;

      stars.forEach(s => {
        const r = parseInt(s.getAttribute('data-rating'));
        if (r <= rating) {
          s.classList.add('active');
        } else {
          s.classList.remove('active');
        }
      });
    });
  });
}

// Photo Select & Compression
function handlePhotoSelect(event) {
  const file = event.target.files[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    alert('Please select a valid image file (JPG, PNG, or WEBP).');
    return;
  }

  processAndPreviewImage(file);
}

// Drag & Drop
function setupDropzone() {
  const dropzone = document.getElementById('photoDropzone');
  if (!dropzone) return;

  ['dragenter', 'dragover'].forEach(eventName => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    }, false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
    }, false);
  });

  dropzone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const file = dt.files[0];
    if (file && file.type.startsWith('image/')) {
      processAndPreviewImage(file);
    }
  });
}

// Resize image with canvas to optimize database storage
function processAndPreviewImage(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const maxDim = 1000;
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        }
      } else {
        if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      // Convert to compressed JPEG data URL
      const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
      selectedPhotoBase64 = compressedDataUrl;

      // Show in preview
      const previewImg = document.getElementById('previewImageElement');
      const previewBox = document.getElementById('dropzonePreview');
      const emptyBox = document.getElementById('dropzoneEmpty');

      if (previewImg && previewBox && emptyBox) {
        previewImg.src = compressedDataUrl;
        previewBox.classList.remove('hidden');
        emptyBox.classList.add('hidden');
      }
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function removeSelectedPhoto(event) {
  if (event) event.stopPropagation();
  selectedPhotoBase64 = null;
  const input = document.getElementById('revPhotoInput');
  if (input) input.value = '';

  const previewBox = document.getElementById('dropzonePreview');
  const emptyBox = document.getElementById('dropzoneEmpty');
  if (previewBox && emptyBox) {
    previewBox.classList.add('hidden');
    emptyBox.classList.remove('hidden');
  }
}

// Review Form Submit Handler
async function handleReviewSubmit(event) {
  event.preventDefault();
  const submitBtn = document.getElementById('btnSubmitReview');
  const originalText = submitBtn.innerHTML;
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving to database...';

  const author = document.getElementById('revAuthor').value.trim();
  const location = document.getElementById('revLocation').value.trim();
  const service = document.getElementById('revService').value;
  const rating = parseInt(document.getElementById('revRating').value) || 5;
  const comment = document.getElementById('revComment').value.trim();

  const newReview = {
    id: 'rev-' + Date.now(),
    name: author,
    location: location,
    service: service,
    rating: rating,
    date: new Date().toISOString().split('T')[0],
    verified: true,
    comment: comment,
    photo: selectedPhotoBase64 || null
  };

  try {
    await dbSaveReview(newReview);
    sendOwnerNotification('New Customer Review', {
      _subject: `New ${rating}-Star Review from ${author} - Golu Pigeon Net Service`,
      Customer: author,
      Location: location,
      Service: service,
      Rating: `${rating} / 5 Stars`,
      Comment: comment,
      SubmittedAt: new Date().toLocaleString('en-IN')
    });
    showToast('Your review and photo have been published!');
    closeReviewModal();
    document.getElementById('reviewSubmissionForm').reset();
    removeSelectedPhoto();

    // Reload reviews & highlight new review
    await refreshReviews();
    const newCard = document.getElementById(`card-${newReview.id}`);
    if (newCard) {
      newCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
      newCard.style.outline = '3px solid #00d2ff';
      setTimeout(() => { newCard.style.outline = ''; }, 3000);
    }
  } catch (err) {
    console.error('Failed to submit review:', err);
    alert('Could not save your review. Please try again.');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalText;
  }
}

// ==========================================================================
// 5. INTERACTIVE PRICE CALCULATOR
// ==========================================================================
function calculateEstimate() {
  const lengthInput = document.getElementById('calcLength');
  const heightInput = document.getElementById('calcHeight');
  const netTypeSelect = document.getElementById('calcNetType');
  const addSpikesCheckbox = document.getElementById('calcAddSpikes');

  if (!lengthInput || !heightInput || !netTypeSelect) return;

  const length = parseFloat(lengthInput.value) || 0;
  const height = parseFloat(heightInput.value) || 0;
  const ratePerSqFt = parseFloat(netTypeSelect.value) || 14;
  const addSpikes = addSpikesCheckbox ? addSpikesCheckbox.checked : false;

  const totalArea = Math.round(length * height);
  let baseCost = totalArea * ratePerSqFt;
  if (addSpikes) {
    baseCost += 450;
  }

  // Margin range
  const minCost = Math.round(baseCost);
  const maxCost = Math.round(baseCost * 1.15);

  const resArea = document.getElementById('resArea');
  const resPrice = document.getElementById('resPrice');

  if (resArea) resArea.textContent = `${totalArea} Sq. Ft.`;
  if (resPrice) {
    resPrice.textContent = `₹${minCost.toLocaleString('en-IN')} - ₹${maxCost.toLocaleString('en-IN')}`;
  }
}

function bookFromCalculator() {
  const length = document.getElementById('calcLength').value;
  const height = document.getElementById('calcHeight').value;
  const netSelect = document.getElementById('calcNetType');
  const netName = netSelect.options[netSelect.selectedIndex].getAttribute('data-name') || 'Standard HDPE';
  const priceText = document.getElementById('resPrice').textContent;
  const spikes = document.getElementById('calcAddSpikes').checked ? 'Yes (+Bird Spikes)' : 'No';

  const msg = `Hello Golu Pigeon Net Service,%0A%0AI would like to book Balcony Pigeon Netting:%0A- Balcony Dimensions: ${length}ft x ${height}ft (${length * height} sq.ft)%0A- Quality: ${netName}%0A- Add Spikes: ${spikes}%0A- Calculator Estimate: ${priceText}%0A%0APlease schedule a free inspection visit.`;
  window.open(`https://wa.me/919650261647?text=${msg}`, '_blank');
}

// Hero Quick Quote (legacy fallback)
function handleHeroQuote(event) {
  event.preventDefault();
  const name = document.getElementById('hqName').value.trim();
  const phone = document.getElementById('hqPhone').value.trim();
  const service = document.getElementById('hqService').value;
  const loc = document.getElementById('hqLocation').value.trim();

  const msg = `Hello Golu Pigeon Net Service,%0A%0AI need an instant quote:%0A- Name: ${name}%0A- Phone: ${phone}%0A- Service: ${service}%0A- Society/Location: ${loc}%0A%0APlease contact me soon.`;
  window.open(`https://wa.me/919650261647?text=${msg}`, '_blank');
}

// Quick book service from cards
function quickBookService(serviceName) {
  openBookingModal();
  const serviceDropdown = document.getElementById('bookService');
  if (serviceDropdown) {
    for (let opt of serviceDropdown.options) {
      if (opt.value.includes(serviceName) || serviceName.includes(opt.value)) {
        opt.selected = true;
        break;
      }
    }
  }
}

// Site Visit Booking Modal Form Submit
function handleBookingSubmit(event) {
  event.preventDefault();
  const name = document.getElementById('bookName').value.trim();
  const phone = document.getElementById('bookPhone').value.trim();
  const society = document.getElementById('bookSociety').value.trim();
  const service = document.getElementById('bookService').value;
  const time = document.getElementById('bookDate').value;

  if (OWNER_NOTIFICATION_CONFIG.notifyOnBooking) {
    sendOwnerNotification('Site Visit Booking', {
      _subject: `New Site Inspection Request from ${name} - Golu Pigeon Net Service`,
      Customer: name,
      Phone: phone,
      Society: society,
      Service: service,
      PreferredTime: time,
      SubmittedAt: new Date().toLocaleString('en-IN')
    });
  }

  const msg = `*New Free Site Inspection Booking*%0A%0A- Name: ${name}%0A- Mobile: ${phone}%0A- Society & Flat: ${society}%0A- Service: ${service}%0A- Preferred Time: ${time}%0A%0APlease confirm the site measurement technician visit.`;
  closeBookingModal();
  showToast('Booking request sent! Opening WhatsApp...');
  window.open(`https://wa.me/919650261647?text=${msg}`, '_blank');
}

// ==========================================================================
// 6. MODAL & LIGHTBOX CONTROLS
// ==========================================================================
function openReviewModal() {
  const modal = document.getElementById('reviewModal');
  if (modal) {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
}

function closeReviewModal() {
  const modal = document.getElementById('reviewModal');
  if (modal) {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
}

function openBookingModal() {
  const modal = document.getElementById('bookingModal');
  if (modal) {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
}

function closeBookingModal() {
  const modal = document.getElementById('bookingModal');
  if (modal) {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
}

// Lightbox
function openLightbox(imgSrc, captionText) {
  const modal = document.getElementById('lightboxModal');
  const img = document.getElementById('lightboxImg');
  const caption = document.getElementById('lightboxCaption');

  if (modal && img) {
    img.src = imgSrc;
    if (caption) caption.textContent = captionText || '';
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
}

function closeLightbox(event) {
  if (event && event.target && event.target.id === 'lightboxImg') {
    return; // Don't close if clicking the image itself
  }
  const modal = document.getElementById('lightboxModal');
  if (modal) {
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
}

// Toast
function showToast(message) {
  const toast = document.getElementById('toastNotification');
  const msgEl = document.getElementById('toastMessage');
  if (toast && msgEl) {
    msgEl.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3500);
  }
}

// ==========================================================================
// 7. FAQ ACCORDION & NAVIGATION EVENTS
// ==========================================================================
function setupFaqs() {
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const btn = item.querySelector('.faq-question');
    if (btn) {
      btn.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        faqItems.forEach(i => i.classList.remove('active'));
        if (!isActive) {
          item.classList.add('active');
        }
      });
    }
  });
}

function setupMobileNav() {
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
    });

    // Close when clicking nav link
    navMenu.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
      });
    });
  }
}

// Keyboard modal close (Escape)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeReviewModal();
    closeBookingModal();
    closeLightbox();
  }
});

// ==========================================================================
// 8. REDUCED MOTION HELPER & CINEMATIC ANIMATION ENGINES
// ==========================================================================
const reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

function prefersReducedMotion() {
  return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
}

// 8A. Hero Background Video + Poster Fallback
function setupHeroVideo() {
  const video = document.getElementById('heroBgVideo');
  if (!video) return;

  video.muted = true;
  video.defaultMuted = true;

  if (prefersReducedMotion()) {
    video.pause();
    video.classList.remove('is-ready');
    return;
  }

  const markReady = () => video.classList.add('is-ready');
  const markFallback = () => video.classList.remove('is-ready');

  video.addEventListener('canplay', markReady);
  video.addEventListener('playing', markReady);
  video.addEventListener('error', markFallback);

  const source = video.querySelector('source');
  if (source) {
    source.addEventListener('error', markFallback);
  }

  if (video.readyState >= 3) {
    markReady();
  }

  const playPromise = video.play();
  if (playPromise && typeof playPromise.catch === 'function') {
    playPromise.catch(() => {
      // Autoplay prevented (e.g., low-power mode) -> poster Ken Burns fallback stays active
      markFallback();
    });
  }
}

// 8B. Ambient Flying Pigeons Background Canvas
function initFlyingBirds() {
  const canvas = document.getElementById('flyingBirdsCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let birds = [];
  let lastTime = performance.now();

  function createBird(spawnAcross = false) {
    const isMobile = width < 640;
    const dir = Math.random() < 0.52 ? 1 : -1;
    const depth = 0.35 + Math.random() * 0.65; // 0.35 far, 1.0 near
    const scale = (isMobile ? 0.42 : 0.52) * (0.55 + depth * 0.65);
    const speed = (38 + depth * 56) * (0.85 + Math.random() * 0.35);
    const yFrac = 0.08 + Math.random() * 0.72;
    const margin = 90;
    const x = spawnAcross
      ? Math.random() * (width + margin * 2) - margin
      : (dir === 1 ? -margin - Math.random() * 140 : width + margin + Math.random() * 140);

    return {
      x,
      baseY: yFrac * height,
      dir,
      depth,
      scale,
      speed,
      flapPhase: Math.random() * Math.PI * 2,
      flapFreq: 6.2 + (1 - depth) * 3.0,
      glideTimer: Math.random() * 4.5,
      waveAmp: 8 + Math.random() * 18,
      waveFreq: 0.45 + Math.random() * 0.45,
      wavePhase: Math.random() * Math.PI * 2,
      bodyColor: depth > 0.72 ? '#e2e8f0' : '#cbd5e1',
      wingTipColor: depth > 0.72 ? '#475569' : '#64748b'
    };
  }

  function populateBirds() {
    const targetCount = width < 640 ? 4 : 7;
    birds = [];
    for (let i = 0; i < targetCount; i++) {
      birds.push(createBird(true));
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (birds.length === 0) {
      populateBirds();
    } else {
      const targetCount = width < 640 ? 4 : 7;
      while (birds.length < targetCount) birds.push(createBird(true));
      while (birds.length > targetCount) birds.pop();
    }
  }

  function drawRealisticPigeon(b, y, flapVal) {
    ctx.save();
    ctx.translate(b.x, y);
    ctx.scale(b.dir * b.scale, b.scale);
    ctx.rotate(flapVal * 0.07);

    // Subtle visibility tuning: brighter over dark hero/slider, delicate over light sections
    const scrollY = window.scrollY || 0;
    const inDarkZone = scrollY < height * 0.85 || (scrollY > height * 0.85 && scrollY < height * 1.65);
    ctx.globalAlpha = (inDarkZone ? 0.36 : 0.22) * (0.55 + b.depth * 0.55);

    // Back wing
    const bwY = -34 * flapVal - 9;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(2, -3);
    ctx.quadraticCurveTo(-12, bwY * 0.88, -32, bwY * 1.04);
    ctx.quadraticCurveTo(-20, bwY * 0.42, -13, 2);
    ctx.closePath();
    ctx.fillStyle = b.wingTipColor;
    ctx.globalAlpha *= 0.72;
    ctx.fill();
    ctx.restore();

    // Fanned tail
    ctx.beginPath();
    ctx.moveTo(-15, 2);
    ctx.lineTo(-34, -5);
    ctx.lineTo(-36, 5);
    ctx.lineTo(-15, 5);
    ctx.closePath();
    ctx.fillStyle = b.wingTipColor;
    ctx.fill();

    // Sculpted pigeon body, neck & head
    ctx.beginPath();
    ctx.moveTo(-17, 3);
    ctx.bezierCurveTo(-11, -8, 10, -9, 19, -4);
    ctx.bezierCurveTo(24, -10, 30, -9, 31, -5);
    ctx.lineTo(36, -3);
    ctx.lineTo(31, -1);
    ctx.bezierCurveTo(28, 7, 15, 11, 0, 9);
    ctx.bezierCurveTo(-10, 8, -15, 5, -17, 3);
    ctx.closePath();
    ctx.fillStyle = b.bodyColor;
    ctx.fill();

    // Front articulated wing with feather sweep
    const tipY = -42 * flapVal - (flapVal > 0 ? 7 : -5);
    const midY = -25 * flapVal - 4;
    ctx.beginPath();
    ctx.moveTo(7, 0);
    ctx.bezierCurveTo(2, midY, -15, tipY, -36, tipY * 0.92);
    ctx.bezierCurveTo(-26, tipY * 0.52, -17, midY * 0.35, -11, 3);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, 0, -34, tipY);
    grad.addColorStop(0, b.bodyColor);
    grad.addColorStop(0.68, b.bodyColor);
    grad.addColorStop(1, b.wingTipColor);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.restore();
  }

  function step(now) {
    if (prefersReducedMotion()) {
      ctx.clearRect(0, 0, width, height);
      rafId = null;
      return;
    }

    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < birds.length; i++) {
      const b = birds[i];
      b.x += b.dir * b.speed * dt;
      b.wavePhase += b.waveFreq * dt;
      b.glideTimer = (b.glideTimer + dt) % 5.5;

      // Natural flap burst followed by brief soaring glide
      const isGliding = b.glideTimer > 3.9;
      if (!isGliding) {
        b.flapPhase += b.flapFreq * dt;
      } else {
        // Settle wings smoothly toward gentle dihedral glide angle
        b.flapPhase += (0.28 - Math.sin(b.flapPhase)) * dt * 2.2;
      }

      const flapVal = isGliding ? 0.28 : Math.sin(b.flapPhase);
      const y = b.baseY + Math.sin(b.wavePhase) * b.waveAmp;

      drawRealisticPigeon(b, y, flapVal);

      const margin = 110;
      if ((b.dir === 1 && b.x > width + margin) || (b.dir === -1 && b.x < -margin)) {
        birds[i] = createBird(false);
      }
    }

    rafId = requestAnimationFrame(step);
  }

  function start() {
    if (prefersReducedMotion() || document.hidden || rafId !== null) return;
    lastTime = performance.now();
    rafId = requestAnimationFrame(step);
  }

  function stop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  if (reducedMotionQuery && reducedMotionQuery.addEventListener) {
    reducedMotionQuery.addEventListener('change', () => {
      if (prefersReducedMotion()) {
        stop();
        ctx.clearRect(0, 0, width, height);
      } else {
        start();
      }
    });
  }

  start();
}

// 8C. Automatic Moving Showcase Slider (3-5s interval, arrows, dots, touch)
function setupShowcaseSlider() {
  const slider = document.getElementById('cineSlider');
  if (!slider) return;

  const slides = Array.from(slider.querySelectorAll('.cine-slide'));
  const dots = Array.from(slider.querySelectorAll('.cine-dot'));
  const prevBtn = document.getElementById('sliderPrevBtn');
  const nextBtn = document.getElementById('sliderNextBtn');
  const progressBar = document.getElementById('sliderProgressBar');

  if (slides.length === 0) return;

  const INTERVAL_MS = 4200; // 4.2s auto-advance
  let activeIndex = 0;
  let elapsed = 0;
  let isPaused = false;
  let lastTick = performance.now();
  let touchStartX = 0;

  function goToSlide(index) {
    activeIndex = (index + slides.length) % slides.length;
    elapsed = 0;

    slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === activeIndex);
    });
    dots.forEach((dot, i) => {
      const isActive = i === activeIndex;
      dot.classList.toggle('active', isActive);
      dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    if (progressBar) {
      progressBar.style.width = '0%';
    }
  }

  if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(activeIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(activeIndex + 1));

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      const idx = parseInt(dot.getAttribute('data-index'), 10);
      if (!Number.isNaN(idx)) goToSlide(idx);
    });
  });

  slider.addEventListener('mouseenter', () => { isPaused = true; });
  slider.addEventListener('mouseleave', () => { isPaused = false; lastTick = performance.now(); });
  slider.addEventListener('focusin', () => { isPaused = true; });
  slider.addEventListener('focusout', () => { isPaused = false; lastTick = performance.now(); });

  slider.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches[0]) {
      touchStartX = e.touches[0].clientX;
      isPaused = true;
    }
  }, { passive: true });

  slider.addEventListener('touchend', (e) => {
    if (e.changedTouches && e.changedTouches[0]) {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 45) {
        goToSlide(dx < 0 ? activeIndex + 1 : activeIndex - 1);
      }
    }
    isPaused = false;
    lastTick = performance.now();
  }, { passive: true });

  function tick(now) {
    const dt = now - lastTick;
    lastTick = now;

    if (!isPaused && !document.hidden && !prefersReducedMotion()) {
      elapsed += dt;
      if (progressBar) {
        progressBar.style.width = `${Math.min(100, (elapsed / INTERVAL_MS) * 100)}%`;
      }
      if (elapsed >= INTERVAL_MS) {
        goToSlide(activeIndex + 1);
      }
    }
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

// 8D. Scroll Reveal Animations, Progress Bar & Navbar Scroll-Spy
function setupScrollExperience() {
  const revealEls = document.querySelectorAll('[data-reveal]');

  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(el => observer.observe(el));
  }

  const progressBar = document.getElementById('scrollProgressBar');
  const navbar = document.getElementById('mainNav');
  const navLinks = Array.from(document.querySelectorAll('.nav-menu .nav-link[href^="#"]'));
  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (progressBar && docHeight > 0) {
        progressBar.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
      }
      if (navbar) {
        navbar.classList.toggle('scrolled', scrollTop > 24);
      }

      // Active section scroll-spy
      const marker = scrollTop + 140;
      let currentId = sections[0] ? sections[0].id : '';
      for (const sec of sections) {
        if (sec.offsetTop <= marker) {
          currentId = sec.id;
        }
      }
      navLinks.forEach(link => {
        const isCurrent = link.getAttribute('href') === `#${currentId}`;
        link.classList.toggle('active', isCurrent);
      });

      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// 8E. Continuously Moving Customer Reviews Carousel
function setupReviewsCarousel() {
  const viewport = document.getElementById('reviewsViewport');
  const track = document.getElementById('reviewsContainer');
  const toggleBtn = document.getElementById('revCarouselToggle');
  const prevBtn = document.getElementById('revPrevBtn');
  const nextBtn = document.getElementById('revNextBtn');
  const statusPill = document.getElementById('revCarouselStatus');
  const statusText = document.getElementById('revCarouselStatusText');
  const dotsWrap = document.getElementById('reviewsDots');

  if (!viewport || !track) return;

  let offsetX = 0;
  let singleSetWidth = 0;
  let itemCount = 0;
  let isManuallyPaused = false;
  let isHoverPaused = false;
  let isTouchPaused = false;
  let lastTime = performance.now();
  let touchStartX = 0;
  let touchStartOffset = 0;

  function getCardStep() {
    const card = track.querySelector('.review-card');
    if (!card) return 399;
    const style = window.getComputedStyle(track);
    const gap = parseFloat(style.columnGap || style.gap || '24') || 24;
    return card.getBoundingClientRect().width + gap;
  }

  function renderDots() {
    if (!dotsWrap) return;
    if (itemCount <= 1) {
      dotsWrap.innerHTML = '';
      return;
    }
    dotsWrap.innerHTML = Array.from({ length: itemCount }, (_, i) =>
      `<button type="button" class="rev-dot ${i === 0 ? 'active' : ''}" data-rev-dot="${i}" aria-label="Show review ${i + 1}"></button>`
    ).join('');

    dotsWrap.querySelectorAll('.rev-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        const idx = parseInt(dot.getAttribute('data-rev-dot'), 10);
        if (!Number.isNaN(idx)) {
          offsetX = idx * getCardStep();
          applyTransform();
          updateActiveDot();
        }
      });
    });
  }

  function updateActiveDot() {
    if (!dotsWrap || itemCount <= 1) return;
    const step = getCardStep();
    const activeIdx = Math.round(offsetX / step) % itemCount;
    dotsWrap.querySelectorAll('.rev-dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === activeIdx);
    });
  }

  function measure() {
    if (itemCount <= 1) {
      singleSetWidth = 0;
      offsetX = 0;
      track.style.transform = '';
      return;
    }
    const step = getCardStep();
    singleSetWidth = step * itemCount;
    if (singleSetWidth > 0) {
      offsetX = ((offsetX % singleSetWidth) + singleSetWidth) % singleSetWidth;
    }
  }

  function applyTransform() {
    if (itemCount <= 1 || singleSetWidth <= 0) {
      track.style.transform = 'translate3d(0, 0, 0)';
      return;
    }
    offsetX = ((offsetX % singleSetWidth) + singleSetWidth) % singleSetWidth;
    track.style.transform = `translate3d(${-offsetX}px, 0, 0)`;
  }

  function updatePauseUI() {
    const paused = isManuallyPaused || prefersReducedMotion();
    if (toggleBtn) {
      toggleBtn.classList.toggle('is-paused', paused);
      toggleBtn.setAttribute('aria-pressed', paused ? 'true' : 'false');
      toggleBtn.innerHTML = paused
        ? '<i class="fa-solid fa-play"></i> <span>Resume</span>'
        : '<i class="fa-solid fa-pause"></i> <span>Pause</span>';
    }
    if (statusPill && statusText) {
      statusPill.classList.toggle('paused', paused);
      statusText.textContent = paused ? 'Carousel paused' : 'Auto-gliding live reviews';
    }
  }

  function stepBy(direction) {
    if (itemCount <= 1) return;
    measure();
    const step = getCardStep();
    const target = offsetX + direction * step;
    const start = offsetX;
    const startTime = performance.now();
    const duration = 380;

    function animateStep(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      offsetX = start + (target - start) * ease;
      applyTransform();
      if (t < 1) {
        requestAnimationFrame(animateStep);
      } else {
        updateActiveDot();
      }
    }
    requestAnimationFrame(animateStep);
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      isManuallyPaused = !isManuallyPaused;
      updatePauseUI();
    });
  }

  if (prevBtn) prevBtn.addEventListener('click', () => stepBy(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => stepBy(1));

  viewport.addEventListener('mouseenter', () => { isHoverPaused = true; });
  viewport.addEventListener('mouseleave', () => { isHoverPaused = false; lastTime = performance.now(); });
  viewport.addEventListener('focusin', () => { isHoverPaused = true; });
  viewport.addEventListener('focusout', () => { isHoverPaused = false; lastTime = performance.now(); });

  viewport.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches[0]) {
      isTouchPaused = true;
      touchStartX = e.touches[0].clientX;
      touchStartOffset = offsetX;
    }
  }, { passive: true });

  viewport.addEventListener('touchmove', (e) => {
    if (isTouchPaused && e.touches && e.touches[0] && itemCount > 1) {
      const dx = touchStartX - e.touches[0].clientX;
      offsetX = touchStartOffset + dx;
      applyTransform();
    }
  }, { passive: true });

  viewport.addEventListener('touchend', () => {
    isTouchPaused = false;
    lastTime = performance.now();
    updateActiveDot();
  }, { passive: true });

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (!isManuallyPaused && !isHoverPaused && !isTouchPaused && !document.hidden && !prefersReducedMotion() && itemCount > 1) {
      if (singleSetWidth <= 0) measure();
      const speedPxPerSec = window.innerWidth < 640 ? 28 : 38;
      offsetX += speedPxPerSec * dt;
      applyTransform();
      updateActiveDot();
    }
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', () => {
    measure();
    applyTransform();
  }, { passive: true });

  window.reviewCarouselCtrl = {
    refresh(count) {
      itemCount = count;
      offsetX = 0;
      renderDots();
      requestAnimationFrame(() => {
        measure();
        applyTransform();
        updatePauseUI();
      });
    },
    resetToStart() {
      offsetX = 0;
      applyTransform();
      updateActiveDot();
    }
  };

  updatePauseUI();
  requestAnimationFrame(loop);
}

// ==========================================================================
// 9. VISITOR EMAIL NOTIFICATION & QUICK RATING ENGINE
// ==========================================================================
async function sendOwnerNotification(eventType, payload = {}) {
  const entry = {
    id: 'notif-' + Date.now(),
    eventType,
    timestamp: new Date().toISOString(),
    ...payload
  };

  // 1. Log to local PowerShell server when running on localhost
  if (isHttpServerMode()) {
    try {
      await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry)
      });
    } catch (e) {
      // Ignore if running on static host without /api/notifications
    }
  }

  // 2. Relay email alert via FormSubmit.co (works on GitHub Pages & localhost when online)
  if (isHttpServerMode() && OWNER_NOTIFICATION_CONFIG.formSubmitEndpoint) {
    try {
      await fetch(OWNER_NOTIFICATION_CONFIG.formSubmitEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          _subject: payload._subject || `${eventType} - Golu Pigeon Net Service`,
          _template: 'table',
          _captcha: 'false',
          Event: eventType,
          ...payload
        })
      });
    } catch (e) {
      // Ignore offline/network blocks silently so UX never breaks
    }
  }
}

function notifyOwnerOnVisit() {
  if (!OWNER_NOTIFICATION_CONFIG.notifyOnPageVisit) return;
  if (!isHttpServerMode()) return;

  try {
    if (sessionStorage.getItem('golu_visit_notified')) return;
    sessionStorage.setItem('golu_visit_notified', '1');
  } catch (e) {
    // Ignore storage errors
  }

  const isMobile = window.innerWidth < 768;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown';
  sendOwnerNotification('Website Visitor Alert', {
    _subject: 'New Customer Visited Golu Pigeon Net Service Website',
    Device: isMobile ? 'Mobile' : 'Desktop',
    ScreenSize: `${window.innerWidth}x${window.innerHeight}`,
    Referrer: document.referrer || 'Direct Visit',
    PageURL: window.location.href,
    Timezone: tz,
    VisitedAt: new Date().toLocaleString('en-IN')
  });
}

function setupQuickRatingWidget() {
  const starWrap = document.getElementById('quickStarSelect');
  const ratingInput = document.getElementById('quickRatingValue');
  const label = document.getElementById('quickRatingLabel');
  if (!starWrap || !ratingInput) return;

  const labels = {
    1: '1 / 5 — Needs Improvement',
    2: '2 / 5 — Fair',
    3: '3 / 5 — Good',
    4: '4 / 5 — Very Good!',
    5: '5 / 5 — Excellent!'
  };

  const buttons = starWrap.querySelectorAll('.qr-star');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const val = parseInt(btn.getAttribute('data-qr-rating'), 10) || 5;
      ratingInput.value = val;
      if (label) label.textContent = labels[val] || `${val} / 5`;

      buttons.forEach(b => {
        const bVal = parseInt(b.getAttribute('data-qr-rating'), 10);
        b.classList.toggle('active', bVal <= val);
      });
    });
  });
}

async function handleQuickRatingSubmit(event) {
  event.preventDefault();
  const btn = document.getElementById('qrSubmitBtn');
  const originalHtml = btn ? btn.innerHTML : '';
  const nameEl = document.getElementById('qrVisitorName');
  const phoneEl = document.getElementById('qrVisitorPhone');
  const commentEl = document.getElementById('qrVisitorComment');
  const ratingEl = document.getElementById('quickRatingValue');
  const successBanner = document.getElementById('qrSuccessBanner');

  const name = nameEl ? nameEl.value.trim() : 'Website Visitor';
  const phone = phoneEl ? phoneEl.value.trim() : '';
  const comment = commentEl ? commentEl.value.trim() : '';
  const rating = parseInt(ratingEl ? ratingEl.value : '5', 10) || 5;

  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';
  }

  const newReview = {
    id: 'rev-' + Date.now(),
    name: name || 'Website Visitor',
    location: 'Delhi NCR',
    service: 'Balcony Pigeon Net',
    rating,
    date: new Date().toISOString().split('T')[0],
    verified: true,
    comment,
    photo: null
  };

  try {
    await dbSaveReview(newReview);
    if (OWNER_NOTIFICATION_CONFIG.notifyOnRating) {
      await sendOwnerNotification('New Customer Rating', {
        _subject: `New ${rating}-Star Rating from ${name} - Golu Pigeon Net Service`,
        Customer: name,
        Mobile: phone || 'Not provided',
        Rating: `${rating} / 5 Stars`,
        Feedback: comment,
        SubmittedAt: new Date().toLocaleString('en-IN')
      });
    }

    await refreshReviews();
    if (successBanner) successBanner.classList.remove('hidden');
    showToast(`Thank you ${name}! Your ${rating}★ rating has been sent.`);
    event.target.reset();
    if (ratingEl) ratingEl.value = '5';
    document.querySelectorAll('#quickStarSelect .qr-star').forEach(b => b.classList.add('active'));
    const label = document.getElementById('quickRatingLabel');
    if (label) label.textContent = '5 / 5 — Excellent!';
  } catch (err) {
    console.error('Quick rating error:', err);
    showToast('Could not submit rating. Please try again.');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = originalHtml;
    }
  }
}

// ==========================================================================
// 10. INITIALIZATION
// ==========================================================================
document.addEventListener('DOMContentLoaded', async () => {
  // 1. Initialize UI & Cinematic Animations immediately (never block on DB/Network)
  setupReviewsCarousel();
  setupQuickRatingWidget();
  setupStarRating();
  setupDropzone();
  setupFaqs();
  setupMobileNav();
  calculateEstimate();

  setupHeroVideo();
  initFlyingBirds();
  setupShowcaseSlider();
  setupScrollExperience();

  // 2. Render default reviews immediately, then hydrate from DB if present
  currentReviews = [...DEFAULT_REVIEWS];
  renderReviews();
  updateRatingDashboard();

  await openDatabase();
  await refreshReviews();

  // 3. Send once-per-session visitor notification
  notifyOwnerOnVisit();
});
