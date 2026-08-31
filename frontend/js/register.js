(function () {
  const { toast } = window.ShopUI;
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const pwInput = document.getElementById("password");
  const confirmInput = document.getElementById("confirm");
  const btn = document.getElementById("register-btn");
  const label = document.getElementById("register-label");
  const spin = document.getElementById("register-spin");
  const strengthBar = document.getElementById("strength-bar");
  const strengthLabel = document.getElementById("strength-label");

  const errs = {
    name: document.getElementById("name-err"),
    email: document.getElementById("email-err"),
    password: document.getElementById("password-err"),
    confirm: document.getElementById("confirm-err"),
  };

  document.getElementById("toggle-pw").addEventListener("click", () => {
    const t = document.getElementById("toggle-pw");
    const isPw = pwInput.type === "password";
    pwInput.type = isPw ? "text" : "password";
    confirmInput.type = isPw ? "text" : "password";
    t.textContent = isPw ? "Hide" : "Show";
  });

  const colors = { weak: "#e53935", okay: "#ff9f00", strong: "#388e3c", vstrong: "#2e7d32" };
  pwInput.addEventListener("input", () => {
    const st = window.App.Auth.passwordStrength(pwInput.value);
    strengthBar.style.width = st.score ? (st.score / 4) * 100 + "%" : "0";
    strengthBar.style.background = colors[st.class] || "#eee";
    strengthLabel.textContent = st.label;
    strengthLabel.className = "strength-label";
    if (pwInput.value) strengthLabel.classList.add(st.class);
  });

  const clearInputErrors = () => {
    nameInput.classList.remove("invalid"); errs.name.classList.remove("show");
    emailInput.classList.remove("invalid"); errs.email.classList.remove("show");
    pwInput.classList.remove("invalid"); errs.password.classList.remove("show");
    confirmInput.classList.remove("invalid"); errs.confirm.classList.remove("show");
  };
  [nameInput, emailInput, pwInput, confirmInput].forEach((el) => el.addEventListener("input", clearInputErrors));

  btn.addEventListener("click", async () => {
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const password = pwInput.value;
    const confirm = confirmInput.value;
    let ok = true;

    if (name.length < 2) { nameInput.classList.add("invalid"); errs.name.classList.add("show"); ok = false; }
    if (!window.App.Auth.isValidEmail(email)) { emailInput.classList.add("invalid"); errs.email.classList.add("show"); ok = false; }
    const st = window.App.Auth.passwordStrength(password);
    if (st.score < 2) { pwInput.classList.add("invalid"); errs.password.classList.add("show"); ok = false; }
    if (password !== confirm) { confirmInput.classList.add("invalid"); errs.confirm.classList.add("show"); ok = false; }
    if (!ok) { toast("Please fix the highlighted fields", "error"); return; }

    btn.disabled = true; spin.classList.add("show"); label.textContent = "Creating account...";

    const res = await window.App.Auth.registerUser({ name, email, password });
    window.App.Auth.setSession(res.user, "mock-token");

    btn.disabled = false; spin.classList.remove("show"); label.textContent = "Create Account";
    toast(res.simulated ? "Account created successfully 🎉" : "Account created successfully 🎉");
    setTimeout(() => { window.location.href = "../index.html"; }, 700);
  });

  [nameInput, emailInput, pwInput, confirmInput].forEach((el) => el.addEventListener("keydown", (e) => { if (e.key === "Enter") btn.click(); }));
})();
