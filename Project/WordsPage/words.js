const currentUser = JSON.parse(localStorage.getItem("currentUser"));
if (!currentUser) window.location.href = "../index.html";
const currentUserId = currentUser.id;

let allWords = [];
let words = [];
let allCategories = [];
let categories = [];
let filteredWords = [];

const btnAdd = document.querySelector("#addWord");
const tbodyElement = document.querySelector("#tbody");
const modalOverlay = document.querySelector("#modal-overlay");
const btnClose = document.querySelector("#btn-close");
const btnCancel = document.querySelector("#btn-cancel");
const btnSave = document.querySelector("#btn-save");
const page = document.querySelector("#pagination");

// Input
const wordInput = document.querySelector("#vocabulary-name");
const meaningInput = document.querySelector("#vocabulary-meaning");
const wordCategories = document.querySelector("#vocabulary-category");
const searchCategory = document.querySelector("#search-category");
const filterCategories = document.querySelector("#categories-filter");

// Error
const errorWordInput = document.querySelector("#error-word");
const errorMeaning = document.querySelector("#error-meaning");
const errorCategory = document.querySelector("#error-category");

let isUpdated = null;
let currentPage = 1;
const itemsPerPage = 5;

const saveWords = () => {
  allWords = allWords.filter((w) => w.userId !== currentUserId);
  allWords = [...allWords, ...words];
  localStorage.setItem("words", JSON.stringify(allWords));
};
const loadWords = () => {
  const data = localStorage.getItem("words");
  allWords = data ? JSON.parse(data) : [];
  words = allWords.filter((w) => w.userId === currentUserId);
  filteredWords = [...words];
};

const loadCategories = () => {
  const data = localStorage.getItem("categories");
  allCategories = data ? JSON.parse(data) : [];
  // Lọc category để lúc thêm từ mới
  categories = allCategories.filter((c) => c.userId === currentUserId);
};

loadWords();
loadCategories();

const modalReset = () => {
  wordInput.value = "";
  meaningInput.value = "";
  wordCategories.value = "";

  errorWordInput.textContent = "";
  errorMeaning.textContent = "";
  errorCategory.textContent = "";
};

// Button
btnSave.addEventListener("click", (e) => {
  e.preventDefault();
  addWord();
});

btnClose.addEventListener("click", () => {
  modalOverlay.classList.add("hidden");
  modalReset();
});

btnCancel.addEventListener("click", () => {
  modalOverlay.classList.add("hidden");
  modalReset();
});

const updateUI = () => {
  const start = (currentPage - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  const paginatedWords = filteredWords.slice(start, end);

  tbodyElement.innerHTML = paginatedWords
    .map((w) => {
      const category = categories.find((c) => c.id === w.categoryId);
      return ` 
        <tr data-id="${w.id}">
            <td>${w.word}</td>
            <td class ="meaning-cell" title="${w.meaning}">${w.meaning}</td>
            <td>${category ? category.category : "Unknown"}</td>
            <td>
            <button class="btn btn-warning btn-edit">Edit</button>
            <button class="btn btn-danger btn-delete">Delete</button>
            </td>
        </tr>
        `;
    })
    .join("");

  renderPagination();
};

const renderPagination = () => {
  const totalPages = Math.ceil(filteredWords.length / itemsPerPage); // Làm tròn trang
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
    buttons += `
  <button 
       class="page-btn ${i === currentPage ? "active" : ""}" 
       data-page="${i}">
       ${i}
  </button>
`;
  } // data -page để cho biết là đang ở trang nào

  // Next
  buttons += `
    <button class="page-btn ${currentPage === totalPages ? "disabled" : ""}" data-page="next">
      Next &raquo;
    </button>
  `;
  page.innerHTML = buttons;
};

btnAdd.addEventListener("click", () => {
  modalReset();
  isUpdated = null;
  document.querySelector("#titleModal").textContent = "Add Word";
  modalOverlay.classList.remove("hidden");
});

const inputValidate = (word, meaning, category) => {
  let isValid = true;

  errorWordInput.textContent = "";
  errorMeaning.textContent = "";
  errorCategory.textContent = "";

  if (!word) {
    errorWordInput.textContent = "Enter new word!!";
    isValid = false;
  } else if (
    words.some(
      (w) => w.word.toLowerCase() === word.toLowerCase() && w.id !== isUpdated,
    )
  ) {
    errorWordInput.textContent = "Word already existed!!";
    isValid = false;
  }
  if (!meaning) {
    errorMeaning.textContent = "Enter word's meaning!";
    isValid = false;
  }
  if (!category) {
    errorCategory.textContent = "Enter category!!";
    isValid = false;
  }

  return isValid;
};

const addWord = () => {
  const word = wordInput.value.trim();
  const meaning = meaningInput.value.trim();
  const category = wordCategories.value.trim();

  if (!inputValidate(word, meaning, category)) return;

  if (isUpdated) {
    const wordEdit = words.find((w) => w.id === isUpdated);

    wordEdit.word = word;
    wordEdit.meaning = meaning;
    wordEdit.categoryId = category;

    Swal.fire({
      title: "Word edited successfully!",
      icon: "success",
      draggable: true,
    });

    isUpdated = null;
    document.querySelector("#titleModal").textContent = "Add Word";
  } else {
    const newWord = {
      id: crypto.randomUUID(),
      word,
      meaning,
      categoryId: category,
      userId: currentUserId,
    };

    words.push(newWord);
    Swal.fire({
      title: "Word added successfully!",
      icon: "success",
      draggable: true,
    });
  }
  saveWords();
  handleFilter();
  modalOverlay.classList.add("hidden");
  modalReset();
};

const renderCategories = () => {
  wordCategories.innerHTML =
    `<option value="">Select Category</option>` +
    categories
      .map((c) => `<option value="${c.id}">${c.category}</option>`)
      .join("");
};

const renderFilterCategories = () => {
  filterCategories.innerHTML =
    `<option value="all">All Categories</option>` +
    categories
      .map((c) => `<option value="${c.id}">${c.category}</option>`)
      .join("");
};

tbodyElement.addEventListener("click", (e) => {
  const editBtn = e.target.closest(".btn-edit");
  const btnDelete = e.target.closest(".btn-delete");

  if (editBtn) {
    const id = editBtn.closest("tr").dataset.id;
    handleEdit(id);
  }
  if (btnDelete) {
    const id = btnDelete.closest("tr").dataset.id;
    handleDelete(id);
  }
});
const handleEdit = (id) => {
  const word = words.find((w) => w.id === id);
  if (!word) return;

  wordInput.value = word.word;
  meaningInput.value = word.meaning;
  wordCategories.value = word.categoryId;

  isUpdated = id;
  document.querySelector("#titleModal").textContent = "Edit Word";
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
      words = words.filter((w) => w.id !== id);
      if (isUpdated === id) {
        isUpdated = null;
        modalReset();
      }
      saveWords();
      handleFilter();
      Swal.fire({
        title: "Deleted!",
        text: "Your file has been deleted.",
        icon: "success",
      });
    }
  });
};

const handleFilter = () => {
  const keyword = searchCategory.value.toLowerCase();
  const category = filterCategories.value;

  filteredWords = words;

  if (keyword) {
    filteredWords = filteredWords.filter((p) =>
      p.word.toLowerCase().includes(keyword),
    );
  }

  if (category && category !== "all") {
    filteredWords = filteredWords.filter((p) => p.categoryId === category);
  }

  const totalPages = Math.ceil(filteredWords.length / itemsPerPage);
  if (currentPage > totalPages && totalPages > 0) {
    currentPage = totalPages;
  } else if (totalPages === 0) {
    currentPage = 1; // N
  }
  //
  updateUI();
};

page.addEventListener("click", (e) => {
  const pageBtn = e.target.closest(".page-btn");

  // Nếu bấm trượt hoặc bấm vào nút đang bị disabled thì không làm gì cả
  if (!pageBtn || pageBtn.classList.contains("disabled")) return;

  const action = pageBtn.dataset.page;

  if (action === "prev") {
    currentPage--;
  } else if (action === "next") {
    currentPage++;
  } else {
    currentPage = Number(action); // Nếu là số thì nhảy đúng số đó
  }

  updateUI(); // Vẽ lại bảng
});

searchCategory.addEventListener("input", () => {
  currentPage = 1; // Khi gõ tìm kiếm -> Về trang 1
  handleFilter();
});

filterCategories.addEventListener("change", () => {
  currentPage = 1; // Khi đổi Dropdown -> Về trang 1
  handleFilter();
});

renderCategories();
renderFilterCategories();
updateUI();
