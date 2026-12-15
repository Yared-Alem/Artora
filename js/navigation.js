/**
 * ARTORA — Navigation, Sticky Header & Search Overlay
 */
(function () {
  'use strict';

  const ARTORA = (window.ARTORA = window.ARTORA || {});

  function initStickyHeader() {
    const header = document.getElementById('site-header');
    if (!header) return;

    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 18);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initMobileNav() {
    const mobileNav = document.getElementById('mobile-nav');
    const openBtn = document.getElementById('mobile-nav-open');
    if (!mobileNav || !openBtn) return;

    function openMobileNav() {
      mobileNav.classList.add('is-open');
      mobileNav.setAttribute('aria-hidden', 'false');
      openBtn.setAttribute('aria-expanded', 'true');
      document.body.classList.add('no-scroll');
    }

    function closeMobileNav() {
      mobileNav.classList.remove('is-open');
      mobileNav.setAttribute('aria-hidden', 'true');
      openBtn.setAttribute('aria-expanded', 'false');
      if (!document.querySelector('.modal.is-open, .drawer.is-open')) {
        document.body.classList.remove('no-scroll');
      }
    }

    openBtn.addEventListener('click', openMobileNav);
    mobileNav.querySelectorAll('[data-close-mobile-nav]').forEach((el) => {
      el.addEventListener('click', closeMobileNav);
    });

    ARTORA.nav = { closeMobileNav };
  }

  function initActiveNavLinks() {
    const links = document.querySelectorAll('.nav-links .nav-link');
    links.forEach((link) => {
      link.addEventListener('click', () => {
        links.forEach((item) => item.classList.remove('is-active'));
        link.classList.add('is-active');
      });
    });
  }

  function initSearchOverlay() {
    const openSearchBtn = document.getElementById('open-search-btn');
    const searchInput = document.getElementById('search-input');
    const resultsContainer = document.getElementById('search-results');
    if (!openSearchBtn || !searchInput || !resultsContainer) return;

    function renderResults(query) {
      const q = query.trim().toLowerCase();
      const { artists, artworks } = ARTORA.data;
      const { escapeHtml, formatPrice, assetUrl } = ARTORA.utils;

      const matchedArtists = Object.values(artists).filter(
        (a) =>
          !q ||
          a.name.toLowerCase().includes(q) ||
          a.specialty.toLowerCase().includes(q) ||
          a.location.toLowerCase().includes(q)
      );

      const matchedArtworks = Object.values(artworks).filter(
        (w) =>
          !q ||
          w.title.toLowerCase().includes(q) ||
          w.category.toLowerCase().includes(q) ||
          w.artistName.toLowerCase().includes(q)
      );

      if (matchedArtists.length === 0 && matchedArtworks.length === 0) {
        resultsContainer.innerHTML = `
          <p style="font-size: var(--text-sm); color: var(--color-text-muted); padding: 0.75rem 0;">
            No artists or artworks matched &ldquo;${escapeHtml(query)}&rdquo;.
          </p>`;
        return;
      }

      const artistMarkup = matchedArtists
        .map(
          (a) => `
          <div class="search-result-item">
            <div class="search-result-item__left">
              <img src="${escapeHtml(assetUrl(a.avatar))}" alt="${escapeHtml(a.name)}" class="search-result-item__img" style="border-radius: 50%;">
              <div>
                <div style="font-weight: 600; font-size: var(--text-sm);">${escapeHtml(a.name)}</div>
                <div style="font-size: var(--text-xs); color: var(--color-text-muted);">Artist &middot; ${escapeHtml(a.specialty)}</div>
              </div>
            </div>
            <button type="button" class="btn btn--outline btn--sm" data-search-artist="${escapeHtml(a.id)}">Profile</button>
          </div>`
        )
        .join('');

      const artworkMarkup = matchedArtworks
        .map(
          (w) => `
          <div class="search-result-item">
            <div class="search-result-item__left">
              <img src="${escapeHtml(assetUrl(w.image))}" alt="${escapeHtml(w.title)}" class="search-result-item__img">
              <div>
                <div style="font-weight: 600; font-size: var(--text-sm);">${escapeHtml(w.title)}</div>
                <div style="font-size: var(--text-xs); color: var(--color-text-muted);">${escapeHtml(w.category)} &middot; by ${escapeHtml(w.artistName)} &middot; ${formatPrice(w.price)}</div>
              </div>
            </div>
            <button type="button" class="btn btn--primary btn--sm" data-search-artwork="${escapeHtml(w.id)}">View</button>
          </div>`
        )
        .join('');

      resultsContainer.innerHTML = artworkMarkup + artistMarkup;

      resultsContainer.querySelectorAll('[data-search-artwork]').forEach((btn) => {
        btn.addEventListener('click', () => {
          ARTORA.utils.closeModal('search-modal');
          ARTORA.openArtworkPreview(btn.dataset.searchArtwork);
        });
      });

      resultsContainer.querySelectorAll('[data-search-artist]').forEach((btn) => {
        btn.addEventListener('click', () => {
          ARTORA.utils.closeModal('search-modal');
          ARTORA.openArtistPreview(btn.dataset.searchArtist);
        });
      });

      if (ARTORA.i18n) ARTORA.i18n.applyTranslations();
    }

    openSearchBtn.addEventListener('click', () => {
      ARTORA.utils.openModal('search-modal');
      renderResults(searchInput.value);
      setTimeout(() => searchInput.focus(), 80);
    });

    searchInput.addEventListener('input', () => {
      renderResults(searchInput.value);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initStickyHeader();
    initMobileNav();
    initActiveNavLinks();
    initSearchOverlay();
  });
})();
