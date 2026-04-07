let currentPage = 1;
const itemsPerPage = 5;
const currentUser = JSON.parse(localStorage.getItem("currentUser"));
if (!currentUser) window.location.href = "../index.html";
const currentUserId = currentUser.id;

let allCategories = []; // Mảng chứa data của TẤT CẢ mọi người
let categories = [];
let filteredCategories = [];

const btnAdd = document.querySelector("#add-category");
const tbodyElement = document.querySelector("#tbody");
const modalOverlay = document.querySelector("#modal-overlay");
const btnClose = document.querySelector("#btn-close");
const btnCancel = document.querySelector("#btn-cancel");
const btnSave = document.querySelector("#btn-save");
const page = document.querySelector("#pagination");

let isUpdated = null;

// Input
const categoryInput = document.querySelector("#category-name");
const categoryDescription = document.querySelector("#category-desc");
const searchCategory = document.querySelector("#search-category");

// Error
const errorCategory = document.querySelector("#error-name");
const errorDescription = document.querySelector("#error-description");

// Load & Save
const saveCategory = () => {
  // Xóa các category cũ của user này trong mảng tổng
  allCategories = allCategories.filter((c) => c.userId !== currentUserId);
  //  Nhét các category mới của user này vào mảng tổng
  allCategories = [...allCategories, ...categories];
  //  Lưu mảng tổng xuống local
  localStorage.setItem("categories", JSON.stringify(allCategories));
};

const loadCategory = () => {
  const data = localStorage.getItem("categories");
  allCategories = data ? JSON.parse(data) : [];

  // Chỉ lấy những category có userId trùng với người đang đăng nhập
  categories = allCategories.filter((c) => c.userId === currentUserId);
  filteredCategories = [...categories];
};
loadCategory();

// Reset modal
const modalReset = () => {
  categoryInput.value = "";
  categoryDescription.value = "";
};

// Button actions
btnSave.addEventListener("click", (e) => {
  e.preventDefault();
  addCategory();
});

btnClose.addEventListener("click", () => {
  modalOverlay.classList.add("hidden");
  modalReset();
});

btnCancel.addEventListener("click", () => {
  modalOverlay.classList.add("hidden");
  modalReset();
});

btnAdd.addEventListener("click", () => {
  modalReset();
  isUpdated = null;
  document.querySelector("#titleModal").textContent = "Add Category";
  modalOverlay.classList.remove("hidden");
});

const updateUI = () => {
  const start = (currentPage - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  const paginatedData = filteredCategories.slice(start, end);

  tbodyElement.innerHTML = paginatedData
    .map(
      (cate) => `
    <tr data-id="${cate.id}">
        <td>${cate.category}</td>
        <td>${cate.description}</td>
        <td>
            <button class="btn btn-warning btn-edit">Edit</button>
            <button class="btn btn-danger btn-delete">Delete</button>
        </td>
    </tr>
  `,
    )
    .join("");

  renderPagination();
};

const renderPagination = () => {
  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage);
  if (totalPages <= 1) {
    page.innerHTML = "";
    return;
  }

  // Prev
  let buttons = `
    <button class="page-btn ${currentPage === 1 ? "disabled" : ""}" data-page="prev">
      &laquo; Prev
    </button>
  `;

  for (let i = 1; i <= totalPages; i++) {
    buttons += `<button class="page-btn ${
      i === currentPage ? "active" : ""
    }" data-page="${i}">${i}</button>`;
  }

  // Next
  buttons += `
    <button class="page-btn ${currentPage === totalPages ? "disabled" : ""}" data-page="next">
      Next &raquo;
    </button>
  `;

  page.innerHTML = buttons;
};

const inputValidate = (category, description) => {
  let isValid = true;

  errorCategory.textContent = "";
  errorDescription.textContent = "";

  if (!category) {
    errorCategory.textContent = "Enter category!!";
    isValid = false;
  } else if (
    categories.some(
      (cate) =>
        cate.category.toLowerCase() === category.toLowerCase() &&
        cate.id !== isUpdated,
    )
  ) {
    errorCategory.textContent = "Category already existed!!";
    isValid = false;
  }
  if (!description) {
    errorDescription.textContent = "Enter category's description!";
    isValid = false;
  }

  return isValid;
};

// Add / Edit
const addCategory = () => {
  const category = categoryInput.value.trim();
  const description = categoryDescription.value.trim();
  if (!inputValidate(category, description)) return;

  if (isUpdated) {
    const categoryEdit = categories.find((cate) => cate.id === isUpdated);
    categoryEdit.category = category;
    categoryEdit.description = description;
    Swal.fire("Success!", "Category edited successfully!", "success");
    isUpdated = null;
    document.querySelector("#titleModal").textContent = "Add Category";
  } else {
    categories.push({
      id: crypto.randomUUID(),
      category,
      description,
      userId: currentUserId,
    });

    Swal.fire({
      title: "Category added successfully!",
      icon: "success",
      draggable: true,
    });
  }

  saveCategory();
  modalOverlay.classList.add("hidden");
  modalReset();

  handleFilter();
};

// Edit / Delete handlers
tbodyElement.addEventListener("click", (e) => {
  const btnEdit = e.target.closest(".btn-edit");
  const btnDelete = e.target.closest(".btn-delete");

  if (btnEdit) handleEdit(btnEdit.closest("tr").dataset.id);
  if (btnDelete) handleDelete(btnDelete.closest("tr").dataset.id);
});

const handleEdit = (id) => {
  const category = categories.find((c) => c.id === id);
  if (!category) return;

  categoryInput.value = category.category;
  categoryDescription.value = category.description;

  isUpdated = id;
  document.querySelector("#titleModal").textContent = "Edit Category";
  modalOverlay.classList.remove("hidden");
};

const handleDelete = (id) => {
  Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  }).then((result) => {
    if (result.isConfirmed) {
      let words = JSON.parse(localStorage.getItem("words")) || [];
      categories = categories.filter((w) => w.id !== id);
      words = words.filter((w) => w.categoryId !== id);

      if (isUpdated === id) {
        isUpdated = null;
        modalReset();
      }
      saveCategory();
      localStorage.setItem("words", JSON.stringify(words));
      handleFilter();
      Swal.fire({
        title: "Deleted!",
        text: "Your file has been deleted.",
        icon: "success",
      });
    }
  });
};

// Search + Filter
const handleFilter = () => {
  const keyword = searchCategory.value.toLowerCase();

  filteredCategories = categories; // Mỗi lần filter là đều reset lại

  if (keyword) {
    filteredCategories = filteredCategories.filter((c) =>
      c.category.toLowerCase().includes(keyword),
    );
  }

  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage);

  if (currentPage > totalPages && totalPages > 0) {
    currentPage = totalPages;
  } else if (totalPages === 0) {
    currentPage = 1;
  }

  updateUI();
};
searchCategory.addEventListener("input", () => {
  currentPage = 1;
  handleFilter();
});

// Pagination click
page.addEventListener("click", (e) => {
  const pageBtn = e.target.closest(".page-btn");
  if (!pageBtn || pageBtn.classList.contains("disabled")) return;

  const action = pageBtn.dataset.page;

  if (action === "prev") {
    currentPage--;
  } else if (action === "next") {
    currentPage++;
  } else {
    currentPage = Number(action);
  }

  updateUI(); // Vẽ lại bảng và gọi lại renderPagination
});
// Khởi tạo
updateUI();
