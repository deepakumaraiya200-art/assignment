/*
  app.js
  Deepak Umaraiya
*/

// --- state ---
var state = {
    transactions: [],
    currentSection: "dashboard",
    currentRole: "admin",
    editingId: null,
    nextId: 100
};

// caching DOM elements so i dont have to keep querying
var dom = {
    sidebar: document.getElementById("sidebar"),
    menuToggle: document.getElementById("menu-toggle"),
    navItems: document.querySelectorAll(".nav-item"),
    pageTitle: document.getElementById("page-title"),
    roleSelect: document.getElementById("role-select"),
    roleBadge: document.getElementById("role-badge"),
    totalBalance: document.getElementById("total-balance"),
    totalIncome: document.getElementById("total-income"),
    totalExpenses: document.getElementById("total-expenses"),
    recentTxnBody: document.getElementById("recent-txn-body"),
    viewAllBtn: document.getElementById("view-all-btn"),
    searchInput: document.getElementById("search-input"),
    filterType: document.getElementById("filter-type"),
    filterCategory: document.getElementById("filter-category"),
    sortBy: document.getElementById("sort-by"),
    addTxnBtn: document.getElementById("add-txn-btn"),
    allTxnBody: document.getElementById("all-txn-body"),
    noResults: document.getElementById("no-results"),
    modalOverlay: document.getElementById("modal-overlay"),
    modalTitle: document.getElementById("modal-title"),
    modalClose: document.getElementById("modal-close"),
    modalCancel: document.getElementById("modal-cancel"),
    txnForm: document.getElementById("txn-form"),
    txnDate: document.getElementById("txn-date"),
    txnDesc: document.getElementById("txn-desc"),
    txnAmount: document.getElementById("txn-amount"),
    txnCategory: document.getElementById("txn-category"),
    txnType: document.getElementById("txn-type"),
    insightTopCatValue: document.getElementById("insight-top-cat-value"),
    insightTopCatDetail: document.getElementById("insight-top-cat-detail"),
    insightMonthlyValue: document.getElementById("insight-monthly-value"),
    insightMonthlyDetail: document.getElementById("insight-monthly-detail"),
    insightAvgValue: document.getElementById("insight-avg-value"),
    insightAvgDetail: document.getElementById("insight-avg-detail"),
    insightSavingsValue: document.getElementById("insight-savings-value"),
    insightSavingsDetail: document.getElementById("insight-savings-detail"),
    toast: document.getElementById("toast"),
    toastMsg: document.getElementById("toast-msg")
};

// chart references (need these to destroy before recreating)
var charts = {
    balance: null,
    category: null,
    monthlyComparison: null
};


// --- init ---

function init() {
    loadTransactions();
    populateCategoryFilter();
    setupEventListeners();
    updateDashboard();
    renderRecentTransactions();
    renderAllTransactions();
    updateInsights();
    initCharts();
}

function loadTransactions() {
    var saved = localStorage.getItem("fintrack_transactions");
    if (saved) {
        state.transactions = JSON.parse(saved);
        // find the highest ID so new transactions dont clash
        var maxId = 0;
        for (var i = 0; i < state.transactions.length; i++) {
            if (state.transactions[i].id > maxId) {
                maxId = state.transactions[i].id;
            }
        }
        state.nextId = maxId + 1;
    } else {
        // first time - use sample data
        state.transactions = INITIAL_TRANSACTIONS.slice();
    }
}

function saveTransactions() {
    localStorage.setItem("fintrack_transactions", JSON.stringify(state.transactions));
}

function populateCategoryFilter() {
    var select = dom.filterCategory;
    for (var i = 0; i < ALL_CATEGORIES.length; i++) {
        var opt = document.createElement("option");
        opt.value = ALL_CATEGORIES[i];
        opt.textContent = ALL_CATEGORIES[i];
        select.appendChild(opt);
    }
}


// --- event listeners ---

function setupEventListeners() {
    // nav links
    dom.navItems.forEach(function(item) {
        item.addEventListener("click", function(e) {
            e.preventDefault();
            var section = this.getAttribute("data-section");
            switchSection(section);
        });
    });

    // hamburger menu for mobile
    dom.menuToggle.addEventListener("click", function() {
        dom.sidebar.classList.toggle("open");
    });

    // close sidebar if you click outside it on mobile
    document.addEventListener("click", function(e) {
        if (window.innerWidth <= 768) {
            if (!dom.sidebar.contains(e.target) && e.target !== dom.menuToggle) {
                dom.sidebar.classList.remove("open");
            }
        }
    });

    // role switching
    dom.roleSelect.addEventListener("change", function() {
        state.currentRole = this.value;
        applyRole();
    });

    dom.viewAllBtn.addEventListener("click", function() {
        switchSection("transactions");
    });

    // search - using a small timeout so it doesnt fire on every keystroke
    var searchTimer = null;
    dom.searchInput.addEventListener("input", function() {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(renderAllTransactions, 300);
    });

    dom.filterType.addEventListener("change", renderAllTransactions);
    dom.filterCategory.addEventListener("change", renderAllTransactions);
    dom.sortBy.addEventListener("change", renderAllTransactions);

    dom.addTxnBtn.addEventListener("click", function() {
        openModal();
    });

    // modal stuff
    dom.modalClose.addEventListener("click", closeModal);
    dom.modalCancel.addEventListener("click", closeModal);
    dom.modalOverlay.addEventListener("click", function(e) {
        if (e.target === dom.modalOverlay) closeModal();
    });

    dom.txnForm.addEventListener("submit", function(e) {
        e.preventDefault();
        handleFormSubmit();
    });

    // esc to close modal
    document.addEventListener("keydown", function(e) {
        if (e.key === "Escape") closeModal();
    });
}


// --- navigation ---

function switchSection(sectionName) {
    state.currentSection = sectionName;

    // highlight active nav
    dom.navItems.forEach(function(item) {
        item.classList.remove("active");
        if (item.getAttribute("data-section") === sectionName) {
            item.classList.add("active");
        }
    });

    // show the right section, hide rest
    var sections = document.querySelectorAll(".content-section");
    sections.forEach(function(sec) {
        sec.classList.remove("active");
    });
    document.getElementById("section-" + sectionName).classList.add("active");

    // update title in header
    var titles = {
        dashboard: "Dashboard",
        transactions: "Transactions",
        insights: "Insights"
    };
    dom.pageTitle.textContent = titles[sectionName] || "Dashboard";

    dom.sidebar.classList.remove("open");

    // charts somtimes break if rendered while hidden, so re-render on switch
    if (sectionName === "dashboard") {
        setTimeout(function() {
            renderBalanceChart();
            renderCategoryChart();
        }, 50);
    }
    if (sectionName === "insights") {
        updateInsights();
        setTimeout(function() {
            renderMonthlyComparisonChart();
        }, 50);
    }
}


// --- role management ---

function applyRole() {
    dom.roleBadge.textContent = state.currentRole === "admin" ? "Admin" : "Viewer";

    if (state.currentRole === "viewer") {
        document.body.classList.add("viewer-mode");
    } else {
        document.body.classList.remove("viewer-mode");
    }

    renderAllTransactions();
    showToast("Switched to " + state.currentRole + " mode");
}


// --- dashboard ---

function updateDashboard() {
    var totalIncome = 0;
    var totalExpenses = 0;

    for (var i = 0; i < state.transactions.length; i++) {
        var txn = state.transactions[i];
        if (txn.type === "income") {
            totalIncome += txn.amount;
        } else {
            totalExpenses += txn.amount;
        }
    }

    dom.totalBalance.textContent = formatMoney(totalIncome - totalExpenses);
    dom.totalIncome.textContent = formatMoney(totalIncome);
    dom.totalExpenses.textContent = formatMoney(totalExpenses);
}


// --- rendering transactions ---

function renderRecentTransactions() {
    // just the latest 5
    var sorted = state.transactions.slice().sort(function(a, b) {
        return new Date(b.date) - new Date(a.date);
    });
    var recent = sorted.slice(0, 5);

    dom.recentTxnBody.innerHTML = "";

    if (recent.length === 0) {
        dom.recentTxnBody.innerHTML = '<tr><td colspan="5" class="empty-state">No transactions yet.</td></tr>';
        return;
    }

    for (var i = 0; i < recent.length; i++) {
        var row = createTxnRow(recent[i], false);
        dom.recentTxnBody.appendChild(row);
    }
}

function renderAllTransactions() {
    var filtered = getFilteredTransactions();

    dom.allTxnBody.innerHTML = "";

    if (filtered.length === 0) {
        dom.noResults.classList.remove("hidden");
        return;
    }

    dom.noResults.classList.add("hidden");

    for (var i = 0; i < filtered.length; i++) {
        var row = createTxnRow(filtered[i], true);
        dom.allTxnBody.appendChild(row);
    }
}

function createTxnRow(txn, showActions) {
    var tr = document.createElement("tr");

    var isIncome = txn.type === "income";
    var amtClass = isIncome ? "amount-positive" : "amount-negative";
    var prefix = isIncome ? "+" : "-";
    var typeClass = isIncome ? "type-income" : "type-expense";

    var actionsHtml = "";
    if (showActions && state.currentRole === "admin") {
        actionsHtml = '<td class="admin-only">' +
            '<button class="action-btn edit-btn" title="Edit" data-id="' + txn.id + '">✏️</button> ' +
            '<button class="action-btn delete delete-btn" title="Delete" data-id="' + txn.id + '">🗑️</button>' +
            '</td>';
    } else if (showActions) {
        actionsHtml = '<td class="admin-only"></td>';
    }

    tr.innerHTML =
        '<td>' + formatDate(txn.date) + '</td>' +
        '<td style="color: var(--text-primary)">' + txn.description + '</td>' +
        '<td>' + txn.category + '</td>' +
        '<td class="' + amtClass + '">' + prefix + formatMoney(txn.amount) + '</td>' +
        '<td><span class="type-badge ' + typeClass + '">' + txn.type + '</span></td>' +
        actionsHtml;

    // wire up edit & delete buttons
    if (showActions && state.currentRole === "admin") {
        var editBtn = tr.querySelector(".edit-btn");
        var deleteBtn = tr.querySelector(".delete-btn");

        if (editBtn) {
            editBtn.addEventListener("click", function() {
                var id = parseInt(this.getAttribute("data-id"));
                openModal(id);
            });
        }
        if (deleteBtn) {
            deleteBtn.addEventListener("click", function() {
                var id = parseInt(this.getAttribute("data-id"));
                deleteTxn(id);
            });
        }
    }

    return tr;
}

function getFilteredTransactions() {
    var searchTerm = dom.searchInput.value.toLowerCase().trim();
    var typeFilter = dom.filterType.value;
    var catFilter = dom.filterCategory.value;
    var sortOption = dom.sortBy.value;

    var result = state.transactions.filter(function(txn) {
        if (typeFilter !== "all" && txn.type !== typeFilter) return false;
        if (catFilter !== "all" && txn.category !== catFilter) return false;

        // search across description, category & amount
        if (searchTerm) {
            var inDesc = txn.description.toLowerCase().indexOf(searchTerm) !== -1;
            var inCat = txn.category.toLowerCase().indexOf(searchTerm) !== -1;
            var inAmt = txn.amount.toString().indexOf(searchTerm) !== -1;
            if (!inDesc && !inCat && !inAmt) return false;
        }

        return true;
    });

    // sorting
    result.sort(function(a, b) {
        switch (sortOption) {
            case "date-desc": return new Date(b.date) - new Date(a.date);
            case "date-asc": return new Date(a.date) - new Date(b.date);
            case "amount-desc": return b.amount - a.amount;
            case "amount-asc": return a.amount - b.amount;
            default: return new Date(b.date) - new Date(a.date);
        }
    });

    return result;
}


// --- add/edit modal ---

function openModal(editId) {
    state.editingId = editId || null;

    if (state.editingId) {
        dom.modalTitle.textContent = "Edit Transaction";
        var txn = findTxn(state.editingId);
        if (txn) {
            dom.txnDate.value = txn.date;
            dom.txnDesc.value = txn.description;
            dom.txnAmount.value = txn.amount;
            dom.txnCategory.value = txn.category;
            dom.txnType.value = txn.type;
        }
    } else {
        dom.modalTitle.textContent = "Add Transaction";
        dom.txnForm.reset();
        dom.txnDate.value = new Date().toISOString().split("T")[0];
    }

    dom.modalOverlay.classList.remove("hidden");
}

function closeModal() {
    dom.modalOverlay.classList.add("hidden");
    state.editingId = null;
    dom.txnForm.reset();
}

function handleFormSubmit() {
    var data = {
        date: dom.txnDate.value,
        description: dom.txnDesc.value.trim(),
        amount: parseFloat(dom.txnAmount.value),
        category: dom.txnCategory.value,
        type: dom.txnType.value
    };

    if (!data.description || !data.amount || !data.category) {
        showToast("Please fill all fields");
        return;
    }

    if (state.editingId) {
        // updating existing one
        var idx = findTxnIndex(state.editingId);
        if (idx !== -1) {
            data.id = state.editingId;
            state.transactions[idx] = data;
            showToast("Transaction updated!");
        }
    } else {
        data.id = state.nextId++;
        state.transactions.push(data);
        showToast("Transaction added!");
    }

    saveTransactions();
    closeModal();
    refreshAll();
}

function deleteTxn(id) {
    if (!confirm("Delete this transaction?")) return;

    var idx = findTxnIndex(id);
    if (idx !== -1) {
        state.transactions.splice(idx, 1);
        saveTransactions();
        refreshAll();
        showToast("Transaction deleted");
    }
}

function findTxn(id) {
    for (var i = 0; i < state.transactions.length; i++) {
        if (state.transactions[i].id === id) return state.transactions[i];
    }
    return null;
}

function findTxnIndex(id) {
    for (var i = 0; i < state.transactions.length; i++) {
        if (state.transactions[i].id === id) return i;
    }
    return -1;
}

function refreshAll() {
    updateDashboard();
    renderRecentTransactions();
    renderAllTransactions();
    updateInsights();
    renderBalanceChart();
    renderCategoryChart();
    if (state.currentSection === "insights") {
        renderMonthlyComparisonChart();
    }
}


// --- charts ---

function initCharts() {
    Chart.defaults.color = "#9ea3b5";
    Chart.defaults.borderColor = "rgba(45, 49, 72, 0.5)";
    Chart.defaults.font.family = "'Inter', sans-serif";

    renderBalanceChart();
    renderCategoryChart();
}

function renderBalanceChart() {
    var ctx = document.getElementById("balance-chart").getContext("2d");

    if (charts.balance) charts.balance.destroy();

    var monthlyData = getMonthlyTotals(6);
    var labels = monthlyData.labels;
    var balances = [];

    var running = 0;
    for (var i = 0; i < monthlyData.income.length; i++) {
        running += monthlyData.income[i] - monthlyData.expenses[i];
        balances.push(running);
    }

    charts.balance = new Chart(ctx, {
        type: "line",
        data: {
            labels: labels,
            datasets: [{
                label: "Balance",
                data: balances,
                borderColor: "#6c5ce7",
                backgroundColor: "rgba(108, 92, 231, 0.1)",
                borderWidth: 2.5,
                fill: true,
                tension: 0.35,
                pointRadius: 4,
                pointBackgroundColor: "#6c5ce7",
                pointBorderColor: "#1e2130",
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: "#1e2130",
                    titleColor: "#e8e9ed",
                    bodyColor: "#9ea3b5",
                    borderColor: "#2d3148",
                    borderWidth: 1,
                    padding: 10,
                    callbacks: {
                        label: function(context) {
                            return "Balance: " + formatMoney(context.raw);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    grid: { color: "rgba(45, 49, 72, 0.3)" },
                    ticks: {
                        callback: function(val) {
                            return "₹" + (val / 1000).toFixed(0) + "k";
                        }
                    }
                },
                x: {
                    grid: { display: false }
                }
            }
        }
    });
}

function renderCategoryChart() {
    var ctx = document.getElementById("category-chart").getContext("2d");
    if (charts.category) charts.category.destroy();

    // group expense amounts by category
    var catTotals = {};
    for (var i = 0; i < state.transactions.length; i++) {
        var txn = state.transactions[i];
        if (txn.type === "expense") {
            if (!catTotals[txn.category]) catTotals[txn.category] = 0;
            catTotals[txn.category] += txn.amount;
        }
    }

    var names = Object.keys(catTotals);
    var values = names.map(function(k) { return catTotals[k]; });

    var colors = [
        "#6c5ce7", "#00cec9", "#ff6b6b", "#fdcb6e",
        "#a29bfe", "#55efc4", "#fab1a0", "#74b9ff",
        "#fd79a8", "#81ecec"
    ];

    charts.category = new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: names,
            datasets: [{
                data: values,
                backgroundColor: colors.slice(0, names.length),
                borderColor: "#1e2130",
                borderWidth: 3,
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "62%",
            plugins: {
                legend: {
                    position: "right",
                    labels: {
                        padding: 14,
                        usePointStyle: true,
                        pointStyleWidth: 10,
                        font: { size: 12 }
                    }
                },
                tooltip: {
                    backgroundColor: "#1e2130",
                    titleColor: "#e8e9ed",
                    bodyColor: "#9ea3b5",
                    borderColor: "#2d3148",
                    borderWidth: 1,
                    callbacks: {
                        label: function(context) {
                            var total = context.dataset.data.reduce(function(s, v) { return s + v; }, 0);
                            var pct = ((context.raw / total) * 100).toFixed(1);
                            return context.label + ": " + formatMoney(context.raw) + " (" + pct + "%)";
                        }
                    }
                }
            }
        }
    });
}

function renderMonthlyComparisonChart() {
    var ctx = document.getElementById("monthly-comparison-chart").getContext("2d");
    if (charts.monthlyComparison) charts.monthlyComparison.destroy();

    var monthlyData = getMonthlyTotals(6);

    charts.monthlyComparison = new Chart(ctx, {
        type: "bar",
        data: {
            labels: monthlyData.labels,
            datasets: [
                {
                    label: "Income",
                    data: monthlyData.income,
                    backgroundColor: "rgba(0, 206, 201, 0.7)",
                    borderColor: "#00cec9",
                    borderWidth: 1,
                    borderRadius: 6
                },
                {
                    label: "Expenses",
                    data: monthlyData.expenses,
                    backgroundColor: "rgba(255, 107, 107, 0.7)",
                    borderColor: "#ff6b6b",
                    borderWidth: 1,
                    borderRadius: 6
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        usePointStyle: true,
                        pointStyleWidth: 10,
                        padding: 16
                    }
                },
                tooltip: {
                    backgroundColor: "#1e2130",
                    titleColor: "#e8e9ed",
                    bodyColor: "#9ea3b5",
                    borderColor: "#2d3148",
                    borderWidth: 1,
                    callbacks: {
                        label: function(context) {
                            return context.dataset.label + ": " + formatMoney(context.raw);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: "rgba(45, 49, 72, 0.3)" },
                    ticks: {
                        callback: function(val) {
                            return "₹" + (val / 1000).toFixed(0) + "k";
                        }
                    }
                },
                x: {
                    grid: { display: false }
                }
            }
        }
    });
}

// get income & expense totals for last N months
function getMonthlyTotals(numMonths) {
    var months = [];
    var incomeByMonth = {};
    var expenseByMonth = {};

    var now = new Date();
    for (var m = numMonths - 1; m >= 0; m--) {
        var d = new Date(now.getFullYear(), now.getMonth() - m, 1);
        var key = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
        months.push(key);
        incomeByMonth[key] = 0;
        expenseByMonth[key] = 0;
    }

    for (var i = 0; i < state.transactions.length; i++) {
        var txn = state.transactions[i];
        var txnDate = new Date(txn.date);
        var txnKey = txnDate.getFullYear() + "-" + String(txnDate.getMonth() + 1).padStart(2, "0");

        if (incomeByMonth.hasOwnProperty(txnKey)) {
            if (txn.type === "income") {
                incomeByMonth[txnKey] += txn.amount;
            } else {
                expenseByMonth[txnKey] += txn.amount;
            }
        }
    }

    var monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var labels = months.map(function(key) {
        var parts = key.split("-");
        return monthNames[parseInt(parts[1]) - 1] + " " + parts[0].slice(2);
    });

    return {
        labels: labels,
        income: months.map(function(k) { return incomeByMonth[k]; }),
        expenses: months.map(function(k) { return expenseByMonth[k]; })
    };
}


// --- insights ---

function updateInsights() {
    var catTotals = {};
    var expCount = 0;
    var totalExp = 0;

    for (var i = 0; i < state.transactions.length; i++) {
        var txn = state.transactions[i];
        if (txn.type === "expense") {
            if (!catTotals[txn.category]) catTotals[txn.category] = 0;
            catTotals[txn.category] += txn.amount;
            expCount++;
            totalExp += txn.amount;
        }
    }

    // 1 - top spending category
    var topCat = "-";
    var topAmt = 0;
    for (var cat in catTotals) {
        if (catTotals[cat] > topAmt) {
            topAmt = catTotals[cat];
            topCat = cat;
        }
    }
    dom.insightTopCatValue.textContent = topCat;
    dom.insightTopCatDetail.textContent = topAmt > 0
        ? formatMoney(topAmt) + " spent total"
        : "No expense data";

    // 2 - this month vs last month
    var now = new Date();
    var thisMonthKey = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");
    var lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    var lastMonthKey = lastMonth.getFullYear() + "-" + String(lastMonth.getMonth() + 1).padStart(2, "0");

    var thisMonthExp = 0;
    var lastMonthExp = 0;

    for (var j = 0; j < state.transactions.length; j++) {
        var t = state.transactions[j];
        if (t.type !== "expense") continue;

        var tDate = new Date(t.date);
        var tKey = tDate.getFullYear() + "-" + String(tDate.getMonth() + 1).padStart(2, "0");

        if (tKey === thisMonthKey) thisMonthExp += t.amount;
        if (tKey === lastMonthKey) lastMonthExp += t.amount;
    }

    if (lastMonthExp > 0) {
        var changePct = ((thisMonthExp - lastMonthExp) / lastMonthExp * 100).toFixed(1);
        var arrow = changePct >= 0 ? "↑" : "↓";
        dom.insightMonthlyValue.textContent = arrow + " " + Math.abs(changePct) + "%";
        dom.insightMonthlyValue.style.color = changePct >= 0 ? "var(--red)" : "var(--green)";
    } else {
        dom.insightMonthlyValue.textContent = "N/A";
        dom.insightMonthlyValue.style.color = "var(--accent-light)";
    }
    dom.insightMonthlyDetail.textContent = formatMoney(thisMonthExp) + " this month vs " + formatMoney(lastMonthExp) + " last month";

    // 3 - average expense
    if (expCount > 0) {
        dom.insightAvgValue.textContent = formatMoney(Math.round(totalExp / expCount));
        dom.insightAvgDetail.textContent = "Across " + expCount + " expense transactions";
    } else {
        dom.insightAvgValue.textContent = "₹0";
        dom.insightAvgDetail.textContent = "No expenses recorded";
    }

    // 4 - savings rate
    var totalInc = 0;
    var totalExpAll = 0;
    for (var k = 0; k < state.transactions.length; k++) {
        if (state.transactions[k].type === "income") totalInc += state.transactions[k].amount;
        else totalExpAll += state.transactions[k].amount;
    }

    if (totalInc > 0) {
        var savings = ((totalInc - totalExpAll) / totalInc * 100).toFixed(1);
        dom.insightSavingsValue.textContent = savings + "%";
        dom.insightSavingsValue.style.color = savings >= 20 ? "var(--green)" : "var(--orange)";
        dom.insightSavingsDetail.textContent = formatMoney(totalInc - totalExpAll) + " saved out of " + formatMoney(totalInc);
    } else {
        dom.insightSavingsValue.textContent = "0%";
        dom.insightSavingsDetail.textContent = "No income recorded";
    }
}


// --- helpers ---

// format amount in Indian rupee style (1,00,000)
function formatMoney(amount) {
    return "₹" + Math.abs(Math.round(amount)).toLocaleString("en-IN");
}

function formatDate(dateStr) {
    var d = new Date(dateStr);
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return d.getDate() + " " + months[d.getMonth()] + " " + d.getFullYear();
}

function showToast(msg) {
    dom.toastMsg.textContent = msg;
    dom.toast.classList.remove("hidden");
    setTimeout(function() {
        dom.toast.classList.add("hidden");
    }, 2500);
}


// start the app
document.addEventListener("DOMContentLoaded", init);
