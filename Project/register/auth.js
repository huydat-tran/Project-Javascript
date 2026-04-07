let users = [];

const firstNameRegister = document.querySelector("#register-firstName");
const lastNameRegister = document.querySelector("#register-lastName");
const emailRegister = document.querySelector("#register-email");
const passwordRegister = document.querySelector("#register-password");
const confirmRegister = document.querySelector("#register-confirm");
const form = document.querySelector("#form");
const loginBtn = document.querySelector("#login-btn");
const toggles = document.querySelectorAll(".toggle-password");

// Error
const errorFirstName = document.querySelector("#error-firstName");
const errorLastName = document.querySelector("#error-lastName");
const errorEmail = document.querySelector("#error-email");
const errorPassword = document.querySelector("#error-password");
const errorConfirm = document.querySelector("#error-confirm");

const saveToLocal = () => {
  localStorage.setItem("users", JSON.stringify(users));
};

const loadFromLocal = () => {
  const data = localStorage.getItem("users");
  if (data) users = JSON.parse(data);
};
loadFromLocal();

const registerValidate = (first, last, email, password, confirm) => {
  let isValid = true;
  let regexPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
  //   /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/
  errorFirstName.textContent = "";
  errorLastName.textContent = "";
  errorEmail.textContent = "";
  errorPassword.textContent = "";
  errorConfirm.textContent = "";

  if (!first) {
    errorFirstName.textContent = "Enter your first name!";
    isValid = false;
  }
  if (!last) {
    errorLastName.textContent = "Enter your last name!";
    isValid = false;
  }
  if (!email) {
    errorEmail.textContent = "Enter your email!";
    isValid = false;
  } else if (users.some((u) => u.email === email)) {
    errorEmail.textContent = "Email already exist!";
    isValid = false;
  } else {
    let regex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!regex.test(email)) {
      errorEmail.textContent = "Email wrong format!";
      isValid = false;
    }
  }
  if (!regexPassword.test(password)) {
    errorPassword.textContent =
      "Password requires captital, numbers and more than 8 words";
    isValid = false;
  }
  if (confirm != password) {
    errorConfirm.textContent = "Doesn't match with password";
    isValid = false;
  }
  return isValid;
};

const handleRegister = () => {
  const firstname = firstNameRegister.value.trim();
  const lastName = lastNameRegister.value.trim();
  const email = emailRegister.value.trim();
  const password = passwordRegister.value.trim();
  const confirmPassword = confirmRegister.value.trim();

  if (!registerValidate(firstname, lastName, email, password, confirmPassword))
    return;

  let newUser = {
    id: crypto.randomUUID(), // 3333-23424242-2243243242
    firstname,
    lastName,
    email,
    password,
  };
  users.push(newUser);
  saveToLocal();
  Swal.fire({
    title: "Success!",
    text: "Created your account!",
    icon: "success",
  }).then(() => {
    window.location.href = "../index.html";
  });
};

// Lắng nghe sự kiện
form.addEventListener("submit", (e) => {
  e.preventDefault();
  handleRegister();
});

loginBtn.addEventListener("click", () => {
  window.location.href = "/login.html";
});

toggles.forEach((toggle) => {
  toggle.addEventListener("click", () => {
    const targetID = toggle.dataset.target;
    const input = document.getElementById(targetID);
    if (input.type === "password") {
      input.type = "text";
      toggle.textContent = "🙉";
    } else {
      input.type = "password";
      toggle.textContent = "🙈";
    }
  });
});
