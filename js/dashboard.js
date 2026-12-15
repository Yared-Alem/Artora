/**
 * ARTORA — Customer, Artist & Administrator Dashboards
 * Pure Frontend Prototype powered by localStorage (ARTORA.store)
 */
(function () {
  'use strict';

  const ARTORA = (window.ARTORA = window.ARTORA || {});

  function initDashboardTabs() {
    const buttons = document.querySelectorAll('.dashboard-nav__btn[data-panel]');
    const panels = document.querySelectorAll('.dashboard-panel');
    if (buttons.length === 0) return;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.panel;
        buttons.forEach((b) => b.classList.toggle('is-active', b === btn));
        panels.forEach((p) => {
          p.hidden = p.id !== targetId;
        });
      });
    });
  }

  function statusBadgeHtml(status) {
    const s = String(status || '').toLowerCase();
    if (s === 'approved' || s === 'active' || s === 'accepted' || s === 'delivered' || s === 'completed' || s === 'resolved') {
      return `<span class="badge badge--approved">${ARTORA.utils.escapeHtml(status)}</span>`;
    }
    if (s === 'rejected' || s === 'suspended' || s === 'cancelled' || s === 'removed') {
      return `<span class="badge badge--rejected">${ARTORA.utils.escapeHtml(status)}</span>`;
    }
    return `<span class="badge badge--pending">${ARTORA.utils.escapeHtml(status)}</span>`;
  }

  function readFileAsDataUrl(file, callback) {
    if (!file || !file.type.startsWith('image/')) {
      ARTORA.utils.showToast('Please choose a valid image file (JPG, PNG, WebP).');
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      ARTORA.utils.showToast('Please choose an image under 1.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => callback(String(reader.result || ''));
    reader.readAsDataURL(file);
  }

  function enforceRoleGuard(rootEl, allowedRoles, requiredLabel) {
    const user = ARTORA.auth && ARTORA.auth.getCurrentUser();
    if (user && allowedRoles.includes(user.role)) return user;

    const { escapeHtml, pageUrl } = ARTORA.utils;
    const targetLink = user ? ARTORA.auth.getDashboardUrl(user.role) : pageUrl('pages/login.html');
    const actionLabel = user ? 'Go to My Dashboard' : 'Sign In';

    rootEl.innerHTML = `
      <section class="section">
        <div class="container" style="max-width: 560px;">
          <div class="surface-card" style="text-align: center;">
            <span class="eyebrow" style="justify-content: center;">Access Control</span>
            <h1 class="section-title" style="font-size: 1.75rem;">${escapeHtml(requiredLabel)} Required</h1>
            <p style="color: var(--color-text-muted); font-size: var(--text-sm); margin-bottom: 1.5rem;">
              ${
                user
                  ? `You are currently signed in as ${escapeHtml(user.name)} (${escapeHtml(user.role)}).`
                  : 'Please sign in to access your dashboard.'
              }
            </p>
            <a href="${escapeHtml(targetLink)}" class="btn btn--primary">${actionLabel}</a>
          </div>
        </div>
      </section>
    `;
    return null;
  }

  /* ========================================================================
     1. CUSTOMER DASHBOARD
     ======================================================================== */
  function initCustomerDashboard() {
    const root = document.getElementById('customer-dashboard');
    if (!root) return;
    if (!enforceRoleGuard(root, ['customer', 'artist'], 'Customer Account')) return;

    const { escapeHtml, assetUrl, formatPrice } = ARTORA.utils;

    function renderOverviewAndLists() {
      const orders = ARTORA.store.getOrders();
      const requests = ARTORA.store.getCustomRequests();
      const notifs = ARTORA.store.getNotifications().filter((n) => n.role === 'customer');
      let savedIds = [];
      try {
        savedIds = JSON.parse(localStorage.getItem('artora_saved_artworks') || '[]');
      } catch {
        savedIds = [];
      }

      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = String(val);
      };
      setVal('cust-stat-orders', orders.length);
      setVal('cust-stat-requests', requests.length);
      setVal('cust-stat-favorites', savedIds.length);
      setVal('cust-stat-notifs', notifs.filter((n) => !n.read).length);

      // Orders Table
      const ordersBody = document.getElementById('customer-orders-tbody');
      if (ordersBody) {
        ordersBody.innerHTML =
          orders.length === 0
            ? '<tr><td colspan="6">No orders yet.</td></tr>'
            : orders
                .map(
                  (ord) => `
                  <tr>
                    <td>#${escapeHtml(ord.id)}</td>
                    <td>${escapeHtml(ord.artworkTitle)}</td>
                    <td>${escapeHtml(ord.artistName)}</td>
                    <td>${formatPrice(ord.price)}</td>
                    <td>${statusBadgeHtml(ord.status)}</td>
                    <td>
                      ${
                        ord.status === 'Pending'
                          ? `<button type="button" class="btn btn--outline btn--sm" data-cancel-order="${escapeHtml(ord.id)}">Cancel</button>`
                          : '&mdash;'
                      }
                    </td>
                  </tr>`
                )
                .join('');

        ordersBody.querySelectorAll('[data-cancel-order]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const next = ARTORA.store.getOrders().map((o) =>
              o.id === btn.dataset.cancelOrder ? { ...o, status: 'Cancelled' } : o
            );
            ARTORA.store.saveOrders(next);
            ARTORA.utils.showToast('Order cancelled.');
            renderOverviewAndLists();
          });
        });
      }

      // Custom Requests List
      const reqList = document.getElementById('customer-requests-list');
      if (reqList) {
        reqList.innerHTML =
          requests.length === 0
            ? '<p style="color: var(--color-text-muted);">No custom artwork requests yet.</p>'
            : requests
                .map(
                  (req) => `
                  <div class="approval-card" style="grid-template-columns: 1fr auto;">
                    <div>
                      <div style="display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap; margin-bottom: 0.3rem;">
                        <strong>#${escapeHtml(req.id)} &mdash; ${escapeHtml(req.category)} with ${escapeHtml(req.artistName)}</strong>
                        ${statusBadgeHtml(req.status)}
                      </div>
                      <p style="font-size: var(--text-xs); color: var(--color-text-muted); margin-bottom: 0.35rem;">${escapeHtml(req.description)}</p>
                      <div style="font-size: var(--text-xs); color: var(--color-text-subtle);">Budget: ${formatPrice(req.budget)}</div>
                      ${
                        req.proposalPrice
                          ? `<div class="form-note" style="margin-top: 0.6rem; margin-bottom: 0;">
                              <strong>Artist Proposal:</strong> ${formatPrice(req.proposalPrice)} &mdash; ${escapeHtml(req.proposalNote || 'Ready to begin.')}
                            </div>`
                          : ''
                      }
                    </div>
                    <div class="approval-card__actions">
                      ${
                        req.status === 'Proposal Sent'
                          ? `<button type="button" class="btn btn--primary btn--sm" data-cust-proposal="accept" data-req-id="${escapeHtml(req.id)}">Accept Proposal</button>
                             <button type="button" class="btn btn--outline btn--sm" data-cust-proposal="reject" data-req-id="${escapeHtml(req.id)}">Reject</button>`
                          : ''
                      }
                    </div>
                  </div>`
                )
                .join('');

        reqList.querySelectorAll('[data-cust-proposal]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const accepted = btn.dataset.custProposal === 'accept';
            const next = ARTORA.store.getCustomRequests().map((r) =>
              r.id === btn.dataset.reqId ? { ...r, status: accepted ? 'Accepted' : 'Rejected' } : r
            );
            ARTORA.store.saveCustomRequests(next);
            ARTORA.store.addNotification('artist', `Customer ${accepted ? 'accepted' : 'declined'} proposal for #${btn.dataset.reqId}.`);
            ARTORA.utils.showToast(accepted ? 'Proposal accepted! Artist can start work.' : 'Proposal declined.');
            renderOverviewAndLists();
          });
        });
      }

      // Saved Favorites
      const favGrid = document.getElementById('customer-favorites-grid');
      if (favGrid) {
        const favArtworks = savedIds.map((id) => ARTORA.data.artworks[id]).filter(Boolean);
        favGrid.innerHTML =
          favArtworks.length === 0
            ? '<p style="color: var(--color-text-muted);">No saved artworks yet.</p>'
            : favArtworks
                .map(
                  (art) => `
                  <article class="artwork-card">
                    <div class="artwork-card__media"><img src="${escapeHtml(assetUrl(art.image))}" alt="${escapeHtml(art.title)}"></div>
                    <div class="artwork-card__body">
                      <h3 class="artwork-card__title">${escapeHtml(art.title)}</h3>
                      <p class="artwork-card__artist">by ${escapeHtml(art.artistName)}</p>
                      <div class="artwork-card__price-row"><span class="artwork-card__price">${formatPrice(art.price)}</span></div>
                      <div class="artwork-card__actions">
                        <a href="../../pages/artwork-details.html?id=${escapeHtml(art.id)}" class="btn btn--outline btn--sm">Details</a>
                        <button type="button" class="btn btn--ghost btn--sm" data-remove-fav="${escapeHtml(art.id)}">Remove</button>
                      </div>
                    </div>
                  </article>`
                )
                .join('');

        favGrid.querySelectorAll('[data-remove-fav]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const next = savedIds.filter((id) => id !== btn.dataset.removeFav);
            localStorage.setItem('artora_saved_artworks', JSON.stringify(next));
            renderOverviewAndLists();
          });
        });
      }

      // Dashboard Cart View
      const cartList = document.getElementById('customer-cart-list');
      if (cartList) {
        let items = [];
        try {
          items = JSON.parse(localStorage.getItem('artora_cart_items') || '[]');
        } catch {
          items = [];
        }
        cartList.innerHTML =
          items.length === 0
            ? '<p style="color: var(--color-text-muted);">Your shopping cart is empty.</p>'
            : items
                .map(
                  (item) => `
                  <div class="cart-item">
                    <img src="${escapeHtml(assetUrl(item.image))}" alt="${escapeHtml(item.title)}" class="cart-item__img">
                    <div><div class="cart-item__title">${escapeHtml(item.title)}</div><div class="cart-item__artist">by ${escapeHtml(item.artistName)}</div></div>
                    <div class="cart-item__price">${formatPrice(item.price)}</div>
                  </div>`
                )
                .join('');
      }

      // Notifications
      const notifList = document.getElementById('customer-notifications-list');
      if (notifList) {
        notifList.innerHTML =
          notifs.length === 0
            ? '<p style="color: var(--color-text-muted);">No notifications yet.</p>'
            : notifs
                .map(
                  (n) => `
                  <div class="approval-card" style="grid-template-columns: 1fr auto;">
                    <div>
                      <div style="font-size: var(--text-sm); font-weight: ${n.read ? '400' : '600'};">${escapeHtml(n.message)}</div>
                      <div style="font-size: var(--text-xs); color: var(--color-text-subtle);">${escapeHtml(n.createdAt)}</div>
                    </div>
                    ${n.read ? '<span class="badge badge--sold">Read</span>' : '<span class="badge badge--available">New</span>'}
                  </div>`
                )
                .join('');
      }
      if (ARTORA.i18n) ARTORA.i18n.applyTranslations();
    }

    // Profile form
    const profileForm = document.getElementById('customer-profile-form');
    const nameInput = document.getElementById('cust-profile-name');
    const emailInput = document.getElementById('cust-profile-email');
    const currentUser = ARTORA.auth.getCurrentUser();
    if (nameInput && emailInput && currentUser) {
      nameInput.value = currentUser.name || '';
      emailInput.value = currentUser.email || '';
    }
    if (profileForm) {
      profileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const user = ARTORA.auth.getCurrentUser() || { id: 'demo-cust', role: 'customer', status: 'active' };
        user.name = nameInput.value.trim() || user.name;
        user.email = emailInput.value.trim() || user.email;
        localStorage.setItem('artora_demo_user', JSON.stringify(user));
        ARTORA.utils.showToast('Customer profile updated.');
      });
    }

    const markReadBtn = document.getElementById('cust-mark-notifs-read');
    if (markReadBtn) {
      markReadBtn.addEventListener('click', () => {
        const next = ARTORA.store.getNotifications().map((n) => (n.role === 'customer' ? { ...n, read: true } : n));
        ARTORA.store.saveNotifications(next);
        renderOverviewAndLists();
      });
    }

    const checkoutBtn = document.getElementById('customer-cart-checkout');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', () => {
        let items = [];
        try {
          items = JSON.parse(localStorage.getItem('artora_cart_items') || '[]');
        } catch {
          items = [];
        }
        if (items.length === 0) {
          ARTORA.utils.showToast('Your shopping cart is empty.');
          return;
        }
        const user = ARTORA.auth.getCurrentUser() || { name: 'Clara Moreau', email: 'clara@artora.art' };
        const orders = ARTORA.store.getOrders();
        items.forEach((item, idx) => {
          const art = ARTORA.data.artworks[item.id] || {};
          orders.unshift({
            id: 'ORD-' + (Date.now() + idx).toString().slice(-4),
            customerName: user.name,
            customerEmail: user.email,
            artistId: art.artistId || 'elena',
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
        ARTORA.store.addNotification('customer', `Order placed for ${items.length} artwork(s).`);
        localStorage.setItem('artora_cart_items', '[]');
        ARTORA.utils.showToast('Order placed! View it under My Orders.');
        renderOverviewAndLists();
      });
    }

    renderOverviewAndLists();
  }

  /* ========================================================================
     2. ARTIST DASHBOARD
     ======================================================================== */
  function initArtistDashboard() {
    const root = document.getElementById('artist-dashboard');
    if (!root) return;
    const currentArtistUser = enforceRoleGuard(root, ['artist'], 'Artist Account');
    if (!currentArtistUser) return;

    function getActiveArtistProfile() {
      return ARTORA.store.getArtistProfileForUser(currentArtistUser);
    }

    if (currentArtistUser.status === 'pending_approval') {
      const mainCol = root.querySelector('.dashboard-main');
      if (mainCol) {
        const notice = document.createElement('div');
        notice.className = 'form-note';
        notice.style.marginBottom = '0';
        notice.innerHTML = '<strong>Account Status: Pending Admin Approval.</strong> You can prepare and submit artwork drafts below; an Administrator will approve your artist account and works before they go live.';
        mainCol.prepend(notice);
      }
    }

    const { escapeHtml, assetUrl, formatPrice } = ARTORA.utils;
    const form = document.getElementById('artist-submit-work-form');
    const fileInput = document.getElementById('work-image-file');
    const presetSelect = document.getElementById('work-image-preset');
    const previewBox = document.getElementById('work-image-preview');
    const postTypeSelect = document.getElementById('work-post-type');
    const priceGroup = document.getElementById('work-price-group');
    const categorySelect = document.getElementById('work-category');
    let uploadedDataUrl = '';

    if (categorySelect) {
      categorySelect.innerHTML = ARTORA.store
        .getCategories()
        .map((cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`)
        .join('');
    }

    if (postTypeSelect && priceGroup) {
      const togglePrice = () => {
        priceGroup.style.display = postTypeSelect.value === 'sale' ? '' : 'none';
      };
      postTypeSelect.addEventListener('change', togglePrice);
      togglePrice();
    }

    function renderImagePreview(src) {
      if (!previewBox) return;
      previewBox.innerHTML = src
        ? `<img src="${escapeHtml(assetUrl(src))}" alt="Artwork preview" style="width: 140px; height: 110px;">`
        : '';
    }

    if (fileInput) {
      fileInput.addEventListener('change', () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) {
          uploadedDataUrl = '';
          renderImagePreview(presetSelect ? presetSelect.value : '');
          return;
        }
        readFileAsDataUrl(file, (dataUrl) => {
          uploadedDataUrl = dataUrl;
          renderImagePreview(dataUrl);
        });
      });
    }

    if (presetSelect) {
      presetSelect.addEventListener('change', () => {
        if (!uploadedDataUrl) renderImagePreview(presetSelect.value);
      });
      renderImagePreview(presetSelect.value);
    }

    function isCurrentArtistSubmission(sub) {
      const profile = getActiveArtistProfile();
      return (
        sub.artistId === profile.id ||
        sub.artistId === currentArtistUser.id ||
        (sub.artistEmail && sub.artistEmail.toLowerCase() === currentArtistUser.email.toLowerCase()) ||
        sub.artistName.toLowerCase() === (profile.name || currentArtistUser.name).toLowerCase()
      );
    }

    function renderAllArtistPanels() {
      const activeProfile = getActiveArtistProfile();
      const submissions = ARTORA.store.getSubmissions().filter(isCurrentArtistSubmission);
      const orders = ARTORA.store.getOrders().filter(
        (o) =>
          o.artistId === activeProfile.id ||
          o.artistName.toLowerCase() === (activeProfile.name || currentArtistUser.name).toLowerCase()
      );
      const requests = ARTORA.store.getCustomRequests().filter(
        (r) => r.artistName.toLowerCase() === (activeProfile.name || currentArtistUser.name).toLowerCase()
      );

      const earnedTotal = orders
        .filter((o) => o.status !== 'Rejected' && o.status !== 'Cancelled')
        .reduce((sum, o) => sum + Number(o.price || 0), 0);

      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = String(val);
      };
      setVal('artist-stat-total', submissions.length);
      setVal('artist-stat-pending', submissions.filter((s) => s.status === 'pending').length);
      setVal('artist-stat-approved', submissions.filter((s) => s.status === 'approved').length);
      setVal('artist-stat-earnings', formatPrice(earnedTotal));

      // My Submitted Works
      const listEl = document.getElementById('artist-works-list');
      if (listEl) {
        listEl.innerHTML =
          submissions.length === 0
            ? '<p style="color: var(--color-text-muted);">No works submitted yet.</p>'
            : submissions
                .map(
                  (item) => `
                  <div class="approval-card">
                    <img src="${escapeHtml(assetUrl(item.image))}" alt="${escapeHtml(item.title)}" class="approval-card__img">
                    <div>
                      <div style="display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap; margin-bottom: 0.25rem;">
                        <strong style="font-family: var(--font-heading); font-size: 1.1rem;">${escapeHtml(item.title)}</strong>
                        ${statusBadgeHtml(item.status === 'pending' ? 'Pending Admin Approval' : item.status)}
                      </div>
                      <div style="font-size: var(--text-xs); color: var(--color-text-muted); margin-bottom: 0.35rem;">
                        ${escapeHtml(item.category)} &middot; ${item.postType === 'sale' ? 'For Sale: ' + formatPrice(item.price) + ' (' + escapeHtml(item.availability || 'Available') + ')' : 'Creative Showcase'}
                      </div>
                      <p style="font-size: var(--text-xs); color: var(--color-text-subtle);">${escapeHtml(item.caption)}</p>
                    </div>
                    <div class="approval-card__actions">
                      ${
                        item.status === 'approved' && item.postType === 'sale'
                          ? `<button type="button" class="btn btn--outline btn--sm" data-toggle-avail="${escapeHtml(item.id)}">${item.availability === 'Sold Out' ? 'Mark Available' : 'Mark Sold'}</button>`
                          : ''
                      }
                      <button type="button" class="btn btn--ghost btn--sm" data-delete-work="${escapeHtml(item.id)}">Delete</button>
                    </div>
                  </div>`
                )
                .join('');

        listEl.querySelectorAll('[data-toggle-avail]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const next = ARTORA.store.getSubmissions().map((s) =>
              s.id === btn.dataset.toggleAvail
                ? { ...s, availability: s.availability === 'Sold Out' ? 'Available' : 'Sold Out' }
                : s
            );
            ARTORA.store.saveSubmissions(next);
            renderAllArtistPanels();
          });
        });

        listEl.querySelectorAll('[data-delete-work]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const next = ARTORA.store.getSubmissions().filter((s) => s.id !== btn.dataset.deleteWork);
            ARTORA.store.saveSubmissions(next);
            ARTORA.utils.showToast('Work removed from your portfolio.');
            renderAllArtistPanels();
          });
        });
      }

      // Manage Orders
      const ordersBody = document.getElementById('artist-orders-tbody');
      if (ordersBody) {
        const nextStatusMap = {
          Accepted: 'In Progress',
          'In Progress': 'Completed',
          Completed: 'Delivered'
        };
        ordersBody.innerHTML =
          orders.length === 0
            ? '<tr><td colspan="6">No orders yet.</td></tr>'
            : orders
                .map(
                  (ord) => `
                  <tr>
                    <td>#${escapeHtml(ord.id)}</td>
                    <td>${escapeHtml(ord.customerName)}</td>
                    <td>${escapeHtml(ord.artworkTitle)}</td>
                    <td>${formatPrice(ord.price)}</td>
                    <td>${statusBadgeHtml(ord.status)}</td>
                    <td>
                      <div style="display: flex; gap: 0.4rem; flex-wrap: wrap;">
                        ${
                          ord.status === 'Pending'
                            ? `<button type="button" class="btn btn--primary btn--sm" data-ord-status="Accepted" data-ord-id="${escapeHtml(ord.id)}">Accept</button>
                               <button type="button" class="btn btn--outline btn--sm" data-ord-status="Rejected" data-ord-id="${escapeHtml(ord.id)}">Reject</button>`
                            : nextStatusMap[ord.status]
                              ? `<button type="button" class="btn btn--outline btn--sm" data-ord-status="${nextStatusMap[ord.status]}" data-ord-id="${escapeHtml(ord.id)}">Mark ${nextStatusMap[ord.status]}</button>`
                              : '&mdash;'
                        }
                      </div>
                    </td>
                  </tr>`
                )
                .join('');

        ordersBody.querySelectorAll('[data-ord-status]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const nextStatus = btn.dataset.ordStatus;
            const next = ARTORA.store.getOrders().map((o) =>
              o.id === btn.dataset.ordId ? { ...o, status: nextStatus } : o
            );
            ARTORA.store.saveOrders(next);
            ARTORA.store.addNotification('customer', `Order #${btn.dataset.ordId} updated to ${nextStatus}.`);
            ARTORA.utils.showToast(`Order #${btn.dataset.ordId} marked ${nextStatus}.`);
            renderAllArtistPanels();
          });
        });
      }

      // Custom Requests
      const customList = document.getElementById('artist-custom-requests-list');
      if (customList) {
        customList.innerHTML =
          requests.length === 0
            ? '<p style="color: var(--color-text-muted);">No custom artwork requests yet.</p>'
            : requests
                .map(
                  (req) => `
                  <div class="approval-card" style="grid-template-columns: 1fr;">
                    <div>
                      <div style="display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap; margin-bottom: 0.35rem;">
                        <strong>#${escapeHtml(req.id)} from ${escapeHtml(req.customerName)} (${escapeHtml(req.category)})</strong>
                        ${statusBadgeHtml(req.status)}
                      </div>
                      <p style="font-size: var(--text-xs); color: var(--color-text-muted); margin-bottom: 0.35rem;">${escapeHtml(req.description)}</p>
                      <div style="font-size: var(--text-xs); color: var(--color-text-subtle); margin-bottom: 0.6rem;">Customer Budget: ${formatPrice(req.budget)}</div>
                      ${
                        req.references && req.references.length > 0
                          ? `<div class="upload-preview" style="margin-bottom: 0.75rem;">${req.references.map((src) => `<img src="${escapeHtml(src)}" alt="Reference">`).join('')}</div>`
                          : ''
                      }
                      <form class="artist-proposal-form" data-req-id="${escapeHtml(req.id)}" style="display: flex; gap: 0.6rem; flex-wrap: wrap;">
                        <input type="number" class="form-control" style="width: 140px;" placeholder="Quote (Br)" value="${escapeHtml(req.proposalPrice || req.budget)}" required>
                        <input type="text" class="form-control" style="flex: 1; min-width: 200px;" placeholder="Proposal note & timeline..." value="${escapeHtml(req.proposalNote || '')}" required>
                        <button type="submit" class="btn btn--primary btn--sm">Send Proposal</button>
                      </form>
                    </div>
                  </div>`
                )
                .join('');

        customList.querySelectorAll('.artist-proposal-form').forEach((pForm) => {
          pForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const inputs = pForm.querySelectorAll('input');
            const proposalPrice = Number(inputs[0].value);
            const proposalNote = inputs[1].value.trim();
            const next = ARTORA.store.getCustomRequests().map((r) =>
              r.id === pForm.dataset.reqId ? { ...r, proposalPrice, proposalNote, status: 'Proposal Sent' } : r
            );
            ARTORA.store.saveCustomRequests(next);
            ARTORA.store.addNotification('customer', `Artist sent a ${formatPrice(proposalPrice)} proposal for #${pForm.dataset.reqId}.`);
            ARTORA.utils.showToast('Custom artwork proposal sent to customer.');
            renderAllArtistPanels();
          });
        });
      }

      // Earnings Summary
      const earningsEl = document.getElementById('artist-earnings-summary');
      if (earningsEl) {
        const delivered = orders.filter((o) => o.status === 'Delivered' || o.status === 'Completed');
        const deliveredSum = delivered.reduce((s, o) => s + Number(o.price || 0), 0);
        earningsEl.innerHTML = `
          <p style="font-size: var(--text-sm); color: var(--color-text-muted); margin-bottom: 1rem;">
            <strong>Active Pipeline Revenue:</strong> ${formatPrice(earnedTotal)} across ${orders.length} order(s).<br>
            <strong>Completed / Delivered Payouts:</strong> ${formatPrice(deliveredSum)} across ${delivered.length} completed order(s).
          </p>
        `;
      }
      if (ARTORA.i18n) ARTORA.i18n.applyTranslations();
    }

    // Artist Profile Editor
    const profileForm = document.getElementById('artist-profile-form');
    const savedProfile = getActiveArtistProfile();
    let editedAvatarData = savedProfile.avatar || 'images/artists/artist-default.svg';
    if (profileForm) {
      document.getElementById('artist-edit-name').value = savedProfile.name || currentArtistUser.name || '';
      document.getElementById('artist-edit-specialty').value = savedProfile.specialty || '';
      document.getElementById('artist-edit-location').value = savedProfile.location || '';
      document.getElementById('artist-edit-bio').value = savedProfile.bio || '';

      const avatarInput = document.getElementById('artist-edit-avatar');
      if (avatarInput) {
        avatarInput.addEventListener('change', () => {
          const file = avatarInput.files && avatarInput.files[0];
          if (file) readFileAsDataUrl(file, (d) => (editedAvatarData = d));
        });
      }

      profileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const updatedName = document.getElementById('artist-edit-name').value.trim() || currentArtistUser.name;
        ARTORA.store.saveArtistProfileForUser(currentArtistUser, {
          ...savedProfile,
          id: savedProfile.id || currentArtistUser.id,
          email: currentArtistUser.email,
          name: updatedName,
          specialty: document.getElementById('artist-edit-specialty').value.trim(),
          location: document.getElementById('artist-edit-location').value.trim(),
          bio: document.getElementById('artist-edit-bio').value.trim(),
          avatar: editedAvatarData
        });
        const updatedSession = { ...currentArtistUser, name: updatedName };
        ARTORA.auth.setCurrentUser(updatedSession);
        ARTORA.utils.showToast('Artist profile updated and synced with your public profile.');
        renderAllArtistPanels();
      });
    }

    // Submit New Artwork for Admin Approval
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('work-title').value.trim();
        const category = categorySelect ? categorySelect.value : 'Painting';
        const postType = postTypeSelect ? postTypeSelect.value : 'sale';
        const price = Number(document.getElementById('work-price').value || 0);
        const dimensions = document.getElementById('work-dimensions').value.trim() || '50 × 70 cm';
        const caption = document.getElementById('work-caption').value.trim();
        const image = uploadedDataUrl || (presetSelect ? presetSelect.value : 'images/artworks/artwork-terracotta-dawn.jpg');

        if (!title || !caption) {
          ARTORA.utils.showToast('Please enter a title and description.');
          return;
        }

        const profile = getActiveArtistProfile();
        const list = ARTORA.store.getSubmissions();
        list.unshift({
          id: 'sub-' + Date.now(),
          title,
          artistId: profile.id || currentArtistUser.id,
          artistEmail: currentArtistUser.email,
          artistName: profile.name || currentArtistUser.name,
          artistAvatar: profile.avatar || 'images/artists/artist-default.svg',
          category,
          postType,
          price: postType === 'sale' ? price : 0,
          availability: 'Available',
          dimensions,
          medium: category,
          caption,
          image,
          status: 'pending',
          submittedAt: new Date().toISOString().slice(0, 10)
        });
        ARTORA.store.saveSubmissions(list);

        uploadedDataUrl = '';
        form.reset();
        if (presetSelect) renderImagePreview(presetSelect.value);
        renderAllArtistPanels();
        ARTORA.utils.showToast('Artwork submitted! It is now Pending Admin Approval.');

        const worksTabBtn = document.querySelector('.dashboard-nav__btn[data-panel="panel-artist-works"]');
        if (worksTabBtn) worksTabBtn.click();
      });
    }

    renderAllArtistPanels();
  }

  /* ========================================================================
     3. ADMINISTRATOR DASHBOARD
     ======================================================================== */
  function initAdminDashboard() {
    const root = document.getElementById('admin-dashboard');
    if (!root) return;
    if (!enforceRoleGuard(root, ['admin'], 'Administrator Account')) return;

    const { escapeHtml, assetUrl, formatPrice } = ARTORA.utils;

    function renderAllAdminPanels() {
      const subs = ARTORA.store.getSubmissions();
      const apps = ARTORA.store.getApplications();
      const accounts = ARTORA.store.getAccounts();
      const reports = ARTORA.store.getReports();
      const cats = ARTORA.store.getCategories();
      const orders = ARTORA.store.getOrders();

      const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = String(val);
      };
      setVal('admin-stat-pending-works', subs.filter((s) => s.status === 'pending').length);
      setVal('admin-stat-approved-works', subs.filter((s) => s.status === 'approved').length);
      setVal('admin-stat-pending-apps', apps.filter((a) => a.status === 'pending').length);
      setVal('admin-stat-reports', reports.filter((r) => r.status === 'pending').length);

      // Artwork Approvals
      const approvalsEl = document.getElementById('admin-approvals-list');
      if (approvalsEl) {
        approvalsEl.innerHTML =
          subs.length === 0
            ? '<p style="color: var(--color-text-muted);">No artist works submitted yet.</p>'
            : subs
                .map(
                  (item) => `
                  <div class="approval-card">
                    <img src="${escapeHtml(assetUrl(item.image))}" alt="${escapeHtml(item.title)}" class="approval-card__img">
                    <div>
                      <div style="display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap; margin-bottom: 0.25rem;">
                        <strong style="font-family: var(--font-heading); font-size: 1.15rem;">${escapeHtml(item.title)}</strong>
                        ${statusBadgeHtml(item.status)}
                      </div>
                      <div style="font-size: var(--text-xs); color: var(--color-text-muted); margin-bottom: 0.35rem;">
                        by <strong>${escapeHtml(item.artistName)}</strong> &middot; ${escapeHtml(item.category)} &middot;
                        ${item.postType === 'sale' ? 'For Sale (' + formatPrice(item.price) + ')' : 'Creative Showcase'}
                      </div>
                      <p style="font-size: var(--text-xs); color: var(--color-text-subtle);">${escapeHtml(item.caption)}</p>
                    </div>
                    <div class="approval-card__actions">
                      ${item.status !== 'approved' ? `<button type="button" class="btn btn--primary btn--sm" data-admin-work="approve" data-work-id="${escapeHtml(item.id)}">Approve</button>` : ''}
                      ${item.status !== 'rejected' ? `<button type="button" class="btn btn--outline btn--sm" data-admin-work="reject" data-work-id="${escapeHtml(item.id)}">Reject</button>` : ''}
                      <button type="button" class="btn btn--ghost btn--sm" data-admin-work="remove" data-work-id="${escapeHtml(item.id)}">Remove</button>
                    </div>
                  </div>`
                )
                .join('');

        approvalsEl.querySelectorAll('[data-admin-work]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const action = btn.dataset.adminWork;
            const id = btn.dataset.workId;
            let list = ARTORA.store.getSubmissions();
            if (action === 'remove') {
              list = list.filter((s) => s.id !== id);
              ARTORA.utils.showToast('Submission removed.');
            } else {
              const nextStatus = action === 'approve' ? 'approved' : 'rejected';
              list = list.map((s) => (s.id === id ? { ...s, status: nextStatus } : s));
              ARTORA.utils.showToast(
                action === 'approve'
                  ? 'Artwork approved and published to the public Feed & Marketplace.'
                  : 'Artwork rejected.'
              );
            }
            ARTORA.store.saveSubmissions(list);
            renderAllAdminPanels();
          });
        });
      }

      // Artist Applications
      const appsBody = document.getElementById('admin-applications-tbody');
      if (appsBody) {
        appsBody.innerHTML = apps
          .map(
            (app) => `
            <tr>
              <td><strong>${escapeHtml(app.name)}</strong><br><span style="font-size: var(--text-xs); color: var(--color-text-subtle);">${escapeHtml(app.email)}</span></td>
              <td>${escapeHtml(app.specialty)}</td>
              <td>${escapeHtml(app.location)}</td>
              <td>${statusBadgeHtml(app.status)}</td>
              <td>
                <div style="display: flex; gap: 0.4rem;">
                  ${app.status !== 'approved' ? `<button type="button" class="btn btn--primary btn--sm" data-app-act="approved" data-app-id="${escapeHtml(app.id)}">Approve</button>` : ''}
                  ${app.status !== 'rejected' ? `<button type="button" class="btn btn--outline btn--sm" data-app-act="rejected" data-app-id="${escapeHtml(app.id)}">Reject</button>` : ''}
                </div>
              </td>
            </tr>`
          )
          .join('');

        appsBody.querySelectorAll('[data-app-act]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const next = ARTORA.store.getApplications().map((a) =>
              a.id === btn.dataset.appId ? { ...a, status: btn.dataset.appAct } : a
            );
            ARTORA.store.saveApplications(next);
            ARTORA.utils.showToast(`Artist application ${btn.dataset.appAct}.`);
            renderAllAdminPanels();
          });
        });
      }

      // Manage Users
      const usersBody = document.getElementById('admin-users-tbody');
      if (usersBody) {
        usersBody.innerHTML = accounts
          .filter((acc) => acc.role !== 'admin')
          .map(
            (acc) => `
            <tr>
              <td><strong>${escapeHtml(acc.name)}</strong><br><span style="font-size: var(--text-xs); color: var(--color-text-subtle);">${escapeHtml(acc.email)}</span></td>
              <td style="text-transform: capitalize;">${escapeHtml(acc.role)}</td>
              <td>${statusBadgeHtml(acc.status)}</td>
              <td>
                <button type="button" class="btn btn--outline btn--sm" data-toggle-user="${escapeHtml(acc.id)}">
                  ${acc.status === 'suspended' ? 'Reactivate' : 'Suspend'}
                </button>
              </td>
            </tr>`
          )
          .join('');

        usersBody.querySelectorAll('[data-toggle-user]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const next = ARTORA.store.getAccounts().map((a) =>
              a.id === btn.dataset.toggleUser
                ? { ...a, status: a.status === 'suspended' ? 'active' : 'suspended' }
                : a
            );
            ARTORA.store.saveAccounts(next);
            ARTORA.utils.showToast('User account status updated.');
            renderAllAdminPanels();
          });
        });
      }

      // Post & Comment Moderation
      const reportsList = document.getElementById('admin-reports-list');
      if (reportsList) {
        reportsList.innerHTML =
          reports.length === 0
            ? '<p style="color: var(--color-text-muted);">No reports in the moderation queue.</p>'
            : reports
                .map(
                  (rep) => `
                  <div class="approval-card" style="grid-template-columns: 1fr auto;">
                    <div>
                      <div style="display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap; margin-bottom: 0.25rem;">
                        <strong>${escapeHtml(rep.targetType)}: ${escapeHtml(rep.targetTitle)}</strong>
                        ${statusBadgeHtml(rep.status)}
                      </div>
                      <div style="font-size: var(--text-xs); color: var(--color-text-muted);">
                        Reported by ${escapeHtml(rep.reportedBy)} &middot; Reason: ${escapeHtml(rep.reason)}
                      </div>
                    </div>
                    <div class="approval-card__actions">
                      ${
                        rep.status === 'pending'
                          ? `<button type="button" class="btn btn--primary btn--sm" data-rep-act="removed" data-rep-id="${escapeHtml(rep.id)}">Remove Content</button>
                             <button type="button" class="btn btn--outline btn--sm" data-rep-act="resolved" data-rep-id="${escapeHtml(rep.id)}">Dismiss</button>`
                          : ''
                      }
                    </div>
                  </div>`
                )
                .join('');

        reportsList.querySelectorAll('[data-rep-act]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const next = ARTORA.store.getReports().map((r) =>
              r.id === btn.dataset.repId ? { ...r, status: btn.dataset.repAct } : r
            );
            ARTORA.store.saveReports(next);
            ARTORA.utils.showToast(
              btn.dataset.repAct === 'removed' ? 'Reported content removed.' : 'Report dismissed.'
            );
            renderAllAdminPanels();
          });
        });
      }

      // Categories
      const catWrap = document.getElementById('admin-categories-list');
      if (catWrap) {
        catWrap.innerHTML = cats
          .map(
            (cat) => `
            <span class="filter-pill is-active" style="display: inline-flex; align-items: center; gap: 0.5rem;">
              ${escapeHtml(cat)}
              <button type="button" data-remove-cat="${escapeHtml(cat)}" aria-label="Remove ${escapeHtml(cat)}" style="color: #FFFFFF; font-weight: 600;">&times;</button>
            </span>`
          )
          .join('');

        catWrap.querySelectorAll('[data-remove-cat]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const next = ARTORA.store.getCategories().filter((c) => c !== btn.dataset.removeCat);
            ARTORA.store.saveCategories(next);
            renderAllAdminPanels();
          });
        });
      }

      // Order Monitoring
      const ordersBody = document.getElementById('admin-orders-tbody');
      if (ordersBody) {
        ordersBody.innerHTML = orders
          .map(
            (ord) => `
            <tr>
              <td>#${escapeHtml(ord.id)}</td>
              <td>${escapeHtml(ord.customerName)}</td>
              <td>${escapeHtml(ord.artworkTitle)}</td>
              <td>${escapeHtml(ord.artistName)}</td>
              <td>${formatPrice(ord.price)}</td>
              <td>${statusBadgeHtml(ord.status)}</td>
            </tr>`
          )
          .join('');
      }

      // Reports & Platform Summary
      const summaryEl = document.getElementById('admin-platform-summary');
      if (summaryEl) {
        const gmv = orders.reduce((s, o) => s + Number(o.price || 0), 0);
        summaryEl.innerHTML = `
          <div class="stats-grid">
            <div class="stat-card"><div class="stat-card__label">Registered Accounts</div><div class="stat-card__value">${accounts.length}</div></div>
            <div class="stat-card"><div class="stat-card__label">Categories</div><div class="stat-card__value">${cats.length}</div></div>
            <div class="stat-card"><div class="stat-card__label">Total Orders</div><div class="stat-card__value">${orders.length}</div></div>
            <div class="stat-card"><div class="stat-card__label">Gross Order Volume</div><div class="stat-card__value">${formatPrice(gmv)}</div></div>
          </div>
        `;
      }
      if (ARTORA.i18n) ARTORA.i18n.applyTranslations();
    }

    const catForm = document.getElementById('admin-add-category-form');
    if (catForm) {
      catForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = document.getElementById('new-category-name').value.trim();
        if (!val) return;
        const cats = ARTORA.store.getCategories();
        if (!cats.includes(val)) {
          cats.push(val);
          ARTORA.store.saveCategories(cats);
          ARTORA.utils.showToast(`Category "${val}" added.`);
        }
        catForm.reset();
        renderAllAdminPanels();
      });
    }

    renderAllAdminPanels();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initDashboardTabs();
    initCustomerDashboard();
    initArtistDashboard();
    initAdminDashboard();
  });
})();
