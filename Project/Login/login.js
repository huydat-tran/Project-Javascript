const emailLogin = document.querySelector("#login-email");
const passwordLogin = document.querySelector("#login-password");
const registerBtn = document.querySelector("#register-btn");
const form = document.querySelector("#form");
const togglePassword = document.querySelector("#togglePassword");

// Error

const errorEmail = document.querySelector("#error-email");
const errorPassword = document.querySelector("#error-password");

const currentUser = JSON.parse(localStorage.getItem("currentUser"));

if (currentUser) window.location.href = "../Homepage/homepage.html";

const loadFromLocal = () => {
  const data = localStorage.getItem("users");
  return data ? JSON.parse(data) : [];
};

const loginValidate = (email, password) => {
  let isValid = true;

  errorEmail.textContent = "";
  errorPassword.textContent = "";

  if (!email) {
    errorEmail.textContent = "Không được để trống";
    isValid = false;
  }
  if (!password) {
    errorPassword.textContent = "Không được để trống";
    isValid = false;
  }
  return isValid;
};

const handleLogin = () => {
  const email = emailLogin.value.trim();
  const password = passwordLogin.value.trim();

  if (!loginValidate(email, password)) return;

  const users = loadFromLocal();
  const user = users.find((u) => u.email === email && u.password === password);

  if (user) {
    localStorage.setItem("currentUser", JSON.stringify(user));
    Swal.fire({
      title: "Success!",
      text: "Đăng nhập thành công!",
      icon: "success",
    }).then(() => {
      window.location.href = "../Homepage/homepage.html";
    });
  } else {
    Swal.fire({
      icon: "error",
      title: "Oops...",
      text: "Email hoặc là mật khẩu sai!",
    });
  }
};

form.addEventListener("submit", (e) => {
  e.preventDefault();
  handleLogin();
});

registerBtn.addEventListener("click", () => {
  window.location.href = "../register/register.html";
});

togglePassword.addEventListener("click", () => {
  if (passwordLogin.type == "password") {
    passwordLogin.type = "text";
    togglePassword.textContent = "🙉";
  } else {
    passwordLogin.type = "password";
    togglePassword.textContent = "🙈";
  }
});
