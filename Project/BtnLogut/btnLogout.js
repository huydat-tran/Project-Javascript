const btnLogout = document.querySelector("#btn-logout");

if (btnLogout) {
  btnLogout.addEventListener("click", () => {
    Swal.fire({
      title: "Are you sure?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, log out!",
    }).then((result) => {
      if (result.isConfirmed) localStorage.removeItem("currentUser");
      window.location.href = "/index.html";
    });
  });
}
