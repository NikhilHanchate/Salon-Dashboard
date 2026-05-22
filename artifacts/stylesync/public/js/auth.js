/**
 * StyleSync Auth Module
 * Connects to the real StyleSync API backend.
 */
const auth = (() => {
  const USER_KEY = 'stylesync_user';

  function getUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setUser(user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  function clearUser() {
    localStorage.removeItem(USER_KEY);
  }

  function isLoggedIn() {
    return getUser() !== null;
  }

  async function login(email, password) {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (response.ok && data.user) {
      setUser(data.user);
      return { success: true, user: data.user };
    }

    return { success: false, error: data.error || 'Login failed' };
  }

  async function register(userData) {
    const response = await fetch('/api/auth/register/user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(userData),
    });

    const data = await response.json();

    if (response.ok && data.user) {
      setUser(data.user);
      return { success: true, user: data.user };
    }

    return { success: false, error: data.error || 'Registration failed' };
  }

  async function logout() {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch {}
    clearUser();
  }

  async function verifySession() {
    try {
      const response = await fetch('/api/auth/me', {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        if (data.user) {
          setUser(data.user);
          return data.user;
        }
      }
    } catch {}
    clearUser();
    return null;
  }

  return { login, register, logout, getUser, isLoggedIn, verifySession };
})();

// On page load: sync session with server and update nav
document.addEventListener('DOMContentLoaded', async () => {
  const user = await auth.verifySession();
  updateNavForUser(user);
});

function updateNavForUser(user) {
  const navActions = document.querySelector('.nav-actions');
  if (!navActions) return;

  if (user) {
    const loginBtn = navActions.querySelector('a[href="login.html"]');
    const signupBtn = navActions.querySelector('a[href="signup.html"]');

    if (loginBtn) loginBtn.remove();
    if (signupBtn) signupBtn.remove();

    const profileLink = document.createElement('a');
    profileLink.href = 'profile.html';
    profileLink.className = 'btn-outline';
    profileLink.innerHTML = `<i class="fas fa-user"></i> ${user.name || user.email}`;

    const logoutBtn = document.createElement('button');
    logoutBtn.className = 'btn-primary';
    logoutBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> Logout';
    logoutBtn.style.border = 'none';
    logoutBtn.addEventListener('click', async () => {
      await auth.logout();
      window.location.href = 'index.html';
    });

    navActions.appendChild(profileLink);
    navActions.appendChild(logoutBtn);
  }
}
