// ===================================
// 1. DOM ELEMENTS
// ===================================

// Summary Elements
const balanceEl = document.getElementById("balance");
const moneyPlusEl = document.getElementById("money-plus");
const moneyMinusEl = document.getElementById("money-minus");
const loanTotalEl = document.getElementById("loan-total");

// Meal Counter & Meal Rate
const mealCountEl = document.getElementById("meal-count");
const mealBtn = document.querySelector(".btn-meal");
const mealRateInfoEl = document.getElementById("meal-rate-info");

// Transaction Elements
const historyListEl = document.getElementById("history-list");
const form = document.getElementById("form");
const textInput = document.getElementById("text");
const amountInput = document.getElementById("amount");
const categorySelect = document.getElementById("category");
const filterBtns = document.querySelectorAll(".filter-btn[data-filter]");
const navLinks = document.querySelectorAll(".nav-link");

// Search & Date Filter
const txSearchInput = document.getElementById("tx-search");
const txDateFilterInput = document.getElementById("tx-date-filter");
const clearTxFiltersBtn = document.getElementById("clear-tx-filters");

// General Buttons
const themeToggle = document.getElementById("theme-toggle");
const resetBtn = document.getElementById("reset-data");
const cancelEditBtn = document.getElementById("cancel-edit");

// Monthly Report
const reportMonthInput = document.getElementById("report-month");
const submitBtn = form.querySelector(".submit-btn");

// Budget Elements
const budgetInput = document.getElementById("budget-amount");
const saveBudgetBtn = document.getElementById("save-budget");
const budgetStatus = document.getElementById("budget-status");
const budgetSpentEl = document.getElementById("budget-spent");
const budgetRemainingEl = document.getElementById("budget-remaining");
const budgetTotalEl = document.getElementById("budget-total");
const budgetProgressBar = document.getElementById("budget-progress-bar");
const budgetMessage = document.getElementById("budget-message");

// Profile Elements
const openProfileBtn = document.getElementById("open-profile");
const profileModal = document.getElementById("profile-modal");
const profileForm = document.getElementById("profile-form");

const studentNameInput = document.getElementById("student-name");
const studentTrackSelect = document.getElementById("student-track");
const studentInstituteInput = document.getElementById("student-institute");
const studentDepartmentInput = document.getElementById("student-department");
const studentLevelSelect = document.getElementById("student-level");

const instituteLabel = document.getElementById("institute-label");
const departmentLabel = document.getElementById("department-label");
const levelLabel = document.getElementById("level-label");

const sidebarStudentName = document.getElementById("sidebar-student-name");
const sidebarStudentSubtitle = document.querySelector(".profile-info small");
const profileAvatar = document.querySelector(".profile-avatar");
const modalAvatar = document.querySelector(".profile-modal-avatar");

// Settings Elements
const openSettingsBtn = document.getElementById("open-settings");
const settingsModal = document.getElementById("settings-modal");

const currencySetting = document.getElementById("currency-setting");
const appearanceSetting = document.getElementById("appearance-setting");
const saveSettingsBtn = document.getElementById("save-settings");


// ===================================
// 2. LOCAL STORAGE KEYS
// ===================================

const TRANSACTIONS_KEY = "mess_transactions";
const MEAL_COUNT_KEY = "mess_meal_count";
const THEME_KEY = "mess_theme";
const BUDGET_KEY = "mess_monthly_budgets";

const PROFILE_KEY = "mess_student_profile";
const SETTINGS_KEY = "mess_app_settings";


// ===================================
// 3. CURRENT MONTH
// ===================================

const now = new Date();

const monthNames = [
    "January", "February", "March",
    "April", "May", "June",
    "July", "August", "September",
    "October", "November", "December"
];

document.getElementById("current-month").textContent =
    `${monthNames[now.getMonth()]} ${now.getFullYear()}`;

const currentMonth =
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

reportMonthInput.value = currentMonth;


// ===================================
// 4. LOAD DATA
// ===================================

function loadTransactions() {
    try {
        const data = JSON.parse(
            localStorage.getItem(TRANSACTIONS_KEY)
        );

        if (!Array.isArray(data)) return [];

        return data.map(item => ({
            ...item,
            settled: Boolean(item.settled),
            date: item.date || new Date(
                Number(item.id) || Date.now()
            ).toISOString().slice(0, 10)
        }));
    } catch (error) {
        console.error("Transaction loading error:", error);
        return [];
    }
}


function loadBudgets() {
    try {
        const data = JSON.parse(
            localStorage.getItem(BUDGET_KEY)
        );

        return data && typeof data === "object" && !Array.isArray(data)
            ? data
            : {};
    } catch (error) {
        console.error("Budget loading error:", error);
        return {};
    }
}


function loadProfile() {
    try {
        const data = JSON.parse(
            localStorage.getItem(PROFILE_KEY)
        );

        return data && typeof data === "object"
            ? data
            : {};
    } catch (error) {
        console.error("Profile loading error:", error);
        return {};
    }
}


function loadSettings() {
    try {
        const data = JSON.parse(
            localStorage.getItem(SETTINGS_KEY)
        );

        if (!data || typeof data !== "object") {
            return {
                currency: "BDT",
                appearance: localStorage.getItem(THEME_KEY) || "light"
            };
        }

        return {
            currency: data.currency === "USD" ? "USD" : "BDT",
            appearance: data.appearance === "dark" ? "dark" : "light"
        };
    } catch (error) {
        console.error("Settings loading error:", error);

        return {
            currency: "BDT",
            appearance: localStorage.getItem(THEME_KEY) || "light"
        };
    }
}


// Application State
let transactions = loadTransactions();
let budgets = loadBudgets();

let mealCount =
    Number.parseInt(localStorage.getItem(MEAL_COUNT_KEY), 10) || 0;

let currentFilter = "All";
let searchQuery = "";
let selectedDateFilter = "";
let editingId = null;

let studentProfile = loadProfile();
let appSettings = loadSettings();


// ===================================
// 5. MONEY FORMATTER
// ===================================

function formatMoney(value) {
    const amount = Number(value) || 0;

    if (appSettings.currency === "USD") {
        return `$ ${amount.toLocaleString("en-US", {
            maximumFractionDigits: 2
        })}`;
    }

    return `৳ ${amount.toLocaleString("en-BD", {
        maximumFractionDigits: 2
    })}`;
}


// ===================================
// 6. MEAL COUNTER & MEAL RATE
// ===================================

function updateMealUI() {
    mealCountEl.textContent =
        `${mealCount} ${mealCount === 1 ? "Meal" : "Meals"}`;

    if (!mealRateInfoEl) return;

    const totalMealCost = transactions
        .filter(item => item.category === "Mess/Meal" && item.amount < 0)
        .reduce((sum, item) => sum + Math.abs(item.amount), 0);

    const estimatedRate = mealCount > 0 ? totalMealCost / mealCount : 0;

    mealRateInfoEl.textContent =
        `Meal Cost: ${formatMoney(totalMealCost)} • Est. Rate: ${formatMoney(estimatedRate)}/meal`;
}


mealBtn.addEventListener("click", function () {
    mealCount++;

    localStorage.setItem(
        MEAL_COUNT_KEY,
        String(mealCount)
    );

    updateMealUI();
});


// ===================================
// 7. ADD AND EDIT TRANSACTION
// ===================================

form.addEventListener("submit", function (event) {
    event.preventDefault();

    const text = textInput.value.trim();
    const rawAmount = Number.parseFloat(amountInput.value);
    const category = categorySelect.value;

    if (
        !text ||
        !Number.isFinite(rawAmount) ||
        rawAmount <= 0
    ) {
        alert("Please enter a valid description and amount.");
        return;
    }

    const amount =
        category === "Pocket Money" ? rawAmount : -rawAmount;

    if (editingId !== null) {
        const transaction = transactions.find(
            item => String(item.id) === String(editingId)
        );

        if (transaction) {
            transaction.text = text;
            transaction.amount = amount;
            transaction.category = category;
            if (category !== "Due/Loan") {
                transaction.settled = false;
            }
        }

        editingId = null;
    } else {
        const newTransaction = {
            id: Date.now(),
            text: text,
            amount: amount,
            category: category,
            settled: false,
            date: new Date().toISOString().slice(0, 10)
        };

        transactions.unshift(newTransaction);
    }

    resetForm();
    saveAndRender();
});


// ===================================
// 8. RESET FORM
// ===================================

function resetForm() {
    form.reset();
    editingId = null;
    submitBtn.textContent = "＋ Add Entry";
    cancelEditBtn.hidden = true;
}


cancelEditBtn.addEventListener("click", resetForm);


// ===================================
// 9. RENDER TRANSACTION HISTORY
// ===================================

function getFilteredTransactions() {
    const query = searchQuery.trim().toLowerCase();

    return transactions.filter(function (item) {
        const matchesCategory =
            currentFilter === "All" || item.category === currentFilter;

        const matchesSearch =
            !query ||
            String(item.text).toLowerCase().includes(query) ||
            String(item.category).toLowerCase().includes(query);

        const matchesDate =
            !selectedDateFilter || item.date === selectedDateFilter;

        return matchesCategory && matchesSearch && matchesDate;
    });
}


function renderList() {
    historyListEl.replaceChildren();

    const filteredTransactions = getFilteredTransactions();

    if (filteredTransactions.length === 0) {
        const message = document.createElement("li");

        message.textContent = "No matching transactions found!";
        message.style.textAlign = "center";
        message.style.padding = "25px";

        historyListEl.appendChild(message);
        return;
    }

    filteredTransactions.forEach(function (item) {
        const isIncome = item.amount > 0;
        const isLoan = item.category === "Due/Loan";
        const isSettled = Boolean(item.settled);

        const li = document.createElement("li");
        li.className = `history-item ${
            isIncome ? "plus" : isLoan ? "loan" : "minus"
        }${isSettled ? " settled" : ""}`;

        const info = document.createElement("div");
        info.className = "item-info";

        const title = document.createElement("h4");
        title.textContent = item.text;

        if (isLoan && isSettled) {
            const badge = document.createElement("span");
            badge.className = "settled-badge";
            badge.textContent = "Settled";
            title.appendChild(badge);
        }

        const category = document.createElement("small");
        category.textContent = `${item.category} • ${item.date}`;

        info.append(title, category);

        const right = document.createElement("div");
        right.className = "item-right";

        const amount = document.createElement("span");
        amount.className = "item-amount";
        amount.textContent =
            `${isIncome ? "+" : "-"}${formatMoney(Math.abs(item.amount))}`;

        right.appendChild(amount);

        if (isLoan) {
            const settleBtn = document.createElement("button");
            settleBtn.type = "button";
            settleBtn.className = "settle-btn";
            settleBtn.dataset.settleId = item.id;
            settleBtn.textContent = isSettled ? "Unsettle" : "Settle";
            right.appendChild(settleBtn);
        }

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "edit-btn";
        editBtn.dataset.editId = item.id;
        editBtn.textContent = "Edit";

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "delete-btn";
        deleteBtn.dataset.deleteId = item.id;
        deleteBtn.textContent = "×";
        deleteBtn.title = "Delete Transaction";

        right.append(editBtn, deleteBtn);
        li.append(info, right);
        historyListEl.appendChild(li);
    });
}


// ===================================
// 10. UPDATE SUMMARY
// ===================================

function updateSummary() {
    const income = transactions
        .filter(item => item.amount > 0)
        .reduce((sum, item) => sum + item.amount, 0);

    const expense = transactions
        .filter(item => item.amount < 0)
        .reduce((sum, item) => sum + Math.abs(item.amount), 0);

    const balance = income - expense;

    const loan = transactions
        .filter(item => item.category === "Due/Loan" && !item.settled)
        .reduce((sum, item) => sum + Math.abs(item.amount), 0);

    balanceEl.textContent = formatMoney(balance);
    moneyPlusEl.textContent = formatMoney(income);
    moneyMinusEl.textContent = formatMoney(expense);
    loanTotalEl.textContent = formatMoney(loan);
}


// ===================================
// 11. MONTHLY REPORT
// ===================================

function getMonthTransactions(month) {
    return transactions.filter(
        item => item.date.startsWith(month)
    );
}


function calculateMonthTotals(month) {
    const monthTransactions = getMonthTransactions(month);

    const income = monthTransactions
        .filter(item => item.amount > 0)
        .reduce((sum, item) => sum + item.amount, 0);

    const expense = monthTransactions
        .filter(item => item.amount < 0)
        .reduce((sum, item) => sum + Math.abs(item.amount), 0);

    return {
        income,
        expense,
        balance: income - expense
    };
}


function updateMonthlyReport() {
    const selectedMonth = reportMonthInput.value;

    if (!selectedMonth) return;

    const totals = calculateMonthTotals(selectedMonth);

    document.getElementById("report-income").textContent =
        formatMoney(totals.income);

    document.getElementById("report-expense").textContent =
        formatMoney(totals.expense);

    document.getElementById("report-balance").textContent =
        formatMoney(totals.balance);
}


reportMonthInput.addEventListener("change", function () {
    updateMonthlyReport();
    updateBudgetUI();
});


// ===================================
// 12. SETTLE, EDIT AND DELETE DELEGATION
// ===================================

historyListEl.addEventListener("click", function (event) {
    const settleBtn = event.target.closest("[data-settle-id]");
    const editBtn = event.target.closest("[data-edit-id]");
    const deleteBtn = event.target.closest("[data-delete-id]");

    if (settleBtn) {
        const id = settleBtn.dataset.settleId;
        const tx = transactions.find(item => String(item.id) === String(id));
        if (!tx) return;

        tx.settled = !Boolean(tx.settled);
        saveAndRender();
        return;
    }

    if (editBtn) {
        editingId = editBtn.dataset.editId;

        const item = transactions.find(
            transaction =>
                String(transaction.id) === String(editingId)
        );

        if (!item) return;

        textInput.value = item.text;
        amountInput.value = Math.abs(item.amount);
        categorySelect.value = item.category;

        submitBtn.textContent = "Save Changes";
        cancelEditBtn.hidden = false;

        textInput.focus();
        document.getElementById("add-transaction").scrollIntoView({
            behavior: "smooth"
        });
    }

    if (deleteBtn) {
        const id = deleteBtn.dataset.deleteId;

        const confirmDelete = confirm(
            "Are you sure you want to delete this transaction?"
        );

        if (!confirmDelete) return;

        transactions = transactions.filter(
            item => String(item.id) !== String(id)
        );

        if (String(editingId) === String(id)) {
            resetForm();
        }

        saveAndRender();
    }
});


// ===================================
// 13. CATEGORY, SEARCH & DATE FILTER
// ===================================

filterBtns.forEach(function (button) {
    button.addEventListener("click", function () {
        filterBtns.forEach(function (btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");
        currentFilter = button.dataset.filter;

        renderList();
    });
});


if (txSearchInput) {
    txSearchInput.addEventListener("input", function () {
        searchQuery = txSearchInput.value;
        renderList();
    });
}


if (txDateFilterInput) {
    txDateFilterInput.addEventListener("change", function () {
        selectedDateFilter = txDateFilterInput.value;
        renderList();
    });
}


if (clearTxFiltersBtn) {
    clearTxFiltersBtn.addEventListener("click", function () {
        searchQuery = "";
        selectedDateFilter = "";
        currentFilter = "All";

        if (txSearchInput) txSearchInput.value = "";
        if (txDateFilterInput) txDateFilterInput.value = "";

        filterBtns.forEach(function (btn) {
            btn.classList.toggle("active", btn.dataset.filter === "All");
        });

        renderList();
    });
}


// ===================================
// 14. RESET ALL DATA
// ===================================

resetBtn.addEventListener("click", function () {
    const confirmReset = confirm(
        "Are you sure? All transactions, meal count and budgets will be deleted!"
    );

    if (!confirmReset) return;

    transactions = [];
    mealCount = 0;
    budgets = {};

    localStorage.removeItem(TRANSACTIONS_KEY);
    localStorage.removeItem(MEAL_COUNT_KEY);
    localStorage.removeItem(BUDGET_KEY);

    resetForm();
    saveAndRender();
});


// ===================================
// 15. DARK MODE / LIGHT MODE
// ===================================

function updateThemeButtonLabel(dark) {
    if (!themeToggle) return;

    themeToggle.innerHTML = dark
        ? `☀️ <span>Light Mode</span>`
        : `☾ <span>Dark Mode</span>`;
}


function setTheme(dark) {
    document.body.classList.toggle("dark-mode", dark);
    updateThemeButtonLabel(dark);

    const appearance = dark ? "dark" : "light";

    localStorage.setItem(THEME_KEY, appearance);

    appSettings.appearance = appearance;

    localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify(appSettings)
    );

    if (appearanceSetting) {
        appearanceSetting.value = appearance;
    }

    updateChartTheme();
}


themeToggle.addEventListener("click", function () {
    const isDark =
        document.body.classList.contains("dark-mode");

    setTheme(!isDark);
});


// ===================================
// 16. MONTHLY BUDGET TRACKER
// ===================================

function updateBudgetUI() {
    const selectedMonth = reportMonthInput.value;

    if (!selectedMonth) return;

    const budget = Number(budgets[selectedMonth]) || 0;
    const totals = calculateMonthTotals(selectedMonth);

    const spent = totals.expense;
    const remaining = budget - spent;

    budgetSpentEl.textContent = formatMoney(spent);
    budgetTotalEl.textContent = formatMoney(budget);
    budgetRemainingEl.textContent = formatMoney(remaining);

    budgetProgressBar.classList.remove("warning", "danger");
    budgetMessage.classList.remove("warning", "danger");

    if (budget <= 0) {
        budgetInput.value = "";

        budgetStatus.textContent = "No Budget Set";
        budgetStatus.className = "budget-status";

        budgetProgressBar.style.width = "0%";
        budgetMessage.textContent =
            "Set a budget to track your monthly expenses.";
        return;
    }

    const percentage = (spent / budget) * 100;
    const progress = Math.min(Math.max(percentage, 0), 100);

    budgetProgressBar.style.width = `${progress}%`;
    budgetInput.value = budget;

    if (percentage >= 100) {
        budgetStatus.textContent = "Budget Exceeded";
        budgetStatus.className = "budget-status danger";

        budgetProgressBar.classList.add("danger");
        budgetMessage.classList.add("danger");

        budgetMessage.textContent =
            `You have exceeded your budget by ${formatMoney(Math.abs(remaining))}!`;
    } else if (percentage >= 80) {
        budgetStatus.textContent = "Almost Reached";
        budgetStatus.className = "budget-status warning";

        budgetProgressBar.classList.add("warning");
        budgetMessage.classList.add("warning");

        budgetMessage.textContent =
            `Warning! You have used ${percentage.toFixed(1)}% of your budget.`;
    } else {
        budgetStatus.textContent = "On Track";
        budgetStatus.className = "budget-status safe";

        budgetMessage.textContent =
            `You have used ${percentage.toFixed(1)}% of your budget. Keep it up!`;
    }
}


saveBudgetBtn.addEventListener("click", function () {
    const selectedMonth = reportMonthInput.value;
    const amount = Number.parseFloat(budgetInput.value);

    if (!selectedMonth) {
        alert("Please select a month first.");
        return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid budget amount.");
        budgetInput.focus();
        return;
    }

    budgets[selectedMonth] = amount;

    localStorage.setItem(
        BUDGET_KEY,
        JSON.stringify(budgets)
    );

    updateBudgetUI();
    alert("Monthly budget saved successfully!");
});


// ===================================
// 17. STUDENT PROFILE (GENERAL, UNIVERSITY & POLYTECHNIC)
// ===================================

const trackLevelOptions = {
    general: [
        "Class 6", "Class 7", "Class 8",
        "Class 9", "Class 10 (SSC)",
        "Class 11", "Class 12 (HSC)",
        "Honours 1st Year", "Honours 2nd Year",
        "Honours 3rd Year", "Honours 4th Year",
        "Degree / Pass Course", "Other"
    ],
    university: [
        "1st Year (1st Semester)", "1st Year (2nd Semester)",
        "2nd Year (1st Semester)", "2nd Year (2nd Semester)",
        "3rd Year (1st Semester)", "3rd Year (2nd Semester)",
        "4th Year (1st Semester)", "4th Year (2nd Semester)",
        "Masters / Graduate", "Other"
    ],
    polytechnic: [
        "1st Semester", "2nd Semester", "3rd Semester", "4th Semester",
        "5th Semester", "6th Semester", "7th Semester", "8th Semester"
    ]
};


function populateLevelOptions(track, selectedValue = "") {
    if (!studentLevelSelect) return;

    const options = trackLevelOptions[track] || trackLevelOptions.general;
    studentLevelSelect.replaceChildren();

    const defaultOpt = document.createElement("option");
    defaultOpt.value = "";
    defaultOpt.textContent =
        track === "general"
            ? "Select Class / Year"
            : "Select Semester / Year";
    studentLevelSelect.appendChild(defaultOpt);

    options.forEach(function (optText) {
        const opt = document.createElement("option");
        opt.value = optText;
        opt.textContent = optText;
        if (optText === selectedValue) {
            opt.selected = true;
        }
        studentLevelSelect.appendChild(opt);
    });
}


function applyProfileTrackUI(track, savedLevel = "") {
    const activeTrack = trackLevelOptions[track] ? track : "general";

    if (instituteLabel && studentInstituteInput) {
        if (activeTrack === "university") {
            instituteLabel.textContent = "University Name";
            studentInstituteInput.placeholder = "Enter your university name";
        } else if (activeTrack === "polytechnic") {
            instituteLabel.textContent = "Polytechnic / Institute Name";
            studentInstituteInput.placeholder = "Enter your institute name";
        } else {
            instituteLabel.textContent = "School / College Name";
            studentInstituteInput.placeholder = "Enter your school or college name";
        }
    }

    if (departmentLabel && studentDepartmentInput) {
        if (activeTrack === "general") {
            departmentLabel.textContent = "Group / Stream (Optional)";
            studentDepartmentInput.placeholder = "e.g. Science, Humanities, Business Studies";
        } else if (activeTrack === "university") {
            departmentLabel.textContent = "Department / Subject";
            studentDepartmentInput.placeholder = "e.g. CSE, English, Economics....";
        } else {
            departmentLabel.textContent = "Department / Subject";
            studentDepartmentInput.placeholder = "e.g. CSE, EEE, ENT, RAC, FT....";
        }
    }

    if (levelLabel) {
        levelLabel.textContent =
            activeTrack === "general" ? "Class / Year" : "Semester / Year";
    }

    populateLevelOptions(activeTrack, savedLevel);
}


function updateSidebarProfile() {
    const name = studentProfile.name || "Student Account";
    const initial = name.trim().charAt(0).toUpperCase() || "S";

    if (sidebarStudentName) {
        sidebarStudentName.textContent = name;
    }

    if (sidebarStudentSubtitle) {
        const metaParts = [
            studentProfile.level || studentProfile.semester,
            studentProfile.department || studentProfile.institute
        ].filter(Boolean);

        sidebarStudentSubtitle.textContent =
            metaParts.length > 0
                ? metaParts.join(" • ")
                : "View Student Profile";
    }

    if (profileAvatar) {
        profileAvatar.textContent = initial;
    }

    if (modalAvatar) {
        modalAvatar.textContent = initial;
    }
}


if (studentTrackSelect) {
    studentTrackSelect.addEventListener("change", function () {
        applyProfileTrackUI(studentTrackSelect.value, "");
    });
}


if (openProfileBtn && profileModal) {
    openProfileBtn.addEventListener("click", function () {
        const savedTrack = studentProfile.track || "general";
        const savedLevel = studentProfile.level || studentProfile.semester || "";

        studentNameInput.value = studentProfile.name || "";
        if (studentTrackSelect) {
            studentTrackSelect.value = savedTrack;
        }
        applyProfileTrackUI(savedTrack, savedLevel);

        studentDepartmentInput.value = studentProfile.department || "";
        studentInstituteInput.value = studentProfile.institute || "";

        profileModal.hidden = false;
        profileModal.classList.add("active");
    });
}


if (profileForm) {
    profileForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = studentNameInput.value.trim();
        if (!name) {
            alert("Please enter your name.");
            studentNameInput.focus();
            return;
        }

        const track = studentTrackSelect ? studentTrackSelect.value : "general";

        studentProfile = {
            name: name,
            track: track,
            department: studentDepartmentInput.value.trim(),
            institute: studentInstituteInput.value.trim(),
            level: studentLevelSelect ? studentLevelSelect.value : ""
        };

        localStorage.setItem(
            PROFILE_KEY,
            JSON.stringify(studentProfile)
        );

        updateSidebarProfile();
        closeModal(profileModal);
        alert("Student profile updated successfully!");
    });
}


// ===================================
// 18. APPLICATION SETTINGS
// ===================================

if (openSettingsBtn && settingsModal) {
    openSettingsBtn.addEventListener("click", function () {
        currencySetting.value = appSettings.currency;
        appearanceSetting.value = appSettings.appearance;

        settingsModal.hidden = false;
        settingsModal.classList.add("active");
    });
}


if (saveSettingsBtn) {
    saveSettingsBtn.addEventListener("click", function () {
        const selectedCurrency = currencySetting.value;
        const selectedAppearance = appearanceSetting.value;

        appSettings.currency =
            selectedCurrency === "USD" ? "USD" : "BDT";

        appSettings.appearance =
            selectedAppearance === "dark" ? "dark" : "light";

        localStorage.setItem(
            SETTINGS_KEY,
            JSON.stringify(appSettings)
        );

        setTheme(appSettings.appearance === "dark");
        saveAndRender();
        closeModal(settingsModal);
        alert("Settings saved successfully!");
    });
}


// ===================================
// 19. MODAL CLOSE & SIDEBAR NAV
// ===================================

function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("active");
    modal.hidden = true;
}


document.querySelectorAll("[data-close-modal]").forEach(function (button) {
    button.addEventListener("click", function () {
        const modalId = button.dataset.closeModal;
        const modal = document.getElementById(modalId);
        closeModal(modal);
    });
});


[profileModal, settingsModal].forEach(function (modal) {
    if (!modal) return;

    modal.addEventListener("click", function (event) {
        if (event.target === modal) {
            closeModal(modal);
        }
    });
});


document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closeModal(profileModal);
        closeModal(settingsModal);
    }
});


navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
        navLinks.forEach(item => item.classList.remove("active"));
        link.classList.add("active");
    });
});


// ===================================
// 20. CHART.JS SETUP
// ===================================

let expenseCategoryChart = null;
let incomeExpenseChart = null;
let monthlyTrendChart = null;


function formatChartMoney(value) {
    return formatMoney(value);
}


function getChartColors() {
    const isDark =
        document.body.classList.contains("dark-mode");

    return {
        text: isDark ? "#f1f3f5" : "#2c3e50",
        grid: isDark
            ? "rgba(255,255,255,0.10)"
            : "rgba(44,62,80,0.10)",
        border: isDark ? "#242735" : "#ffffff"
    };
}


const doughnutCenterText = {
    id: "doughnutCenterText",

    afterDraw(chart) {
        if (chart.config.type !== "doughnut") return;

        const { ctx, chartArea } = chart;
        if (!chartArea) return;

        const values = chart.data.datasets[0].data;
        const total = values.reduce(
            (sum, value) => sum + Number(value || 0),
            0
        );

        const centerX = (chartArea.left + chartArea.right) / 2;
        const centerY = (chartArea.top + chartArea.bottom) / 2;
        const colors = getChartColors();

        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = colors.text;

        ctx.font = "600 12px Arial";
        ctx.fillText("TOTAL EXPENSE", centerX, centerY - 13);

        ctx.font = "bold 20px Arial";
        ctx.fillText(formatChartMoney(total), centerX, centerY + 14);
        ctx.restore();
    }
};


// ===================================
// 21. INITIALIZE CHARTS
// ===================================

function initializeCharts() {
    if (typeof Chart === "undefined") {
        console.error("Chart.js library not loaded!");
        return;
    }

    const expenseCanvas = document.getElementById("expenseCategoryChart");
    const incomeCanvas = document.getElementById("incomeExpenseChart");
    const monthlyCanvas = document.getElementById("monthlyTrendChart");

    if (!expenseCanvas || !incomeCanvas || !monthlyCanvas) {
        console.error("Chart canvas elements not found!");
        return;
    }

    const colors = getChartColors();

    const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
            duration: 900,
            easing: "easeOutQuart"
        },
        plugins: {
            legend: {
                position: "bottom",
                labels: {
                    color: colors.text,
                    usePointStyle: true,
                    pointStyle: "circle",
                    padding: 18,
                    boxWidth: 9,
                    font: {
                        size: 12,
                        weight: "500"
                    }
                }
            },
            tooltip: {
                backgroundColor: "#202938",
                titleColor: "#ffffff",
                bodyColor: "#ffffff",
                padding: 12,
                cornerRadius: 8,
                displayColors: true
            }
        }
    };

    expenseCategoryChart = new Chart(expenseCanvas, {
        type: "doughnut",
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: [
                    "#5c6bc0",
                    "#2ecc71",
                    "#f39c12",
                    "#e74c3c",
                    "#3498db",
                    "#9b59b6"
                ],
                borderWidth: 3,
                borderColor: colors.border,
                hoverOffset: 12,
                spacing: 3
            }]
        },
        options: {
            ...commonOptions,
            cutout: "72%",
            radius: "92%",
            plugins: {
                ...commonOptions.plugins,
                tooltip: {
                    ...commonOptions.plugins.tooltip,
                    callbacks: {
                        label(context) {
                            const values = context.dataset.data;
                            const total = values.reduce(
                                (sum, value) => sum + Number(value || 0),
                                0
                            );
                            const amount = Number(context.raw || 0);
                            const percentage = total > 0
                                ? ((amount / total) * 100).toFixed(1)
                                : "0.0";

                            return `${context.label}: ${formatChartMoney(amount)} (${percentage}%)`;
                        }
                    }
                }
            }
        },
        plugins: [doughnutCenterText]
    });

    incomeExpenseChart = new Chart(incomeCanvas, {
        type: "bar",
        data: {
            labels: ["Financial Overview"],
            datasets: [
                {
                    label: "Income",
                    data: [0],
                    backgroundColor: "#2ecc71",
                    hoverBackgroundColor: "#25ad60",
                    borderRadius: 10,
                    borderSkipped: false,
                    maxBarThickness: 90
                },
                {
                    label: "Expense",
                    data: [0],
                    backgroundColor: "#e74c3c",
                    hoverBackgroundColor: "#d83b30",
                    borderRadius: 10,
                    borderSkipped: false,
                    maxBarThickness: 90
                }
            ]
        },
        options: {
            ...commonOptions,
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { color: colors.text },
                    border: { display: false }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: colors.text,
                        callback(value) {
                            return formatChartMoney(value);
                        }
                    },
                    grid: { color: colors.grid },
                    border: { display: false }
                }
            }
        }
    });

    monthlyTrendChart = new Chart(monthlyCanvas, {
        type: "line",
        data: {
            labels: [],
            datasets: [
                {
                    label: "Income",
                    data: [],
                    borderColor: "#2ecc71",
                    backgroundColor: "rgba(46,204,113,0.13)",
                    fill: true,
                    tension: 0.4,
                    borderWidth: 3,
                    pointRadius: 4,
                    pointHoverRadius: 7,
                    pointBackgroundColor: "#2ecc71",
                    pointBorderColor: "#ffffff",
                    pointBorderWidth: 2
                },
                {
                    label: "Expense",
                    data: [],
                    borderColor: "#e74c3c",
                    backgroundColor: "rgba(231,76,60,0.10)",
                    fill: true,
                    tension: 0.4,
                    borderWidth: 3,
                    pointRadius: 4,
                    pointHoverRadius: 7,
                    pointBackgroundColor: "#e74c3c",
                    pointBorderColor: "#ffffff",
                    pointBorderWidth: 2
                }
            ]
        },
        options: {
            ...commonOptions,
            interaction: {
                intersect: false,
                mode: "index"
            },
            scales: {
                x: {
                    ticks: { color: colors.text },
                    grid: { color: colors.grid },
                    border: { display: false }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: colors.text,
                        callback(value) {
                            return formatChartMoney(value);
                        }
                    },
                    grid: { color: colors.grid },
                    border: { display: false }
                }
            }
        }
    });
}


// ===================================
// 22. UPDATE ALL CHARTS
// ===================================

function updateCharts() {
    if (
        !expenseCategoryChart ||
        !incomeExpenseChart ||
        !monthlyTrendChart
    ) {
        return;
    }

    const categoryTotals = {};

    transactions.forEach(function (item) {
        if (item.amount < 0) {
            const category = item.category;
            categoryTotals[category] =
                (categoryTotals[category] || 0) +
                Math.abs(item.amount);
        }
    });

    const categoryLabels = Object.keys(categoryTotals);
    const categoryValues = Object.values(categoryTotals);

    expenseCategoryChart.data.labels =
        categoryLabels.length > 0
            ? categoryLabels
            : ["No Expenses"];

    expenseCategoryChart.data.datasets[0].data =
        categoryLabels.length > 0
            ? categoryValues
            : [0];

    expenseCategoryChart.update();

    const totalIncome = transactions
        .filter(item => item.amount > 0)
        .reduce((sum, item) => sum + item.amount, 0);

    const totalExpense = transactions
        .filter(item => item.amount < 0)
        .reduce((sum, item) => sum + Math.abs(item.amount), 0);

    incomeExpenseChart.data.datasets[0].data = [totalIncome];
    incomeExpenseChart.data.datasets[1].data = [totalExpense];
    incomeExpenseChart.update();

    const monthlyData = [];

    for (let i = 5; i >= 0; i--) {
        const date = new Date(
            now.getFullYear(),
            now.getMonth() - i,
            1
        );

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const monthKey = `${year}-${month}`;

        const monthLabel = date.toLocaleString("en-US", {
            month: "short",
            year: "2-digit"
        });

        const totals = calculateMonthTotals(monthKey);

        monthlyData.push({
            label: monthLabel,
            income: totals.income,
            expense: totals.expense
        });
    }

    monthlyTrendChart.data.labels =
        monthlyData.map(item => item.label);

    monthlyTrendChart.data.datasets[0].data =
        monthlyData.map(item => item.income);

    monthlyTrendChart.data.datasets[1].data =
        monthlyData.map(item => item.expense);

    monthlyTrendChart.update();
}


// ===================================
// 23. CHART DARK MODE
// ===================================

function updateChartTheme() {
    if (
        !expenseCategoryChart ||
        !incomeExpenseChart ||
        !monthlyTrendChart
    ) {
        return;
    }

    const colors = getChartColors();

    const charts = [
        expenseCategoryChart,
        incomeExpenseChart,
        monthlyTrendChart
    ];

    charts.forEach(function (chart) {
        if (chart.options.plugins.legend) {
            chart.options.plugins.legend.labels.color = colors.text;
        }

        if (chart.options.scales) {
            Object.values(chart.options.scales).forEach(
                function (scale) {
                    if (scale.ticks) {
                        scale.ticks.color = colors.text;
                    }
                    if (scale.grid) {
                        scale.grid.color = colors.grid;
                    }
                }
            );
        }

        chart.update("none");
    });

    expenseCategoryChart.data.datasets[0].borderColor = colors.border;
    expenseCategoryChart.update("none");
}


// ===================================
// 24. SAVE AND RENDER
// ===================================

function saveAndRender() {
    localStorage.setItem(
        TRANSACTIONS_KEY,
        JSON.stringify(transactions)
    );

    updateMealUI();
    renderList();
    updateSummary();
    updateMonthlyReport();
    updateBudgetUI();
    updateCharts();
}


// ===================================
// 25. INITIAL SETUP
// ===================================

initializeCharts();
setTheme(appSettings.appearance === "dark");
updateSidebarProfile();

if (currencySetting) {
    currencySetting.value = appSettings.currency;
}

if (appearanceSetting) {
    appearanceSetting.value = appSettings.appearance;
}

saveAndRender();