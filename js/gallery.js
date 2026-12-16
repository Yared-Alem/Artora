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
                    : `<button type="button" class="btn btn--primary btn--sm" data-add-cart="${escapeHtml(art.id)}">Add to Cart</button>`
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

  function initExplorePage() {
    const artistsGrid = document.getElementById('explore-artists-grid');
    const masonryGrid = document.getElementById('explore-masonry-grid');
    if (!artistsGrid || !masonryGrid) return;

    const searchInput = document.getElementById('explore-search');
    const sortSelect = document.getElementById('explore-sort');
    const pills = document.querySelectorAll('#explore-category-pills [data-filter-cat]');
    const catCards = document.querySelectorAll('#explore-category-cards [data-explore-cat]');
    const styleChipsEl = document.getElementById('explore-style-chips');
    const trendingGrid = document.getElementById('explore-trending-grid');
    const recentGrid = document.getElementById('explore-recent-grid');
    const masonryStatus = document.getElementById('explore-masonry-status');
    const { escapeHtml, assetUrl } = ARTORA.utils;

    const urlParams = new URLSearchParams(window.location.search);
    let selectedCategory = urlParams.get('category') || 'All';
    let selectedStyle = urlParams.get('style') || 'All';

    if (styleChipsEl && styleChipsEl.children.length === 0) {
      const styles = ['All'];
      Object.values(ARTORA.data.artworks).forEach((art) => {
        if (art.style && !styles.includes(art.style)) {
          styles.push(art.style);
        }
      });
      styleChipsEl.innerHTML = styles
        .map(
          (style) =>
            `<button type="button" class="style-chip" data-style-filter="${escapeHtml(style)}">${escapeHtml(
              style === 'All' ? 'All Styles' : style
            )}</button>`
        )
        .join('');
    }

    function getChipStyle(btn) {
      return btn.dataset.styleFilter || btn.dataset.exploreStyle || btn.textContent.trim();
    }

    function updateActiveControls() {
      pills.forEach((pill) => {
        pill.classList.toggle('is-active', pill.dataset.filterCat === selectedCategory);
      });
      catCards.forEach((card) => {
        card.classList.toggle('is-selected', card.dataset.exploreCat === selectedCategory);
      });
      if (styleChipsEl) {
        styleChipsEl.querySelectorAll('.style-chip').forEach((chip) => {
          chip.classList.toggle('is-active', getChipStyle(chip) === selectedStyle);
        });
      }
    }

    function sortArtworks(list, mode) {
      return list.slice().sort((a, b) => {
        if (mode === 'popular') {
          return Number(b.popularity || 0) - Number(a.popularity || 0);
        }
        if (mode === 'recent') {
          return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
        }
        const trendDiff = Number(Boolean(b.trending)) - Number(Boolean(a.trending));
        if (trendDiff !== 0) return trendDiff;
        return Number(b.popularity || 0) - Number(a.popularity || 0);
      });
    }

    function buildDiscoveryCard(art, badgeText = '') {
      const artistObj = ARTORA.data.artists[art.artistId] || {};
      const artistAvatar = artistObj.avatar || 'images/artists/artist-default.svg';
      const badgeMarkup = badgeText
        ? `<span class="badge ${art.trending ? 'badge--trending' : 'badge--available'}">${escapeHtml(badgeText)}</span>`
        : `<span class="artwork-card__dimensions">${escapeHtml(art.style || art.dimensions)}</span>`;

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
              ${badgeMarkup}
            </div>
            <h3 class="artwork-card__title">${escapeHtml(art.title)}</h3>
            <p style="font-size: var(--text-xs); color: var(--color-text-muted); margin-bottom: 1rem;">by ${escapeHtml(art.artistName)} &middot; ${escapeHtml(art.style || art.medium)}</p>
            <div class="artwork-card__actions">
              <a href="artwork-details.html?id=${escapeHtml(art.id)}" class="btn btn--primary btn--sm">View Artwork</a>
              <a href="artist-profile.html?id=${escapeHtml(art.artistId)}" class="btn btn--outline btn--sm">Explore Artist</a>
            </div>
          </div>
        </article>
      `;
    }

    function buildMasonryCard(art, idx) {
      const artistObj = ARTORA.data.artists[art.artistId] || {};
      const artistAvatar = artistObj.avatar || 'images/artists/artist-default.svg';
      const aspectClass = idx % 3 === 0 ? 'masonry-card--tall' : idx % 3 === 2 ? 'masonry-card--wide' : '';

      return `
        <article class="masonry-card ${aspectClass}" data-artwork-id="${escapeHtml(art.id)}">
          <div class="masonry-card__media">
            <span class="artwork-card__artist-badge">
              <img src="${escapeHtml(assetUrl(artistAvatar))}" alt="${escapeHtml(art.artistName)}">
              <span>${escapeHtml(art.artistName)}</span>
            </span>
            <img src="${escapeHtml(assetUrl(art.image))}" alt="${escapeHtml(art.title)}">
            <button type="button" class="artwork-card__save" data-save-artwork="${escapeHtml(art.id)}" aria-label="Save ${escapeHtml(art.title)}">&#9825;</button>
          </div>
          <div class="masonry-card__body">
            <div class="masonry-card__meta">
              <span class="artwork-card__category">${escapeHtml(art.category)}</span>
              ${art.trending ? '<span class="badge badge--trending">Trending</span>' : `<span class="artwork-card__dimensions">${escapeHtml(art.style || art.medium)}</span>`}
            </div>
            <h3 class="artwork-card__title">${escapeHtml(art.title)}</h3>
            <p style="font-size: var(--text-xs); color: var(--color-text-muted);">by ${escapeHtml(art.artistName)}${art.style ? ` &middot; ${escapeHtml(art.style)}` : ''}</p>
            <div class="masonry-card__actions">
              <a href="artwork-details.html?id=${escapeHtml(art.id)}" class="btn btn--primary btn--sm">View Artwork</a>
              <a href="artist-profile.html?id=${escapeHtml(art.artistId)}" class="btn btn--outline btn--sm">Explore Artist</a>
            </div>
          </div>
        </article>
      `;
    }

    function renderExplore() {
      const q = searchInput ? searchInput.value.trim().toLowerCase() : '';
      const sortMode = sortSelect ? sortSelect.value : 'featured';
      const allArtworks = Object.values(ARTORA.data.artworks);

      const matchedArtworks = allArtworks.filter((art) => {
        const matchesCat = selectedCategory === 'All' || art.category === selectedCategory;
        const matchesStyle = selectedStyle === 'All' || (art.style || '') === selectedStyle;
        const matchesQ =
          !q ||
          art.title.toLowerCase().includes(q) ||
          art.artistName.toLowerCase().includes(q) ||
          art.category.toLowerCase().includes(q) ||
          art.medium.toLowerCase().includes(q) ||
          (art.style || '').toLowerCase().includes(q);
        return matchesCat && matchesStyle && matchesQ;
      });

      if (trendingGrid) {
        const trendingPool = matchedArtworks.filter((art) => art.trending);
        const trendingList = sortArtworks(trendingPool.length ? trendingPool : matchedArtworks, 'popular').slice(0, 3);
        trendingGrid.innerHTML =
          trendingList.length === 0
            ? '<p style="grid-column: 1 / -1; color: var(--color-text-muted);">No trending creations matched your filter.</p>'
            : trendingList.map((art) => buildDiscoveryCard(art, 'Trending')).join('');
      }

      if (recentGrid) {
        const recentList = sortArtworks(matchedArtworks, 'recent').slice(0, 3);
        recentGrid.innerHTML =
          recentList.length === 0
            ? '<p style="grid-column: 1 / -1; color: var(--color-text-muted);">No recent creations matched your filter.</p>'
            : recentList.map((art) => buildDiscoveryCard(art, art.createdAt || 'Recent')).join('');
      }

      const sortedMasonry = sortArtworks(matchedArtworks, sortMode);
      masonryGrid.innerHTML =
        sortedMasonry.length === 0
          ? '<p style="color: var(--color-text-muted);">No artworks matched your discovery filter. Try another style, category, or search term.</p>'
          : sortedMasonry.map((art, idx) => buildMasonryCard(art, idx)).join('');

      if (masonryStatus) {
        masonryStatus.textContent = `Showing ${sortedMasonry.length} creative ${sortedMasonry.length === 1 ? 'work' : 'works'}`;
      }

      const matchedArtists = Object.values(ARTORA.data.artists).filter((artist) => {
        const hasCatWork =
          selectedCategory === 'All' ||
          allArtworks.some((w) => w.artistId === artist.id && w.category === selectedCategory) ||
          artist.specialty.toLowerCase().includes(selectedCategory.toLowerCase().split(' ')[0]);
        const hasStyleWork =
          selectedStyle === 'All' ||
          allArtworks.some((w) => w.artistId === artist.id && (w.style || '') === selectedStyle);
        const matchesQ =
          !q ||
          artist.name.toLowerCase().includes(q) ||
          artist.specialty.toLowerCase().includes(q) ||
          artist.location.toLowerCase().includes(q);
        return hasCatWork && hasStyleWork && matchesQ;
      });

      artistsGrid.innerHTML =
        matchedArtists.length === 0
          ? '<p style="grid-column: 1 / -1; color: var(--color-text-muted);">No recommended artists matched your filter.</p>'
          : matchedArtists
              .map((artist) => {
                const portfolio = (artist.portfolio && artist.portfolio.length ? artist.portfolio : ['images/banners/hero-gallery.svg']).slice(0, 4);
                const slides = portfolio
                  .map((src, i) => `<img src="${escapeHtml(assetUrl(src))}" alt="${escapeHtml(artist.name)} showcase ${i + 1}" class="artist-card__slide ${i === 0 ? 'is-active' : ''}">`)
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
                    <a href="artist-profile.html?id=${escapeHtml(artist.id)}" class="btn btn--outline btn--full btn--sm">Explore Artist</a>
                  </article>
                `;
              })
              .join('');

      if (ARTORA.initArtistShowcases) ARTORA.initArtistShowcases();
      if (ARTORA.i18n) ARTORA.i18n.applyTranslations();
    }

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        selectedCategory = pill.dataset.filterCat;
        updateActiveControls();
        renderExplore();
      });
    });

    catCards.forEach((card) => {
      card.addEventListener('click', () => {
        const nextCat = card.dataset.exploreCat;
        selectedCategory = selectedCategory === nextCat ? 'All' : nextCat;
        updateActiveControls();
        renderExplore();
        masonryGrid.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });

    if (styleChipsEl) {
      styleChipsEl.addEventListener('click', (event) => {
        const chip = event.target.closest('.style-chip');
        if (!chip) return;
        const nextStyle = getChipStyle(chip);
        selectedStyle = selectedStyle === nextStyle && nextStyle !== 'All' ? 'All' : nextStyle;
        updateActiveControls();
        renderExplore();
      });
    }

    if (searchInput) searchInput.addEventListener('input', renderExplore);
    if (sortSelect) sortSelect.addEventListener('change', renderExplore);

    updateActiveControls();
    renderExplore();
  }

  function initMarketplacePage() {
    const grid = document.getElementById('gallery-artwork-grid');
    if (!grid) return;

    const searchInput = document.getElementById('gallery-search');
    const pills = document.querySelectorAll('#gallery-category-pills [data-filter-cat]');
    const availSelect = document.getElementById('gallery-availability');
    const priceSelect = document.getElementById('gallery-price-range');
    const sortSelect = document.getElementById('gallery-sort');
    const countLabel = document.getElementById('gallery-results-count');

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
      const priceRange = priceSelect ? priceSelect.value : 'all';
      const sortMode = sortSelect ? sortSelect.value : 'newest';
      const allArtworks = Object.values(ARTORA.data.artworks);

      let filtered = allArtworks.filter((art) => {
        const matchesCat = selectedCategory === 'All' || art.category === selectedCategory;
        const matchesQuery =
          !q ||
          art.title.toLowerCase().includes(q) ||
          art.artistName.toLowerCase().includes(q) ||
          art.category.toLowerCase().includes(q);
        const matchesAvail = !availOnly || !art.availability.toLowerCase().includes('sold');

        const price = Number(art.price || 0);
        let matchesPrice = true;
        if (priceRange === 'under3000') matchesPrice = price < 3000;
        else if (priceRange === '3000to5000') matchesPrice = price >= 3000 && price <= 5000;
        else if (priceRange === 'above5000') matchesPrice = price > 5000;

        return matchesCat && matchesQuery && matchesAvail && matchesPrice;
      });

      if (sortMode === 'newest') {
        filtered = filtered.slice().sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
      } else if (sortMode === 'popular') {
        filtered = filtered.slice().sort((a, b) => Number(b.popularity || 0) - Number(a.popularity || 0));
      } else if (sortMode === 'price-asc') {
        filtered = filtered.slice().sort((a, b) => Number(a.price) - Number(b.price));
      } else if (sortMode === 'price-desc') {
        filtered = filtered.slice().sort((a, b) => Number(b.price) - Number(a.price));
      }

      if (countLabel) {
        countLabel.textContent = `Showing ${filtered.length} of ${allArtworks.length} artworks`;
      }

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
    if (priceSelect) priceSelect.addEventListener('change', applyFilters);
    if (sortSelect) sortSelect.addEventListener('change', applyFilters);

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
          <div style="display: flex; align-items: center; gap: 0.85rem; margin-bottom: 1rem;">
            ${
              artist && artist.avatar
                ? `<img src="${escapeHtml(assetUrl(artist.avatar))}" alt="${escapeHtml(art.artistName)}" style="width: 44px; height: 44px; border-radius: 50%; object-fit: cover; border: 2px solid var(--color-ochre);">`
                : ''
            }
            <p style="font-size: var(--text-base); color: var(--color-text-muted); margin: 0;">
              by <a href="artist-profile.html?id=${escapeHtml(art.artistId)}" style="color: var(--color-accent); font-weight: 600;">${escapeHtml(art.artistName)}</a>
              ${artist ? `<br><span style="font-size: var(--text-xs);">${escapeHtml(artist.specialty)} &middot; ${escapeHtml(artist.location)}</span>` : ''}
            </p>
          </div>
          <div class="quick-view__price">${formatPrice(art.price)}</div>
          <p style="color: var(--color-text-muted); font-size: var(--text-sm); margin-bottom: 1rem; white-space: pre-line;">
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
                : `<button type="button" class="btn btn--primary" data-add-cart="${escapeHtml(art.id)}">Add to Cart</button><button type="button" class="btn btn--dark" data-order-artwork="${escapeHtml(art.id)}">Order Now</button>`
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
    initExplorePage();
    initMarketplacePage();
    initArtistsDirectory();
    initArtistProfilePage();
    initArtworkDetailsPage();
  });
})();
