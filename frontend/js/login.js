(function () {
  const { toast } = window.ShopUI;
  let mode = "login";

  const title = document.getElementById("auth-title");
  const sub = document.getElementById("auth-sub");
  const btn = document.getElementById("auth-btn");
  const label = document.getElementById("auth-label");
  const spin = document.getElementById("auth-spin");
  const alt = document.getElementById("auth-alt");
  const altLink = document.getElementById("auth-alt-link");

  const nameField = document.getElementById("field-name");
  const confirmField = document.getElementById("field-confirm");
  const nameInput = document.getElementById("name");
  const confirmInput = document.getElementById("confirm");
  const emailInput = document.getElementById("email");
  const pwInput = document.getElementById("password");
  const strengthBar = document.getElementById("strength-bar");
  const strengthLabel = document.getElementById("strength-label");
  const strengthMeter = document.getElementById("strength-meter");

  const errs = {
    name: document.getElementById("name-err"),
    email: document.getElementById("email-err"),
    password: document.getElementById("password-err"),
    confirm: document.getElementById("confirm-err"),
  };

  const colors = { weak: "#e53935", okay: "#ff9f00", strong: "#388e3c", vstrong: "#2e7d32" };

  document.getElementById("toggle-pw").addEventListener("click", () => {
    const t = document.getElementById("toggle-pw");
    const isPw = pwInput.type === "password";
    pwInput.type = isPw ? "text" : "password";
    if (mode === "register") confirmInput.type = isPw ? "text" : "password";
    t.textContent = isPw ? "Hide" : "Show";
  });

  pwInput.addEventListener("input", () => {
    if (mode !== "register") return;
    const st = window.App.Auth.passwordStrength(pwInput.value);
    strengthBar.style.width = st.score ? (st.score / 4) * 100 + "%" : "0";
    strengthBar.style.background = colors[st.class] || "#eee";
    strengthLabel.textContent = st.label;
    strengthLabel.className = "strength-label";
    if (pwInput.value) strengthLabel.classList.add(st.class);
  });

  const clearInputErrors = () => {
    [nameInput, emailInput, pwInput, confirmInput].forEach((el) => el.classList.remove("invalid"));
    Object.values(errs).forEach((e) => e.classList.remove("show"));
  };
  [nameInput, emailInput, pwInput, confirmInput].forEach((el) => el.addEventListener("input", clearInputErrors));

  function setMode(m) {
    mode = m;
    const isRegister = m === "register";

    document.getElementById("tg-login").classList.toggle("active", !isRegister);
    document.getElementById("tg-register").classList.toggle("active", isRegister);

    nameField.classList.toggle("hide", !isRegister);
    confirmField.classList.toggle("hide", !isRegister);
    strengthMeter.classList.toggle("hide", !isRegister);
    strengthLabel.classList.toggle("hide", !isRegister);

    title.textContent = isRegister ? "Create Account" : "Login";
    sub.textContent = isRegister ? "Get started in under a minute" : "Access your ShopVerse account";
    label.textContent = isRegister ? "Create Account" : "Login";
    alt.innerHTML = isRegister
      ? 'Already have an account? <a href="#" id="auth-alt-link">Login</a>'
      : 'New to ShopVerse? <a href="#" id="auth-alt-link">Create an account</a>';
    document.getElementById("auth-alt-link").addEventListener("click", (e) => { e.preventDefault(); setMode(isRegister ? "login" : "register"); });

    pwInput.type = "password";
    confirmInput.type = "password";
    document.getElementById("toggle-pw").textContent = "Show";
    clearInputErrors();
  }

  document.getElementById("tg-login").addEventListener("click", () => setMode("login"));
  document.getElementById("tg-register").addEventListener("click", () => setMode("register"));
  altLink.addEventListener("click", (e) => { e.preventDefault(); setMode("register"); });

  btn.addEventListener("click", async () => {
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = pwInput.value;
    const confirm = confirmInput.value;
    let ok = true;

    if (mode === "register") {
      if (name.length < 2) { nameInput.classList.add("invalid"); errs.name.classList.add("show"); ok = false; }
    }
    if (!window.App.Auth.isValidEmail(email)) { emailInput.classList.add("invalid"); errs.email.classList.add("show"); ok = false; }
    if (mode === "register") {
      const st = window.App.Auth.passwordStrength(password);
      if (st.score < 2) { pwInput.classList.add("invalid"); errs.password.classList.add("show"); ok = false; }
      if (password !== confirm) { confirmInput.classList.add("invalid"); errs.confirm.classList.add("show"); ok = false; }
    } else {
      if (!password) { pwInput.classList.add("invalid"); errs.password.classList.add("show"); ok = false; }
    }
    if (!ok) { toast("Please fix the highlighted fields", "error"); return; }

    btn.disabled = true; spin.classList.add("show");
    label.textContent = mode === "register" ? "Creating account..." : "Logging in...";

    if (mode === "register") {
      const res = await window.App.Auth.registerUser({ name, email, password });
      window.App.Auth.setSession(res.user, "mock-token");
      btn.disabled = false; spin.classList.remove("show"); label.textContent = "Create Account";
      toast(res.simulated ? "Account created Successfully 🎉" : "Account created successfully 🎉");
    } else {
      const res = await window.App.Auth.loginUser({ email, password });
      window.App.Auth.setSession(res.user, res.token);
      btn.disabled = false; spin.classList.remove("show"); label.textContent = "Login";
      toast(res.simulated ? "Logged in Successfully ✅" : "Welcome back! ✅");
    }
    setTimeout(() => { window.location.href = "../index.html"; }, 700);
  });

  [nameInput, emailInput, pwInput, confirmInput].forEach((el) => el.addEventListener("keydown", (e) => { if (e.key === "Enter") btn.click(); }));
})();
