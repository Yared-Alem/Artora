/**
 * ARTORA — Explore, Artwork Gallery & Artists Directory Filtering
 * Powers pages/explore.html, pages/gallery.html, and pages/artists.html
 */
(function () {
  'use strict';

  const ARTORA = (window.ARTORA = window.ARTORA || {});

  function renderArtworkCards(container, artworks) {
    if (!container) return;
    const { escapeHtml, formatPrice, assetUrl } = ARTORA.utils;

    if (artworks.length === 0) {
      container.innerHTML = `
        <p style="grid-column: 1 / -1; color: var(--color-text-muted); padding: 1.5rem 0;">
          No artworks match your current filter. Try another category or search term.
        </p>`;
      return;
    }

    container.innerHTML = artworks
      .map((art) => {
        const isSold = art.availability.toLowerCase().includes('sold');
        const badgeClass = isSold
          ? 'badge--sold'
          : art.availability.toLowerCase().includes('limited')
            ? 'badge--limited'
            : 'badge--available';

        const artistObj = ARTORA.data.artists[art.artistId] || {};
        const artistAvatar = artistObj.avatar || 'images/artists/artist-default.svg';

        return `
          <article class="artwork-card" data-artwork-id="${escapeHtml(art.id)}">
            <div class="artwork-card__media">
              <span class="artwork-card__artist-badge">
                <img src="${escapeHtml(assetUrl(artistAvatar))}" alt="${escapeHtml(art.artistName)}">
                <span>${escapeHtml(art.artistName)}</span>
              </span>
              <img src="${escapeHtml(assetUrl(art.image))}" alt="${escapeHtml(art.title)}">
              <button type="button" class="artwork-card__save" data-save-artwork="${escapeHtml(art.id)}" aria-label="Save ${escapeHtml(art.title)}">&#9825;</button>
            </div>
            <div class="artwork-card__body">
              <div class="artwork-card__top">
                <span class="artwork-card__category">${escapeHtml(art.category)}</span>
                <span class="badge ${badgeClass}">${escapeHtml(art.availability)}</span>
              </div>
              <h3 class="artwork-card__title">${escapeHtml(art.title)}</h3>
              <p class="artwork-card__artist">by ${escapeHtml(art.artistName)}</p>
              <div class="artwork-card__price-row">
                <span class="artwork-card__price">${formatPrice(art.price)}</span>
                <span class="artwork-card__dimensions">${escapeHtml(art.dimensions)}</span>
              </div>
              <div class="artwork-card__actions">
                <a href="artwork-details.html?id=${escapeHtml(art.id)}" class="btn btn--outline btn--sm">View Details</a>
                ${
                  isSold
                    ? '<button type="button" class="btn btn--dark btn--sm" disabled>Sold Out</button>'
                    : `<button type="button" class="btn btn--primary btn--sm" data-order-artwork="${escapeHtml(art.id)}">Order</button>`
                }
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    if (ARTORA.initArtistShowcases) ARTORA.initArtistShowcases();
    if (ARTORA.i18n) ARTORA.i18n.applyTranslations();
  }

  function initArtworkFilterPage(gridId, searchId, pillsId, availabilitySelectId) {
    const grid = document.getElementById(gridId);
    if (!grid) return;

    const searchInput = document.getElementById(searchId);
    const pills = document.querySelectorAll(`#${pillsId} [data-filter-cat]`);
    const availSelect = availabilitySelectId ? document.getElementById(availabilitySelectId) : null;

    const urlParams = new URLSearchParams(window.location.search);
    let selectedCategory = urlParams.get('category') || 'All';

    function updateActivePill() {
      pills.forEach((pill) => {
        pill.classList.toggle('is-active', pill.dataset.filterCat === selectedCategory);
      });
    }

    function applyFilters() {
      const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
      const availOnly = availSelect ? availSelect.value === 'available' : false;

      const filtered = Object.values(ARTORA.data.artworks).filter((art) => {
        const matchesCat = selectedCategory === 'All' || art.category === selectedCategory;
        const matchesQuery =
          !q ||
          art.title.toLowerCase().includes(q) ||
          art.artistName.toLowerCase().includes(q) ||
          art.category.toLowerCase().includes(q);
        const matchesAvail = !availOnly || !art.availability.toLowerCase().includes('sold');
        return matchesCat && matchesQuery && matchesAvail;
      });

      renderArtworkCards(grid, filtered);
    }

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        selectedCategory = pill.dataset.filterCat;
        updateActivePill();
        applyFilters();
      });
    });

    if (searchInput) searchInput.addEventListener('input', applyFilters);
    if (availSelect) availSelect.addEventListener('change', applyFilters);

    updateActivePill();
    applyFilters();
  }

  function initArtistsDirectory() {
    const grid = document.getElementById('artists-directory-grid');
    if (!grid) return;

    const searchInput = document.getElementById('artist-search');
    const specialtySelect = document.getElementById('artist-specialty');
    const locationSelect = document.getElementById('artist-location');
    const { escapeHtml, assetUrl } = ARTORA.utils;

    function render() {
      const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
      const spec = specialtySelect ? specialtySelect.value.toLowerCase() : 'all';
      const loc = locationSelect ? locationSelect.value.toLowerCase() : 'all';

      const list = Object.values(ARTORA.data.artists).filter((artist) => {
        const matchQ = !q || artist.name.toLowerCase().includes(q) || artist.specialty.toLowerCase().includes(q);
        const matchSpec = spec === 'all' || artist.specialty.toLowerCase().includes(spec);
        const matchLoc = loc === 'all' || artist.location.toLowerCase().includes(loc);
        return matchQ && matchSpec && matchLoc;
      });

      if (list.length === 0) {
        grid.innerHTML = `<p style="grid-column: 1 / -1; color: var(--color-text-muted);">No artists matched your filter.</p>`;
        return;
      }

      grid.innerHTML = list
        .map((artist) => {
          const portfolio = (artist.portfolio && artist.portfolio.length ? artist.portfolio : ['images/banners/hero-gallery.svg']).slice(0, 4);
          const slides = portfolio
            .map((src, i) => `<img src="${escapeHtml(assetUrl(src))}" alt="${escapeHtml(artist.name)} showcase ${i + 1}" class="artist-card__slide ${i === 0 ? 'is-active' : ''}">`)
            .join('');
          const thumbs = portfolio
            .map((src, i) => `<div class="artist-card__thumb ${i === 0 ? 'is-active' : ''}"><img src="${escapeHtml(assetUrl(src))}" alt="${escapeHtml(artist.name)} work ${i + 1}"></div>`)
            .join('');

          return `
            <article class="artist-card">
              <div class="artist-card__top">
                <img src="${escapeHtml(assetUrl(artist.avatar))}" alt="${escapeHtml(artist.name)}" class="artist-card__avatar">
                <div>
                  <h3 class="artist-card__name">${escapeHtml(artist.name)}</h3>
                  <div class="artist-card__specialty">${escapeHtml(artist.specialty)}</div>
                  <div class="artist-card__location">${escapeHtml(artist.location)}</div>
                </div>
              </div>
              <div class="artist-card__showcase">
                ${slides}
                <span class="artist-card__slide-counter">1 / ${portfolio.length}</span>
              </div>
              <div class="artist-card__portfolio">${thumbs}</div>
              <p class="artist-card__bio">${escapeHtml(artist.bio)}</p>
              <a href="artist-profile.html?id=${escapeHtml(artist.id)}" class="btn btn--outline btn--full btn--sm">View Profile</a>
            </article>
          `;
        })
        .join('');
      if (ARTORA.initArtistShowcases) ARTORA.initArtistShowcases();
      if (ARTORA.i18n) ARTORA.i18n.applyTranslations();
    }

    [searchInput, specialtySelect, locationSelect].forEach((el) => {
      if (el) el.addEventListener('input', render);
      if (el) el.addEventListener('change', render);
    });

    render();
  }

  function initArtistProfilePage() {
    const headerEl = document.getElementById('artist-profile-header');
    const worksGrid = document.getElementById('artist-artworks-grid');
    if (!headerEl || !worksGrid) return;

    const params = new URLSearchParams(window.location.search);
    const artistId = params.get('id') || 'dawit';
    const artist = ARTORA.data.artists[artistId] || Object.values(ARTORA.data.artists)[0];
    const { escapeHtml, assetUrl } = ARTORA.utils;

    const portfolioSlides = (artist.portfolio && artist.portfolio.length ? artist.portfolio : ['images/banners/hero-gallery.svg'])
      .map((src, i) => `<img src="${escapeHtml(assetUrl(src))}" alt="${escapeHtml(artist.name)} studio cover ${i + 1}" class="artist-card__slide ${i === 0 ? 'is-active' : ''}">`)
      .join('');
    headerEl.innerHTML = `
      <div class="profile-banner" data-artist-showcase="true">
        ${portfolioSlides}
      </div>
      <div class="profile-header-card">
        <div class="profile-header-card__identity">
          <img src="${escapeHtml(assetUrl(artist.avatar))}" alt="${escapeHtml(artist.name)}" class="profile-header-card__avatar">
          <div>
            <span class="eyebrow" style="margin-bottom: 0.35rem;">Verified Artist</span>
            <h1 class="section-title" style="margin-bottom: 0.2rem;">${escapeHtml(artist.name)}</h1>
            <div class="artist-card__specialty">${escapeHtml(artist.specialty)} &middot; ${escapeHtml(artist.location)}</div>
            <p style="font-size: var(--text-sm); color: var(--color-text-muted); margin-top: 0.55rem;">${escapeHtml(artist.bio)}</p>
          </div>
        </div>
        <div class="profile-header-card__actions">
          <button type="button" class="btn btn--outline" id="follow-artist-btn">Save Favorite Artist</button>
          <a href="custom-order.html?artist=${encodeURIComponent(artist.name)}" class="btn btn--primary">Request Custom Artwork</a>
        </div>
      </div>
    `;

    const followBtn = document.getElementById('follow-artist-btn');
    if (followBtn) {
      followBtn.addEventListener('click', () => {
        ARTORA.auth.requireAuth(
          `Sign in or register to save ${artist.name} to your favorite artists.`,
          () => {
            followBtn.textContent = 'Saved in Favorites';
            ARTORA.utils.showToast(`Saved ${artist.name} to your favorite artists.`);
          }
        );
      });
    }

    const artistWorks = Object.values(ARTORA.data.artworks).filter((w) => w.artistId === artist.id);
    const heading = document.getElementById('artist-works-heading');
    if (heading) heading.textContent = `Artworks by ${artist.name}`;
    renderArtworkCards(worksGrid, artistWorks);
    if (ARTORA.initArtistShowcases) ARTORA.initArtistShowcases();
    if (ARTORA.i18n) ARTORA.i18n.applyTranslations();
  }

  function initArtworkDetailsPage() {
    const container = document.getElementById('artwork-detail-container');
    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    const artId = params.get('id') || 'art-1';
    const art = ARTORA.data.artworks[artId] || Object.values(ARTORA.data.artworks)[0];
    const artist = ARTORA.data.artists[art.artistId];
    const { escapeHtml, formatPrice, assetUrl } = ARTORA.utils;
    const isSold = art.availability.toLowerCase().includes('sold');
    const badgeClass = isSold
      ? 'badge--sold'
      : art.availability.toLowerCase().includes('limited')
        ? 'badge--limited'
        : 'badge--available';

    container.innerHTML = `
      <div class="artwork-detail-layout">
        <div class="artwork-detail-frame">
          <img src="${escapeHtml(assetUrl(art.image))}" alt="${escapeHtml(art.title)}">
        </div>
        <div>
          <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.75rem;">
            <span class="eyebrow" style="margin-bottom: 0;">${escapeHtml(art.category)}</span>
            <span class="badge ${badgeClass}">${escapeHtml(art.availability)}</span>
          </div>
          <h1 class="section-title" style="margin-bottom: 0.4rem;">${escapeHtml(art.title)}</h1>
          <p style="font-size: var(--text-base); color: var(--color-text-muted); margin-bottom: 1rem;">
            by <a href="artist-profile.html?id=${escapeHtml(art.artistId)}" style="color: var(--color-accent); font-weight: 500;">${escapeHtml(art.artistName)}</a>
            ${artist ? ` &middot; ${escapeHtml(artist.location)}` : ''}
          </p>
          <div class="quick-view__price">${formatPrice(art.price)}</div>
          <p style="color: var(--color-text-muted); font-size: var(--text-sm); margin-bottom: 1rem;">
            ${escapeHtml(art.description)}
          </p>

          <div class="artwork-detail-meta">
            <div><span class="artwork-detail-meta__label">Medium</span><span class="artwork-detail-meta__value">${escapeHtml(art.medium)}</span></div>
            <div><span class="artwork-detail-meta__label">Dimensions</span><span class="artwork-detail-meta__value">${escapeHtml(art.dimensions)}</span></div>
            <div><span class="artwork-detail-meta__label">Category</span><span class="artwork-detail-meta__value">${escapeHtml(art.category)}</span></div>
            <div><span class="artwork-detail-meta__label">Availability</span><span class="artwork-detail-meta__value">${escapeHtml(art.availability)}</span></div>
          </div>

          <div style="display: flex; flex-wrap: wrap; gap: 0.85rem;">
            ${
              isSold
                ? '<button type="button" class="btn btn--dark" disabled>Sold Out</button>'
                : `<button type="button" class="btn btn--primary" data-order-artwork="${escapeHtml(art.id)}">Add to Cart &amp; Order</button>`
            }
            <button type="button" class="btn btn--outline" data-save-artwork="${escapeHtml(art.id)}">Save to Favorites</button>
            <a href="artist-profile.html?id=${escapeHtml(art.artistId)}" class="btn btn--ghost">View Artist Profile</a>
          </div>
        </div>
      </div>
    `;
    if (ARTORA.initArtistShowcases) ARTORA.initArtistShowcases();
    if (ARTORA.i18n) ARTORA.i18n.applyTranslations();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initArtworkFilterPage('explore-artwork-grid', 'explore-search', 'explore-category-pills', null);
    initArtworkFilterPage('gallery-artwork-grid', 'gallery-search', 'gallery-category-pills', 'gallery-availability');
    initArtistsDirectory();
    initArtistProfilePage();
    initArtworkDetailsPage();
  });
})();
