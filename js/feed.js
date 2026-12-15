/**
 * ARTORA — Creative Social Feed, Favorites & Custom Commission Interactions
 *
 * Likes, comments, saving favorites, and custom artwork requests are gated behind
 * authentication per Section 5, while sharing works publicly.
 */
(function () {
  'use strict';

  const ARTORA = (window.ARTORA = window.ARTORA || {});
  const LIKES_KEY = 'artora_liked_posts';
  const SAVED_KEY = 'artora_saved_artworks';
  let activeCommentPostId = null;

  function readSet(key) {
    try {
      const raw = localStorage.getItem(key);
      return new Set(raw ? JSON.parse(raw) : []);
    } catch {
      return new Set();
    }
  }

  function writeSet(key, set) {
    localStorage.setItem(key, JSON.stringify(Array.from(set)));
  }

  function syncSavedAndLikedUI() {
    const liked = readSet(LIKES_KEY);
    const saved = readSet(SAVED_KEY);

    document.querySelectorAll('[data-like-btn]').forEach((btn) => {
      const postId = btn.dataset.likeBtn;
      const isLiked = liked.has(postId);
      btn.classList.toggle('is-liked', isLiked);
      btn.setAttribute('aria-pressed', isLiked ? 'true' : 'false');

      const countEl = document.querySelector(`[data-like-count="${postId}"]`);
      if (countEl) {
        const base = Number(countEl.dataset.baseCount || countEl.textContent);
        countEl.dataset.baseCount = String(base);
        countEl.textContent = String(isLiked ? base + 1 : base);
      }
    });

    document.querySelectorAll('[data-save-artwork]').forEach((btn) => {
      const artId = btn.dataset.saveArtwork;
      const isSaved = saved.has(artId);
      btn.classList.toggle('is-saved', isSaved);
      btn.setAttribute('aria-pressed', isSaved ? 'true' : 'false');
    });
  }

  function renderApprovedFeedSubmissions() {
    const feedGrid = document.querySelector('#feed-grid, .feed-grid');
    if (!feedGrid || !ARTORA.store) return;

    const approved = ARTORA.store.getApprovedSubmissions();
    if (approved.length === 0) return;

    const { escapeHtml, assetUrl, formatPrice } = ARTORA.utils;
    approved.forEach((sub) => {
      if (feedGrid.querySelector(`[data-post-id="${sub.id}"]`)) return;
      const isSale = sub.postType === 'sale';
      const card = document.createElement('article');
      card.className = 'feed-card';
      card.dataset.postId = sub.id;
      card.innerHTML = `
        <header class="feed-card__header">
          <div class="feed-card__author">
            <img src="${escapeHtml(assetUrl(sub.artistAvatar || 'images/artists/artist-default.svg'))}" alt="${escapeHtml(sub.artistName)}" class="feed-card__avatar">
            <div>
              <span class="feed-card__author-name">${escapeHtml(sub.artistName)}</span>
              <span class="feed-card__meta">Admin Approved &middot; ${escapeHtml(sub.category)}</span>
            </div>
          </div>
          <a href="${escapeHtml(ARTORA.utils.pageUrl('pages/artist-profile.html?id=' + encodeURIComponent(sub.artistId || 'dawit')))}" class="feed-card__profile-link">View Profile</a>
        </header>
        <div class="feed-card__media">
          <img src="${escapeHtml(assetUrl(sub.image))}" alt="${escapeHtml(sub.title)}">
          <div class="feed-card__badges">
            <span class="badge ${isSale ? 'badge--sale' : 'badge--showcase'}">${isSale ? 'Available for Sale' : 'Creative Showcase'}</span>
          </div>
        </div>
        <div class="feed-card__body">
          <div class="feed-card__actions">
            <div class="feed-card__social-btns">
              <button type="button" class="social-action" data-like-btn="${escapeHtml(sub.id)}">&#9825; <span data-like-count="${escapeHtml(sub.id)}">1</span></button>
              <button type="button" class="social-action" data-comment-btn="${escapeHtml(sub.id)}">&#128172; <span data-comment-count="${escapeHtml(sub.id)}">0</span></button>
              <button type="button" class="social-action" data-share-btn="${escapeHtml(sub.id)}">Share</button>
              <button type="button" class="social-action" data-report-post="${escapeHtml(sub.title)}">Report</button>
            </div>
          </div>
          <p class="feed-card__caption"><strong>${escapeHtml(sub.artistName)}</strong> ${escapeHtml(sub.title)} &mdash; ${escapeHtml(sub.caption)}</p>
          <div class="feed-card__comments-preview" id="comments-preview-${escapeHtml(sub.id)}">Approved by ARTORA curation.</div>
          <div class="feed-card__footer">
            ${
              isSale
                ? `<span class="feed-card__price">${formatPrice(sub.price)}</span>
                   <button type="button" class="btn btn--primary btn--sm" data-order-artwork="${escapeHtml(sub.id)}">Order This Artwork</button>`
                : `<span class="feed-card__meta">Showcase Only</span>
                   <span class="badge badge--approved">Approved</span>`
            }
          </div>
        </div>
      `;
      feedGrid.prepend(card);
    });

    // Also prepend approved artworks for sale into the homepage Featured Artwork grid
    const homeArtworkGrid = document.querySelector('main .artwork-grid:not([id])');
    if (homeArtworkGrid) {
      approved
        .filter((sub) => sub.postType === 'sale')
        .forEach((sub) => {
          if (homeArtworkGrid.querySelector(`[data-artwork-id="${sub.id}"]`)) return;
          const artCard = document.createElement('article');
          artCard.className = 'artwork-card';
          artCard.dataset.artworkId = sub.id;
          artCard.innerHTML = `
            <div class="artwork-card__media">
              <span class="artwork-card__artist-badge">
                <img src="${escapeHtml(assetUrl(sub.artistAvatar || 'images/artists/artist-default.svg'))}" alt="${escapeHtml(sub.artistName)}">
                <span>${escapeHtml(sub.artistName)}</span>
              </span>
              <img src="${escapeHtml(assetUrl(sub.image))}" alt="${escapeHtml(sub.title)}">
              <button type="button" class="artwork-card__save" data-save-artwork="${escapeHtml(sub.id)}" aria-label="Save artwork">&#9825;</button>
            </div>
            <div class="artwork-card__body">
              <div class="artwork-card__top"><span class="artwork-card__category">${escapeHtml(sub.category)}</span><span class="badge badge--available">${escapeHtml(sub.availability || 'Available')}</span></div>
              <h3 class="artwork-card__title">${escapeHtml(sub.title)}</h3>
              <p class="artwork-card__artist">by ${escapeHtml(sub.artistName)}</p>
              <div class="artwork-card__price-row"><span class="artwork-card__price">${formatPrice(sub.price)}</span><span class="artwork-card__dimensions">${escapeHtml(sub.dimensions || '')}</span></div>
              <div class="artwork-card__actions">
                <button type="button" class="btn btn--outline btn--sm" data-view-artwork="${escapeHtml(sub.id)}">View Details</button>
                <button type="button" class="btn btn--primary btn--sm" data-order-artwork="${escapeHtml(sub.id)}">Order</button>
              </div>
            </div>
          `;
          homeArtworkGrid.prepend(artCard);
        });
    }

    if (ARTORA.i18n) ARTORA.i18n.applyTranslations();
  }

  function initFeedInteractions() {
    renderApprovedFeedSubmissions();
    syncSavedAndLikedUI();

    document.addEventListener('click', (event) => {
      // Like post (auth-gated)
      const likeBtn = event.target.closest('[data-like-btn]');
      if (likeBtn) {
        const postId = likeBtn.dataset.likeBtn;
        ARTORA.auth.requireAuth(
          'Sign in or register to like artist posts and curate your inspirations.',
          () => {
            const liked = readSet(LIKES_KEY);
            if (liked.has(postId)) {
              liked.delete(postId);
            } else {
              liked.add(postId);
            }
            writeSet(LIKES_KEY, liked);
            syncSavedAndLikedUI();
          }
        );
        return;
      }

      // Comment on post (auth-gated)
      const commentBtn = event.target.closest('[data-comment-btn]');
      if (commentBtn) {
        const postId = commentBtn.dataset.commentBtn;
        ARTORA.auth.requireAuth(
          'Sign in or register to leave a comment for the artist.',
          () => {
            activeCommentPostId = postId;
            ARTORA.utils.openModal('comment-modal');
            const input = document.getElementById('comment-text');
            if (input) setTimeout(() => input.focus(), 80);
          }
        );
        return;
      }

      // Share post (publicly allowed)
      const shareBtn = event.target.closest('[data-share-btn]');
      if (shareBtn) {
        const shareUrl = `${window.location.href.split('#')[0]}#${shareBtn.dataset.shareBtn}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareUrl).catch(() => {});
        }
        ARTORA.utils.showToast('Post link copied to share with friends.');
        return;
      }

      // Report post (auth-gated -> Admin moderation queue)
      const reportBtn = event.target.closest('[data-report-post]');
      if (reportBtn) {
        const postTitle = reportBtn.dataset.reportPost || 'Creative Feed Post';
        ARTORA.auth.requireAuth(
          'Sign in or register to report inappropriate content for Administrator review.',
          (user) => {
            if (ARTORA.store) {
              const reports = ARTORA.store.getReports();
              reports.unshift({
                id: 'REP-' + Date.now().toString().slice(-4),
                targetType: 'Post',
                targetTitle: postTitle,
                reportedBy: user.name,
                reason: 'Flagged by community member for review',
                status: 'pending',
                createdAt: new Date().toISOString().slice(0, 10)
              });
              ARTORA.store.saveReports(reports);
            }
            ARTORA.utils.showToast('Report submitted for Administrator review.');
          }
        );
        return;
      }

      // Save favorite artwork (auth-gated)
      const saveBtn = event.target.closest('[data-save-artwork]');
      if (saveBtn) {
        const artId = saveBtn.dataset.saveArtwork;
        const artwork = ARTORA.data.artworks[artId];
        ARTORA.auth.requireAuth(
          `Sign in or register to save "${artwork ? artwork.title : 'this artwork'}" to your favorites.`,
          () => {
            const saved = readSet(SAVED_KEY);
            if (saved.has(artId)) {
              saved.delete(artId);
              ARTORA.utils.showToast('Removed from saved favorites.');
            } else {
              saved.add(artId);
              ARTORA.utils.showToast(`Saved "${artwork ? artwork.title : 'artwork'}" to favorites.`);
            }
            writeSet(SAVED_KEY, saved);
            syncSavedAndLikedUI();
          }
        );
      }
    });

    // Comment form submit
    const commentForm = document.getElementById('comment-form');
    if (commentForm) {
      commentForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const textarea = document.getElementById('comment-text');
        const text = textarea.value.trim();
        const user = ARTORA.auth.getCurrentUser();
        if (!text || !activeCommentPostId || !user) return;

        const preview = document.getElementById(`comments-preview-${activeCommentPostId}`);
        const countEl = document.querySelector(`[data-comment-count="${activeCommentPostId}"]`);
        const { escapeHtml } = ARTORA.utils;

        if (preview) {
          preview.innerHTML = `Latest comment: &ldquo;${escapeHtml(text)}&rdquo; &mdash; ${escapeHtml(user.name)}`;
        }
        if (countEl) {
          countEl.textContent = String(Number(countEl.textContent) + 1);
        }

        commentForm.reset();
        ARTORA.utils.closeModal('comment-modal');
        ARTORA.utils.showToast('Your comment has been posted.');
      });
    }

    // Custom artwork CTA (auth-gated)
    const customBtn = document.getElementById('request-custom-btn');
    if (customBtn) {
      customBtn.addEventListener('click', () => {
        ARTORA.auth.requireAuth(
          'Sign in or register to submit a custom artwork request and attach reference images.',
          (user) => {
            ARTORA.utils.showToast(
              `Custom commission flow ready for ${user.name} (dedicated request page arrives in Stage 5).`
            );
          }
        );
      });
    }

    // Multi-image post carousels
    document.querySelectorAll('[data-carousel]').forEach((box) => {
      let slides = [];
      try {
        slides = JSON.parse(box.dataset.carousel);
      } catch {
        slides = [];
      }
      if (slides.length < 2) return;

      let index = 0;
      const img = box.querySelector('[data-carousel-img]');
      const dotsWrap = box.querySelector('[data-carousel-dots]');
      const prevBtn = box.querySelector('[data-carousel-prev]');
      const nextBtn = box.querySelector('[data-carousel-next]');

      function renderSlide() {
        if (img) img.src = slides[index];
        if (dotsWrap) {
          dotsWrap.innerHTML = slides
            .map((_, i) => `<span class="carousel-dot ${i === index ? 'is-active' : ''}"></span>`)
            .join('');
        }
      }

      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          index = (index - 1 + slides.length) % slides.length;
          renderSlide();
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          index = (index + 1) % slides.length;
          renderSlide();
        });
      }
      renderSlide();
    });
  }

  document.addEventListener('DOMContentLoaded', initFeedInteractions);
})();
