const currentUser = JSON.parse(localStorage.getItem("currentUser"));
if (!currentUser) window.location.href = "../index.html";
const currentUserId = currentUser.id;

let allLearnedWords = JSON.parse(localStorage.getItem("learnedWords")) || [];
let learnedWords = allLearnedWords.filter((w) => w.userId === currentUserId);

let words = JSON.parse(localStorage.getItem("words")) || [];
words = words.filter((w) => w.userId === currentUserId);

let categories = JSON.parse(localStorage.getItem("categories")) || [];
categories = categories.filter((c) => c.userId === currentUserId);

const categorySelect = document.querySelector("#category-select");
const flashcardContainer = document.querySelector("#flashcard-container");

// Button
const prevBtn = document.querySelector("#prev-btn");
const learnedBtn = document.querySelector("#learned-btn");
const nextBtn = document.querySelector("#next-btn");

// Progress
const progressCount = document.querySelector("#progress-count");
const progressFill = document.querySelector("#progress-fill");

//
const tbody = document.querySelector("#tbody");

// Phân trang
let currentPage = 1;
const itemsPerPage = 5; // Số từ hiển thị trên 1 trang (bạn tự chỉnh nhé)
const pageContainer = document.querySelector("#pagination");

let filteredWords = [];
let currentIndex = 0;

const isLearned = (id) => {
  return learnedWords.some((w) => w.wordId == id);
};

const filterWords = (categoryId) => {
  filteredWords = !categoryId
    ? words
    : words.filter((w) => w.categoryId === categoryId);

  currentIndex = 0;
  currentPage = 1;
};

const renderAll = () => {
  renderFlashcard();
  renderTable();
  updateProgress();
};

const renderFlashcard = () => {
  if (filteredWords.length === 0) {
    flashcardContainer.innerHTML = `<div class="empty-state">No words available</div>`;
    return;
  }
  const word = filteredWords[currentIndex];

  flashcardContainer.innerHTML = `

  <div class="flashcard ${isLearned(word.id) ? "learned" : ""}">
    <div class="flashcard-inner">

      <div class="flashcard-front">
        ${word.word}
      </div>

      <div class="flashcard-back">
        ${word.meaning}
      </div>

    </div>
  </div>

  `;
};

const renderCategories = () => {
  const html = categories
    .map((c) => `<option value="${c.id}">${c.category}</option>`)
    .join("");

  categorySelect.innerHTML += html;
};

const renderTable = () => {
  const start = (currentPage - 1) * itemsPerPage;
  const end = start + itemsPerPage;
  const paginatedWords = filteredWords.slice(start, end);

  const html = paginatedWords
    .map(
      (w) => `
      <tr>
        <td>${w.word}</td>
        <td>${w.meaning}</td>
        <td class="${isLearned(w.id) ? "learned" : ""} text-start">${isLearned(w.id) ? "Learned" : "Not Learned"}</td>
      </tr>
    `,
    )
    .join("");

  tbody.innerHTML = html;
  renderPagination();
};

const renderPagination = () => {
  const totalPages = Math.ceil(filteredWords.length / itemsPerPage);
  let buttons = "";

  buttons = `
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
  }

  // Next
  buttons += `
    <button class="page-btn ${currentPage === totalPages ? "disabled" : ""}" data-page="next">
      Next &raquo;
    </button>
  `;

  pageContainer.innerHTML = buttons;
};

const updateProgress = () => {
  const learned = filteredWords.filter((w) => isLearned(w.id)).length;

  const total = filteredWords.length;

  progressCount.textContent = `${learned}/${total}`;

  progressFill.style.width = total === 0 ? "0%" : (learned / total) * 100 + "%";
};

const markLearned = () => {
  const word = filteredWords[currentIndex];

  if (!word || isLearned(word.id)) return;

  learnedWords.push({
    wordId: word.id,
    date: new Date(),
    userId: currentUserId,
  });
  allLearnedWords = allLearnedWords.filter((w) => w.userId !== currentUserId);
  allLearnedWords = [...allLearnedWords, ...learnedWords];
  localStorage.setItem("learnedWords", JSON.stringify(allLearnedWords));
  renderAll();
};

const nextCard = () => {
  if (!filteredWords.length) return;

  currentIndex = (currentIndex + 1) % filteredWords.length; // Vòng lặp vô hạn

  renderFlashcard();
};

const prevCard = () => {
  if (!filteredWords.length) return;

  currentIndex =
    (currentIndex - 1 + filteredWords.length) % filteredWords.length;

  renderFlashcard();
};

categorySelect.addEventListener("change", (e) => {
  filterWords(e.target.value);

  renderAll();
});

nextBtn.addEventListener("click", nextCard);
prevBtn.addEventListener("click", prevCard);
learnedBtn.addEventListener("click", markLearned);

flashcardContainer.addEventListener("click", (e) => {
  const card = e.target.closest(".flashcard");

  if (card) card.classList.toggle("flip");
});

pageContainer.addEventListener("click", (e) => {
  const pageBtn = e.target.closest(".page-btn");

  // Nếu không phải nút bấm hoặc nút đang bị ẩn (disabled) thì bỏ qua
  if (!pageBtn || pageBtn.classList.contains("disabled")) return;

  const action = pageBtn.dataset.page;

  if (action === "prev") {
    currentPage--; // Lùi lại 1 trang
  } else if (action === "next") {
    currentPage++; // Tiến thêm 1 trang
  } else {
    currentPage = Number(action); // Nhảy đến số trang cụ thể
  }
  renderTable();
});

renderCategories();
filterWords("");
renderAll();
