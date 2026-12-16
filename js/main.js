/**
 * ARTORA — Core Data, Shared Utilities & Homepage Interactions
 * Stage 1 Frontend Prototype (Vanilla JavaScript)
 */
(function () {
  'use strict';

  const ARTORA = (window.ARTORA = window.ARTORA || {});

  /* ------------------------------------------------------------------------
     Catalog & Seed Data loaded from js/mock-data.js (ARTORA.mockData)
     ------------------------------------------------------------------------ */
  const MOCK = ARTORA.mockData || {};

  ARTORA.data = {
    artists: JSON.parse(JSON.stringify(MOCK.artists || {})),
    artworks: JSON.parse(JSON.stringify(MOCK.artworks || {}))
  };

  /* ------------------------------------------------------------------------
     Shared UI & Path Utilities (works from root, pages, and dashboards)
     ------------------------------------------------------------------------ */
  const normalizedPath = window.location.pathname.replace(/\\/g, '/');
  const BASE_PATH = normalizedPath.includes('/dashboard/')
    ? '../../'
    : normalizedPath.includes('/pages/')
      ? '../'
      : '';

  /* ------------------------------------------------------------------------
     Persistent Prototype Store (localStorage backed by ARTORA.mockData)
     ------------------------------------------------------------------------ */
  const SUBMISSIONS_KEY = 'artora_artist_works';
  const APPLICATIONS_KEY = 'artora_artist_applications';
  const CATEGORIES_KEY = 'artora_categories';
  const ORDERS_KEY = 'artora_orders';
  const CUSTOM_REQUESTS_KEY = 'artora_custom_requests';
  const ACCOUNTS_KEY = 'artora_accounts';
  const REPORTS_KEY = 'artora_reports';
  const NOTIFICATIONS_KEY = 'artora_notifications';
  const ARTIST_PROFILES_MAP_KEY = 'artora_artist_profiles_map';

  const DEFAULT_ORDERS = MOCK.orders || [];
  const DEFAULT_CUSTOM_REQUESTS = MOCK.customRequests || [];
  const DEFAULT_ACCOUNTS = MOCK.accounts || [];
  const DEFAULT_REPORTS = MOCK.reports || [];
  const DEFAULT_NOTIFICATIONS = MOCK.notifications || [];
  const DEFAULT_SUBMISSIONS = MOCK.submissions || [];
  const DEFAULT_APPLICATIONS = MOCK.applications || [];
  const DEFAULT_CATEGORIES = MOCK.categories || [];

  function readJsonStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) {
        localStorage.setItem(key, JSON.stringify(fallback));
        return JSON.parse(JSON.stringify(fallback));
      }
      return JSON.parse(raw);
    } catch {
      return JSON.parse(JSON.stringify(fallback));
    }
  }

  function writeJsonStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  ARTORA.store = {
    getSubmissions() {
      return readJsonStorage(SUBMISSIONS_KEY, DEFAULT_SUBMISSIONS);
    },
    saveSubmissions(list) {
      writeJsonStorage(SUBMISSIONS_KEY, list);
    },
    getApprovedSubmissions() {
      return this.getSubmissions().filter((item) => item.status === 'approved');
    },
    getApplications() {
      return readJsonStorage(APPLICATIONS_KEY, DEFAULT_APPLICATIONS);
    },
    saveApplications(list) {
      writeJsonStorage(APPLICATIONS_KEY, list);
    },
    getCategories() {
      return readJsonStorage(CATEGORIES_KEY, DEFAULT_CATEGORIES);
    },
    saveCategories(list) {
      writeJsonStorage(CATEGORIES_KEY, list);
    },
    getOrders() {
      return readJsonStorage(ORDERS_KEY, DEFAULT_ORDERS);
    },
    saveOrders(list) {
      writeJsonStorage(ORDERS_KEY, list);
    },
    getCustomRequests() {
      return readJsonStorage(CUSTOM_REQUESTS_KEY, DEFAULT_CUSTOM_REQUESTS);
    },
    saveCustomRequests(list) {
      writeJsonStorage(CUSTOM_REQUESTS_KEY, list);
    },
    getAccounts() {
      const stored = readJsonStorage(ACCOUNTS_KEY, DEFAULT_ACCOUNTS);
      let changed = false;
      DEFAULT_ACCOUNTS.forEach((seed) => {
        const match = stored.find((a) => a.email.toLowerCase() === seed.email.toLowerCase());
        if (!match) {
          stored.push(JSON.parse(JSON.stringify(seed)));
          changed = true;
        } else {
          if (!match.password) {
            match.password = seed.password;
            changed = true;
          }
          if (!match.username) {
            match.username = seed.username;
            changed = true;
          }
        }
      });
      if (changed) writeJsonStorage(ACCOUNTS_KEY, stored);
      return stored;
    },
    saveAccounts(list) {
      writeJsonStorage(ACCOUNTS_KEY, list);
    },
    getReports() {
      return readJsonStorage(REPORTS_KEY, DEFAULT_REPORTS);
    },
    saveReports(list) {
      writeJsonStorage(REPORTS_KEY, list);
    },
    getNotifications() {
      return readJsonStorage(NOTIFICATIONS_KEY, DEFAULT_NOTIFICATIONS);
    },
    saveNotifications(list) {
      writeJsonStorage(NOTIFICATIONS_KEY, list);
    },
    addNotification(role, message) {
      const list = this.getNotifications();
      list.unshift({
        id: 'NOTIF-' + Date.now(),
        role,
        message,
        read: false,
        createdAt: new Date().toISOString().slice(0, 10)
      });
      this.saveNotifications(list);
    },
    getArtistProfilesMap() {
      return readJsonStorage(ARTIST_PROFILES_MAP_KEY, {});
    },
    getArtistProfileForUser(user) {
      if (!user) return ARTORA.data.artists.dawit || Object.values(ARTORA.data.artists)[0];
      const map = this.getArtistProfilesMap();
      const key = user.id || user.email;
      if (map[key]) return map[key];

      const uname = (user.username || '').toLowerCase();
      if (uname && ARTORA.data.artists[uname]) {
        return { ...ARTORA.data.artists[uname], email: user.email };
      }

      return {
        id: key,
        name: user.name,
        email: user.email,
        specialty: 'Contemporary Ethiopian Art',
        location: 'Addis Ababa, Ethiopia',
        avatar: 'images/artists/artist-default.svg',
        bio: `Independent artist ${user.name} creating original works on ARTORA.`,
        portfolio: []
      };
    },
    saveArtistProfileForUser(user, profile) {
      const map = this.getArtistProfilesMap();
      const key = (profile && profile.id) || (user && (user.id || user.email)) || 'default';
      map[key] = profile;
      writeJsonStorage(ARTIST_PROFILES_MAP_KEY, map);
    }
  };

  function syncApprovedArtworksToCatalog() {
    const profilesMap = ARTORA.store.getArtistProfilesMap();
    Object.keys(profilesMap).forEach((key) => {
      const p = profilesMap[key];
      if (!p || !p.id) return;
      ARTORA.data.artists[p.id] = {
        ...(ARTORA.data.artists[p.id] || {}),
        ...p
      };
    });

    const approved = ARTORA.store.getApprovedSubmissions();
    approved.forEach((sub) => {
      const aid = sub.artistId || 'dawit';
      if (!ARTORA.data.artists[aid]) {
        ARTORA.data.artists[aid] = {
          id: aid,
          name: sub.artistName,
          specialty: sub.category || 'Independent Artist',
          location: 'Ethiopia',
          avatar: sub.artistAvatar || 'images/artists/artist-default.svg',
          bio: `${sub.artistName} is an independent artist sharing original works on ARTORA.`,
          portfolio: [sub.image]
        };
      } else if (sub.image && !ARTORA.data.artists[aid].portfolio.includes(sub.image)) {
        ARTORA.data.artists[aid].portfolio.unshift(sub.image);
      }

      if (sub.postType === 'sale') {
        ARTORA.data.artworks[sub.id] = {
          id: sub.id,
          title: sub.title,
          artistId: aid,
          artistName: sub.artistName,
          category: sub.category,
          style: sub.category,
          price: Number(sub.price) || 2500,
          popularity: 90,
          createdAt: sub.submittedAt || '2026-12-16',
          trending: true,
          availability: sub.availability || 'Available',
          dimensions: sub.dimensions || '50 × 70 cm',
          medium: sub.medium || sub.category,
          image: sub.image,
          description: sub.caption
        };
      }
    });
  }

  syncApprovedArtworksToCatalog();

  ARTORA.utils = {
    assetUrl(path) {
      if (!path) return '';
      if (/^(https?:|data:|blob:|\/|\.\.\/)/.test(path)) return path;
      return BASE_PATH + path;
    },

    pageUrl(path) {
      if (!path) return '';
      if (/^(https?:|\/|\.\.\/)/.test(path)) return path;
      return BASE_PATH + path;
    },

    escapeHtml(value) {
      return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },

    formatPrice(amount) {
      return Number(amount).toLocaleString('en-US') + ' Br';
    },

    openModal(modalId) {
      const modal = document.getElementById(modalId);
      if (!modal) return;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');
    },

    closeModal(modalId) {
      const modal = document.getElementById(modalId);
      if (!modal) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      const anyOpen = document.querySelector('.modal.is-open, .drawer.is-open, .mobile-nav.is-open');
      if (!anyOpen) {
        document.body.classList.remove('no-scroll');
      }
    },

    showToast(message) {
      const container = document.getElementById('toast-container');
      if (!container) return;
      const toast = document.createElement('div');
      toast.className = 'toast';
      toast.textContent = message;
      container.appendChild(toast);
      setTimeout(() => {
        toast.remove();
      }, 3600);
    }
  };

  /* ------------------------------------------------------------------------
     Category Filtering & Detail Quick-View Previews
     ------------------------------------------------------------------------ */
  function initCategoryFiltering() {
    const categoryCards = document.querySelectorAll('.category-card[data-category]');
    const artworkCards = document.querySelectorAll('.artwork-card[data-category]');
    const statusLabel = document.getElementById('artwork-filter-status');
    const resetButtons = [
      document.getElementById('reset-category-filter'),
      document.getElementById('show-all-artworks-btn')
    ].filter(Boolean);

    function applyFilter(selectedCategory) {
      let visibleCount = 0;

      categoryCards.forEach((card) => {
        card.classList.toggle('is-selected', card.dataset.category === selectedCategory);
      });

      artworkCards.forEach((card) => {
        const matches = !selectedCategory || card.dataset.category === selectedCategory;
        card.style.display = matches ? '' : 'none';
        if (matches) visibleCount += 1;
      });

      if (statusLabel) {
        statusLabel.textContent = selectedCategory
          ? `Showing ${visibleCount} curated piece${visibleCount === 1 ? '' : 's'} in ${selectedCategory}.`
          : 'Showing original works and limited editions ready for your collection.';
      }
    }

    categoryCards.forEach((card) => {
      card.addEventListener('click', () => {
        const isAlreadySelected = card.classList.contains('is-selected');
        const nextCategory = isAlreadySelected ? null : card.dataset.category;
        applyFilter(nextCategory);
        const gallerySection = document.getElementById('featured-artwork');
        if (gallerySection && nextCategory) {
          gallerySection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });

    resetButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        applyFilter(null);
        const gallerySection = document.getElementById('featured-artwork');
        if (gallerySection) {
          gallerySection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  function openArtworkPreview(artworkId) {
    const artwork = ARTORA.data.artworks[artworkId];
    const target = document.getElementById('detail-modal-content');
    if (!artwork || !target) return;

    const { escapeHtml, formatPrice, assetUrl } = ARTORA.utils;
    const isSold = artwork.availability.toLowerCase().includes('sold');

    target.innerHTML = `
      <div class="quick-view">
        <img src="${escapeHtml(assetUrl(artwork.image))}" alt="${escapeHtml(artwork.title)}" class="quick-view__img">
        <div>
          <span class="eyebrow">${escapeHtml(artwork.category)}</span>
          <h2 class="modal__title" id="detail-modal-title">${escapeHtml(artwork.title)}</h2>
          <p class="artwork-card__artist">by ${escapeHtml(artwork.artistName)}</p>
          <div class="quick-view__price">${formatPrice(artwork.price)}</div>
          <p style="font-size: var(--text-sm); color: var(--color-text-muted); margin-bottom: 1rem;">
            ${escapeHtml(artwork.description)}
          </p>
          <div class="form-note">
            <strong>Medium:</strong> ${escapeHtml(artwork.medium)}<br>
            <strong>Dimensions:</strong> ${escapeHtml(artwork.dimensions)}<br>
            <strong>Status:</strong> ${escapeHtml(artwork.availability)}
          </div>
          <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
            ${
              isSold
                ? '<button type="button" class="btn btn--dark" disabled>Sold Out</button>'
                : `<button type="button" class="btn btn--primary" data-modal-order="${escapeHtml(artwork.id)}">Order Artwork</button>`
            }
            <a href="${escapeHtml(ARTORA.utils.pageUrl('pages/artwork-details.html?id=' + encodeURIComponent(artwork.id)))}" class="btn btn--outline">Full Details</a>
            <button type="button" class="btn btn--ghost" data-modal-artist="${escapeHtml(artwork.artistId)}">View Artist</button>
          </div>
        </div>
      </div>
    `;

    const orderBtn = target.querySelector('[data-modal-order]');
    if (orderBtn) {
      orderBtn.addEventListener('click', () => {
        ARTORA.utils.closeModal('detail-modal');
        if (ARTORA.cart && ARTORA.cart.handleOrderClick) {
          ARTORA.cart.handleOrderClick(artwork.id);
        }
      });
    }

    const artistBtn = target.querySelector('[data-modal-artist]');
    if (artistBtn) {
      artistBtn.addEventListener('click', () => {
        openArtistPreview(artwork.artistId);
      });
    }

    ARTORA.utils.openModal('detail-modal');
    if (ARTORA.i18n) ARTORA.i18n.applyTranslations();
  }

  function openArtistPreview(artistId) {
    const artist = ARTORA.data.artists[artistId];
    const target = document.getElementById('detail-modal-content');
    if (!artist || !target) return;

    const { escapeHtml, assetUrl } = ARTORA.utils;
    const thumbsHtml = artist.portfolio
      .map(
        (src, idx) =>
          `<div class="artist-card__thumb"><img src="${escapeHtml(assetUrl(src))}" alt="${escapeHtml(artist.name)} portfolio ${idx + 1}"></div>`
      )
      .join('');

    target.innerHTML = `
      <div class="artist-card__top" style="margin-bottom: 1.25rem;">
        <img src="${escapeHtml(assetUrl(artist.avatar))}" alt="${escapeHtml(artist.name)}" class="artist-card__avatar" style="width: 78px; height: 78px;">
        <div>
          <span class="eyebrow" style="margin-bottom: 0.35rem;">Verified ARTORA Artist</span>
          <h2 class="modal__title" id="detail-modal-title" style="margin-bottom: 0.2rem;">${escapeHtml(artist.name)}</h2>
          <div class="artist-card__specialty">${escapeHtml(artist.specialty)} &middot; ${escapeHtml(artist.location)}</div>
        </div>
      </div>
      <p style="font-size: var(--text-sm); color: var(--color-text-muted); margin-bottom: 1.25rem;">
        ${escapeHtml(artist.bio)}
      </p>
      <h3 style="font-size: 0.9rem; margin-bottom: 0.65rem;">Selected Portfolio</h3>
      <div class="artist-card__portfolio" style="margin-bottom: 1.35rem;">
        ${thumbsHtml}
      </div>
      <div style="display: flex; gap: 0.75rem; flex-wrap: wrap;">
        <a href="${escapeHtml(ARTORA.utils.pageUrl('pages/artist-profile.html?id=' + encodeURIComponent(artist.id)))}" class="btn btn--primary">Open Full Profile</a>
        <button type="button" class="btn btn--outline" id="preview-commission-artist">Request Custom Artwork</button>
        <button type="button" class="btn btn--ghost" data-close-modal="detail-modal">Close</button>
      </div>
    `;

    const commissionBtn = target.querySelector('#preview-commission-artist');
    if (commissionBtn) {
      commissionBtn.addEventListener('click', () => {
        ARTORA.utils.closeModal('detail-modal');
        if (ARTORA.auth && ARTORA.auth.requireAuth) {
          ARTORA.auth.requireAuth(
            `Sign in or register to submit a custom artwork commission for ${artist.name}.`,
            () => {
              ARTORA.utils.showToast(`Custom commission draft opened for ${artist.name} (full builder in Stage 5).`);
            }
          );
        }
      });
    }

    ARTORA.utils.openModal('detail-modal');
    if (ARTORA.i18n) ARTORA.i18n.applyTranslations();
  }

  function initGlobalModalHandlers() {
    document.addEventListener('click', (event) => {
      const closeTarget = event.target.closest('[data-close-modal]');
      if (closeTarget) {
        ARTORA.utils.closeModal(closeTarget.dataset.closeModal);
        return;
      }

      const artworkTrigger = event.target.closest('[data-view-artwork]');
      if (artworkTrigger) {
        openArtworkPreview(artworkTrigger.dataset.viewArtwork);
        return;
      }

      const artistTrigger = event.target.closest('[data-view-artist]');
      if (artistTrigger) {
        openArtistPreview(artistTrigger.dataset.viewArtist);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      document.querySelectorAll('.modal.is-open').forEach((m) => ARTORA.utils.closeModal(m.id));
      if (ARTORA.cart && ARTORA.cart.closeDrawer) ARTORA.cart.closeDrawer();
      if (ARTORA.nav && ARTORA.nav.closeMobileNav) ARTORA.nav.closeMobileNav();
    });
  }

  function initArtistShowcases() {
    const cards = document.querySelectorAll('.artist-card, .profile-banner[data-artist-showcase]');
    cards.forEach((card, cardIdx) => {
      if (card.dataset.showcaseBound === 'true') return;
      const slides = card.querySelectorAll('.artist-card__slide');
      if (slides.length < 2) return;

      card.dataset.showcaseBound = 'true';
      const thumbs = card.querySelectorAll('.artist-card__thumb');
      const counter = card.querySelector('.artist-card__slide-counter');
      let current = 0;
      let paused = false;

      function showSlide(nextIdx) {
        current = (nextIdx + slides.length) % slides.length;
        slides.forEach((s, idx) => s.classList.toggle('is-active', idx === current));
        thumbs.forEach((t, idx) => t.classList.toggle('is-active', idx === current));
        if (counter) counter.textContent = `${current + 1} / ${slides.length}`;
      }

      thumbs.forEach((thumb, idx) => {
        thumb.addEventListener('click', () => showSlide(idx));
      });

      card.addEventListener('mouseenter', () => {
        paused = true;
      });
      card.addEventListener('mouseleave', () => {
        paused = false;
      });

      showSlide(0);
      setTimeout(() => {
        setInterval(() => {
          if (!paused && document.body.contains(card)) {
            showSlide(current + 1);
          }
        }, 2800);
      }, cardIdx * 550);
    });
  }

  ARTORA.openArtworkPreview = openArtworkPreview;
  ARTORA.openArtistPreview = openArtistPreview;
  ARTORA.initArtistShowcases = initArtistShowcases;

  document.addEventListener('DOMContentLoaded', () => {
    initCategoryFiltering();
    initGlobalModalHandlers();
    initArtistShowcases();
  });
})();
