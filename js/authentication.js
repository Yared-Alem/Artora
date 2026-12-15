/**
 * ARTORA — Authentication Gate & Frontend Demo Session
 *
 * Business Rule:
 * - Visitors may browse public artwork, artists, and posts without an account.
 * - Ordering artwork, requesting custom commissions, liking, commenting, and saving
 *   require authentication. After logging in or registering, the visitor returns to
 *   their intended artwork and continues seamlessly.
 * - Artist registrations remain pending admin approval; admin roles cannot be self-assigned.
 * - Stage 8 will replace localStorage demo state with Supabase Auth & PostgreSQL RLS.
 */
(function () {
  'use strict';

  const ARTORA = (window.ARTORA = window.ARTORA || {});
  const STORAGE_KEY = 'artora_demo_user';
  let pendingAction = null;

  function getCurrentUser() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setCurrentUser(user) {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
    renderAuthControls();
  }

  function switchAuthTab(tabName) {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const tabs = document.querySelectorAll('[data-auth-tab]');

    tabs.forEach((tab) => {
      const active = tab.dataset.authTab === tabName;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    if (loginForm) loginForm.hidden = tabName !== 'login';
    if (registerForm) registerForm.hidden = tabName !== 'register';
  }

  function openAuthModal(tabName = 'login', contextMessage = '') {
    const contextEl = document.getElementById('auth-modal-context');
    const loginError = document.getElementById('login-error');
    const registerError = document.getElementById('register-error');

    if (loginError) loginError.textContent = '';
    if (registerError) registerError.textContent = '';

    if (contextEl) {
      contextEl.textContent =
        contextMessage || 'Sign in or create an account to order artwork, comment, and save favorites.';
    }

    switchAuthTab(tabName);
    ARTORA.utils.openModal('auth-modal');
  }

  function requireAuth(contextMessage, callback) {
    const user = getCurrentUser();
    if (user) {
      callback(user);
      return;
    }
    pendingAction = callback;
    openAuthModal('login', contextMessage);
  }

  function getDashboardUrl(role) {
    if (role === 'admin') return ARTORA.utils.pageUrl('dashboard/admin/index.html');
    if (role === 'artist') return ARTORA.utils.pageUrl('dashboard/artist/index.html');
    return ARTORA.utils.pageUrl('dashboard/customer/index.html');
  }

  function completeAuthentication(user, shouldRedirectToDashboard) {
    setCurrentUser(user);
    ARTORA.utils.closeModal('auth-modal');

    const roleNote =
      user.role === 'artist'
        ? ' (Artist application marked Pending Admin Approval)'
        : '';
    ARTORA.utils.showToast(`Welcome, ${user.name}!${roleNote}`);

    if (typeof pendingAction === 'function') {
      const resume = pendingAction;
      pendingAction = null;
      resume(user);
      return;
    }

    if (shouldRedirectToDashboard) {
      const target = typeof shouldRedirectToDashboard === 'string' && shouldRedirectToDashboard !== 'dashboard'
        ? shouldRedirectToDashboard
        : getDashboardUrl(user.role);
      setTimeout(() => {
        window.location.href = target;
      }, 450);
    }
  }

  function renderAuthControls() {
    const user = getCurrentUser();
    const desktopContainer = document.getElementById('auth-controls');
    const mobileContainer = document.getElementById('mobile-auth-controls');
    const { escapeHtml, pageUrl } = ARTORA.utils;

    if (desktopContainer) {
      if (user) {
        const initials = escapeHtml(user.name.trim().charAt(0).toUpperCase() || 'A');
        const dashHref =
          user.role === 'admin'
            ? pageUrl('dashboard/admin/index.html')
            : user.role === 'artist'
              ? pageUrl('dashboard/artist/index.html')
              : pageUrl('dashboard/customer/index.html');
        desktopContainer.innerHTML = `
          <a href="${escapeHtml(dashHref)}" class="user-pill" title="Open your dashboard">
            <span class="user-pill__avatar">${initials}</span>
            <span>${escapeHtml(user.name.split(' ')[0])}</span>
          </a>
          <button type="button" class="btn btn--ghost btn--sm" id="logout-btn">Logout</button>
        `;
        desktopContainer.querySelector('#logout-btn').addEventListener('click', () => {
          setCurrentUser(null);
          ARTORA.utils.showToast('You have signed out.');
          if (window.location.pathname.replace(/\\/g, '/').includes('/dashboard/')) {
            window.location.href = pageUrl('pages/login.html');
          }
        });
      } else {
        desktopContainer.innerHTML = `
          <a href="${escapeHtml(pageUrl('pages/login.html'))}" class="btn btn--ghost btn--sm">Login</a>
          <a href="${escapeHtml(pageUrl('pages/register.html'))}" class="btn btn--primary btn--sm">Register</a>
        `;
      }
    }

    if (mobileContainer) {
      if (user) {
        mobileContainer.innerHTML = `
          <div class="user-pill" style="justify-content: center;">
            <span class="user-pill__avatar">${escapeHtml(user.name.trim().charAt(0).toUpperCase() || 'A')}</span>
            <span>Signed in as ${escapeHtml(user.name)}</span>
          </div>
          <button type="button" class="btn btn--outline btn--full" id="mobile-logout-btn">Logout</button>
        `;
        mobileContainer.querySelector('#mobile-logout-btn').addEventListener('click', () => {
          setCurrentUser(null);
          if (ARTORA.nav) ARTORA.nav.closeMobileNav();
          ARTORA.utils.showToast('You have signed out.');
          if (window.location.pathname.replace(/\\/g, '/').includes('/dashboard/')) {
            window.location.href = pageUrl('pages/login.html');
          }
        });
      } else {
        mobileContainer.innerHTML = `
          <a href="${escapeHtml(pageUrl('pages/login.html'))}" class="btn btn--outline btn--full">Login</a>
          <a href="${escapeHtml(pageUrl('pages/register.html'))}" class="btn btn--primary btn--full">Create Account</a>
        `;
      }
    }

    if (ARTORA.i18n) ARTORA.i18n.applyTranslations();
  }

  function initAuthForms() {
    document.querySelectorAll('[data-auth-tab]').forEach((tab) => {
      tab.addEventListener('click', () => switchAuthTab(tab.dataset.authTab));
    });

    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-auth-trigger]');
      if (!trigger) return;
      if (ARTORA.nav) ARTORA.nav.closeMobileNav();
      pendingAction = null;
      openAuthModal(trigger.dataset.authTrigger);
    });

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const identifier = document.getElementById('login-email').value.trim().toLowerCase();
        const password = document.getElementById('login-password').value;
        const errorEl = document.getElementById('login-error');

        if (!identifier) {
          errorEl.textContent = 'Please enter your email or username.';
          return;
        }
        if (!password) {
          errorEl.textContent = 'Please enter your password.';
          return;
        }

        const accounts = ARTORA.store ? ARTORA.store.getAccounts() : [];
        const matched = accounts.find(
          (acc) =>
            acc.email.toLowerCase() === identifier ||
            (acc.username && acc.username.toLowerCase() === identifier)
        );

        if (!matched) {
          errorEl.textContent = 'Account not found. Try admin@artora.art, elena@artora.art, clara@artora.art, or register a new account.';
          return;
        }

        if (matched.password && matched.password !== password) {
          errorEl.textContent = 'Incorrect password. Please check your mock credentials.';
          return;
        }

        if (matched.status === 'suspended') {
          errorEl.textContent = 'This account has been suspended by an Administrator.';
          return;
        }

        const redirectMode = loginForm.dataset.redirect ? 'dashboard' : false;
        completeAuthentication({
          id: matched.id,
          username: matched.username || matched.email.split('@')[0],
          name: matched.name,
          email: matched.email,
          role: matched.role,
          status: matched.status === 'pending' ? 'pending_approval' : matched.status
        }, redirectMode);
        loginForm.reset();
      });
    }

    const registerForm = document.getElementById('register-form');
    if (registerForm) {
      registerForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const name = document.getElementById('register-name').value.trim();
        const email = document.getElementById('register-email').value.trim();
        const selectedRole = document.getElementById('register-role').value;
        const password = document.getElementById('register-password').value;
        const errorEl = document.getElementById('register-error');

        // Enforce business rule: admin roles cannot be self-assigned publicly.
        const safeRole = selectedRole === 'artist' ? 'artist' : 'customer';

        if (name.length < 2) {
          errorEl.textContent = 'Please enter your full name.';
          return;
        }
        if (!email || !email.includes('@')) {
          errorEl.textContent = 'Please enter a valid email address.';
          return;
        }
        if (password.length < 4) {
          errorEl.textContent = 'Please choose a password with at least 4 characters.';
          return;
        }

        const newUserId = 'acc-' + Date.now();
        const username = email.split('@')[0].toLowerCase();

        if (safeRole === 'artist' && ARTORA.store) {
          const apps = ARTORA.store.getApplications();
          apps.unshift({
            id: 'app-' + Date.now(),
            name,
            email,
            specialty: 'Pending Profile Setup',
            location: 'Addis Ababa, Ethiopia',
            status: 'pending'
          });
          ARTORA.store.saveApplications(apps);
        }

        if (ARTORA.store) {
          const accounts = ARTORA.store.getAccounts();
          accounts.unshift({
            id: newUserId,
            username,
            name,
            email,
            password,
            role: safeRole,
            status: safeRole === 'artist' ? 'pending' : 'active'
          });
          ARTORA.store.saveAccounts(accounts);
        }

        const regRedirect = registerForm.dataset.redirect ? 'dashboard' : false;
        completeAuthentication({
          id: newUserId,
          username,
          name,
          email,
          role: safeRole,
          status: safeRole === 'artist' ? 'pending_approval' : 'active'
        }, regRedirect);
        registerForm.reset();
      });
    }
  }

  ARTORA.auth = {
    getCurrentUser,
    setCurrentUser,
    getDashboardUrl,
    requireAuth,
    openAuthModal
  };

  function initDemoRoleButtons() {
    document.querySelectorAll('[data-demo-role]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const role = btn.dataset.demoRole;
        const presets = {
          customer: { id: 'acc-1', username: 'rahel', name: 'Rahel Tesfaye', email: 'rahel@artora.art', role: 'customer', status: 'active' },
          artist: { id: 'acc-2', username: 'dawit', name: 'Dawit Tadesse', email: 'dawit@artora.art', role: 'artist', status: 'active' },
          admin: { id: 'acc-admin', username: 'admin', name: 'ARTORA Admin', email: 'admin@artora.art', role: 'admin', status: 'active' }
        };
        const chosen = presets[role];
        if (!chosen) return;
        const target =
          role === 'admin'
            ? ARTORA.utils.pageUrl('dashboard/admin/index.html')
            : role === 'artist'
              ? ARTORA.utils.pageUrl('dashboard/artist/index.html')
              : ARTORA.utils.pageUrl('dashboard/customer/index.html');
        completeAuthentication(chosen, target);
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderAuthControls();
    initAuthForms();
    initDemoRoleButtons();
  });
})();
