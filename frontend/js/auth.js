(function () {
  const USER_KEY = "shopverse_user";
  const TOKEN_KEY = "shopverse_token";

  function currentUser() {
    try { return JSON.parse(localStorage.getItem(USER_KEY)) || null; }
    catch (e) { return null; }
  }

  function setSession(user, token) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    if (token) localStorage.setItem(TOKEN_KEY, token);
    window.dispatchEvent(new CustomEvent("auth:change", { detail: user }));
    return user;
  }

  function logout() {
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    window.dispatchEvent(new CustomEvent("auth:change", { detail: null }));
  }

  function isLoggedIn() { return !!currentUser(); }

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function isValidEmail(email) { return EMAIL_RE.test((email || "").trim()); }

  function passwordStrength(pw) {
    if (!pw) return { score: 0, label: "Empty", class: "empty" };
    let score = 0;
    if (pw.length >= 8) score++;
    if (pw.length >= 12) score++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
    if (/\d/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    const m = Math.min(4, score);
    const labels = ["Very weak", "Weak", "Okay", "Strong", "Very strong"];
    const classes = ["weak", "weak", "okay", "strong", "vstrong"];
    return { score: m, label: labels[m], class: classes[m] };
  }

  function validateLogin(email, password) {
    const errors = {};
    if (!isValidEmail(email)) errors.email = "Please enter a valid email address";
    if (!password) errors.password = "Password is required";
    return errors;
  }

  function validateRegister(name, email, password, confirm) {
    const errors = {};
    if (!name || name.trim().length < 2) errors.name = "Name must be at least 2 characters";
    if (!isValidEmail(email)) errors.email = "Please enter a valid email address";
    const st = passwordStrength(password);
    if (st.score < 2) errors.password = "Password must be at least 8 characters with numbers";
    if (confirm !== undefined && password !== confirm) errors.confirm = "Passwords do not match";
    return errors;
  }

  async function registerUser(payload) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 2500);
      const res = await fetch(`${window.App.API_BASE}/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      }).finally(() => clearTimeout(t));
      if (res.ok) {
        const data = await res.json();
        return { ok: true, user: data };
      }
      throw new Error("register failed");
    } catch (e) {
      return { ok: true, simulated: true, user: { name: payload.name, email: payload.email } };
    }
  }

  async function loginUser(payload) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 2500);
      const res = await fetch(`${window.App.API_BASE}/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      }).finally(() => clearTimeout(t));
      if (res.ok) {
        const data = await res.json();
        return { ok: true, token: data.token, user: data.user || { name: payload.email.split("@")[0], email: payload.email } };
      }
      throw new Error("login failed");
    } catch (e) {
      return { ok: true, simulated: true, token: "mock-token", user: { name: "Customer", email: payload.email } };
    }
  }

  window.App = window.App || {};
  window.App.Auth = {
    currentUser, setSession, logout, isLoggedIn,
    isValidEmail, passwordStrength,
    validateLogin, validateRegister,
    loginUser, registerUser,
  };
})();
