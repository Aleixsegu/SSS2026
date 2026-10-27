const form = document.getElementById("login-form");
const username = document.getElementById("username");
const password = document.getElementById("password");
const error = document.getElementById("error");
const welcome = document.getElementById("welcome");
const userName = document.getElementById("user-name");
const sessionTime = document.getElementById("session-time");
const togglePassword = document.getElementById("toggle-password");
const logout = document.getElementById("logout");

function showError(message) {
  error.textContent = message;
  error.hidden = false;
}

function clearError() {
  error.textContent = "";
  error.hidden = true;
}

togglePassword.addEventListener("click", () => {
  const visible = password.type === "text";
  password.type = visible ? "password" : "text";
  togglePassword.textContent = visible ? "Show" : "Hide";
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearError();

  const user = username.value.trim();
  const secret = password.value;

  if (user.length < 3) {
    showError("The username must have at least 3 characters.");
    username.focus();
    return;
  }

  if (secret.length < 6) {
    showError("The password must have at least 6 characters.");
    password.focus();
    return;
  }

  userName.textContent = user;
  sessionTime.textContent = new Date().toLocaleTimeString();
  form.hidden = true;
  welcome.hidden = false;
});

logout.addEventListener("click", () => {
  password.value = "";
  password.type = "password";
  togglePassword.textContent = "Show";
  clearError();
  welcome.hidden = true;
  form.hidden = false;
  username.focus();
});
