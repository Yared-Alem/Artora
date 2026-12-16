/**
 * ARTORA — Shopping Cart Drawer & Auth-Gated Ordering Flow
 *
 * Enforces Section 5 rule:
 * Unauthenticated visitors clicking Order are prompted to log in or register first,
 * then returned directly to their selected artwork to continue ordering.
 */
(function () {
  'use strict';

  const ARTORA = (window.ARTORA = window.ARTORA || {});
  const CART_KEY = 'artora_cart_items';

  function getCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    renderCart();
  }

  function openDrawer() {
    const drawer = document.getElementById('cart-drawer');
    if (!drawer) return;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  }

  function closeDrawer() {
    const drawer = document.getElementById('cart-drawer');
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.modal.is-open, .mobile-nav.is-open')) {
      document.body.classList.remove('no-scroll');
    }
  }

  function addArtworkToCart(artworkId, openOnAdd = true) {
    const artwork = ARTORA.data.artworks[artworkId];
    if (!artwork) return;

    const cart = getCart();
    const exists = cart.some((item) => item.id === artwork.id);
    if (!exists) {
      cart.push({
        id: artwork.id,
        title: artwork.title,
        artistName: artwork.artistName,
        price: artwork.price,
        image: artwork.image
      });
      saveCart(cart);
      ARTORA.utils.showToast(`"${artwork.title}" added to your art cart.`);
    } else {
      ARTORA.utils.showToast(`"${artwork.title}" is already in your art cart.`);
    }
    if (openOnAdd) {
      openDrawer();
    }
  }

  function handleOrderClick(artworkId, openOnAdd = true) {
    const artwork = ARTORA.data.artworks[artworkId];
    if (!artwork) return;

    if (artwork.availability.toLowerCase().includes('sold')) {
      ARTORA.utils.showToast('This artwork has already been collected.');
      return;
    }

    const actionMessage = openOnAdd
      ? `Please sign in or register to order "${artwork.title}" by ${artwork.artistName}. After authenticating, we'll continue your order right away.`
      : `Please sign in or register to add "${artwork.title}" by ${artwork.artistName} to your cart.`;

    ARTORA.auth.requireAuth(actionMessage, () => {
      addArtworkToCart(artworkId, openOnAdd);
    });
  }

  function renderCart() {
    const items = getCart();
    const badge = document.getElementById('cart-badge');
    const container = document.getElementById('cart-items-container');
    const subtotalEl = document.getElementById('cart-subtotal');
    const { escapeHtml, formatPrice, assetUrl } = ARTORA.utils;

    if (badge) {
      badge.textContent = String(items.length);
      badge.setAttribute('data-count', String(items.length));
    }

    if (!container || !subtotalEl) return;

    if (items.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 2.5rem 1rem; color: var(--color-text-muted);">
          <p style="font-family: var(--font-heading); font-size: 1.2rem; color: var(--color-text); margin-bottom: 0.4rem;">Your art cart is empty</p>
          <p style="font-size: var(--text-sm);">Explore original paintings, drawings, and editions to begin your collection.</p>
        </div>
      `;
      subtotalEl.textContent = '0 Br';
      if (ARTORA.i18n) ARTORA.i18n.applyTranslations();
      return;
    }

    let total = 0;
    container.innerHTML = items
      .map((item) => {
        total += Number(item.price);
        return `
          <div class="cart-item">
            <img src="${escapeHtml(assetUrl(item.image))}" alt="${escapeHtml(item.title)}" class="cart-item__img">
            <div>
              <div class="cart-item__title">${escapeHtml(item.title)}</div>
              <div class="cart-item__artist">by ${escapeHtml(item.artistName)}</div>
              <div class="cart-item__price">${formatPrice(item.price)}</div>
            </div>
            <button type="button" class="icon-btn" data-remove-cart="${escapeHtml(item.id)}" aria-label="Remove ${escapeHtml(item.title)}">&times;</button>
          </div>
        `;
      })
      .join('');

    subtotalEl.textContent = formatPrice(total);

    container.querySelectorAll('[data-remove-cart]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = getCart().filter((item) => item.id !== btn.dataset.removeCart);
        saveCart(next);
      });
    });

    if (ARTORA.i18n) ARTORA.i18n.applyTranslations();
  }

  function initCart() {
    const openCartBtn = document.getElementById('open-cart-btn');
    const checkoutBtn = document.getElementById('checkout-btn');

    if (openCartBtn) {
      openCartBtn.addEventListener('click', openDrawer);
    }

    document.querySelectorAll('[data-close-cart]').forEach((el) => {
      el.addEventListener('click', closeDrawer);
    });

    document.addEventListener('click', (event) => {
      const addCartBtn = event.target.closest('[data-add-cart]');
      if (addCartBtn) {
        handleOrderClick(addCartBtn.dataset.addCart, false);
        return;
      }
      const orderBtn = event.target.closest('[data-order-artwork]');
      if (orderBtn) {
        handleOrderClick(orderBtn.dataset.orderArtwork, true);
      }
    });

    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', () => {
        const items = getCart();
        if (items.length === 0) {
          ARTORA.utils.showToast('Add an artwork to your cart before ordering.');
          return;
        }
        ARTORA.auth.requireAuth(
          'Please sign in or register before submitting your artwork order.',
          (user) => {
            if (ARTORA.store) {
              const orders = ARTORA.store.getOrders();
              items.forEach((item, idx) => {
                const art = ARTORA.data.artworks[item.id] || {};
                orders.unshift({
                  id: 'ORD-' + (Date.now() + idx).toString().slice(-4),
                  customerName: user.name,
                  customerEmail: user.email,
                  artistId: art.artistId || 'dawit',
                  artistName: item.artistName,
                  artworkId: item.id,
                  artworkTitle: item.title,
                  price: Number(item.price),
                  status: 'Pending',
                  createdAt: new Date().toISOString().slice(0, 10)
                });
                ARTORA.store.addNotification('artist', `New order received for "${item.title}" from ${user.name}.`);
              });
              ARTORA.store.saveOrders(orders);
              ARTORA.store.addNotification('customer', `Order submitted for ${items.length} artwork(s). Track status in My Orders.`);
            }
            saveCart([]);
            closeDrawer();
            ARTORA.utils.showToast(
              `Order placed for ${user.name}! View and track it in your Customer Dashboard.`
            );
          }
        );
      });
    }

    renderCart();
  }

  ARTORA.cart = {
    handleOrderClick,
    closeDrawer
  };

  document.addEventListener('DOMContentLoaded', initCart);
})();
