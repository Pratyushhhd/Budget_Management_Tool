let entries = [];

// ===== DOM ELEMENTS =====
const totalIncomeEl = document.getElementById('totalIncome');
const totalExpensesEl = document.getElementById('totalExpenses');
const netBalanceEl = document.getElementById('netBalance');
const entryForm = document.getElementById('entryForm');
const entriesBody = document.getElementById('entriesBody');
const filterCategory = document.getElementById('filterCategory');
const resetFilter = document.getElementById('resetFilter');
const resetBudget = document.getElementById('resetBudget');
const themeToggle = document.getElementById('themeToggle');
const body = document.body;
const recentEntriesEl = document.getElementById('recentEntries');
const viewAllBtn = document.getElementById('viewAll');
const fullEntriesSection = document.getElementById('fullEntriesSection');

let pieChart = null;
let barChart = null;

// ===== SUMMARY =====
function updateSummary() {
    let totalIncome = 0;
    let totalExpenses = 0;

    entries.forEach(entry => {
        if (entry.type === 'income') {
            totalIncome += entry.amount;
        } else {
            totalExpenses += entry.amount;
        }
    });

    totalIncomeEl.textContent = totalIncome.toFixed(2);
    totalExpensesEl.textContent = totalExpenses.toFixed(2);
    netBalanceEl.textContent = (totalIncome - totalExpenses).toFixed(2);

    updateCharts(totalIncome, totalExpenses);
    updateRecentEntries();
}

// ===== RENDER TABLE =====
function renderEntries(filter = '') {
    entriesBody.innerHTML = '';

    const filteredEntries = filter
        ? entries.filter(e => e.category === filter)
        : entries;

    filteredEntries.forEach(entry => {
        const row = document.createElement('tr');
        row.classList.add('fade-in');

        row.innerHTML = `
            <td>${entry.type}</td>
            <td>${entry.description}</td>
            <td>$${entry.amount.toFixed(2)}</td>
            <td>${entry.category}</td>
            <td>${entry.date}</td>
        `;

        entriesBody.appendChild(row);
    });
}

// ===== CATEGORY FILTER =====
function updateCategories() {
    const categories = [...new Set(entries.map(e => e.category))];

    filterCategory.innerHTML = '<option value="">All Categories</option>';

    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        filterCategory.appendChild(option);
    });
}

// ===== CHARTS =====
function updateCharts(income, expenses) {
    // PIE CHART
    const pieCtx = document.getElementById('budgetChart')?.getContext('2d');
    if (!pieCtx) return;

    if (pieChart) pieChart.destroy();

    pieChart = new Chart(pieCtx, {
        type: 'pie',
        data: {
            labels: ['Income', 'Expenses'],
            datasets: [{
                data: [income, expenses],
                backgroundColor: ['#28a745', '#dc3545'],
                hoverBackgroundColor: ['#218838', '#c82333']
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });

    // BAR CHART (Expenses by Category)
    const categoryTotals = {};
    entries
        .filter(e => e.type === 'expense')
        .forEach(e => {
            categoryTotals[e.category] =
                (categoryTotals[e.category] || 0) + e.amount;
        });

    const barCtx = document.getElementById('categoryChart')?.getContext('2d');
    if (!barCtx) return;

    if (barChart) barChart.destroy();

    barChart = new Chart(barCtx, {
        type: 'bar',
        data: {
            labels: Object.keys(categoryTotals),
            datasets: [{
                label: 'Expenses',
                data: Object.values(categoryTotals),
                backgroundColor: '#dc3545',
                borderColor: '#c82333',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: { beginAtZero: true }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}

// ===== RECENT ENTRIES =====
function updateRecentEntries() {
    recentEntriesEl.innerHTML = '';

    const recent = entries.slice(-5).reverse();

    recent.forEach(entry => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${entry.description} (${entry.category})</span>
            <span>$${entry.amount.toFixed(2)}</span>
        `;
        recentEntriesEl.appendChild(li);
    });
}

// ===== FORM SUBMIT =====
entryForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const type = document.getElementById('type').value;
    const description = document.getElementById('description').value.trim();
    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value.trim();
    const date = new Date().toLocaleDateString();

    if (!description || !category || isNaN(amount) || amount <= 0) return;

    entries.push({ type, description, amount, category, date });

    updateSummary();
    renderEntries();
    updateCategories();
    entryForm.reset();
});

// ===== FILTER EVENTS =====
filterCategory.addEventListener('change', () => {
    renderEntries(filterCategory.value);
});

resetFilter.addEventListener('click', () => {
    filterCategory.value = '';
    renderEntries();
});

// ===== RESET BUDGET =====
resetBudget.addEventListener('click', () => {
    if (confirm('Are you sure you want to reset the budget?')) {
        entries = [];
        updateSummary();
        renderEntries();
        updateCategories();
    }
});

// ===== THEME TOGGLE =====
themeToggle.addEventListener('click', () => {
    const isDark = body.dataset.theme === 'dark';
    body.dataset.theme = isDark ? '' : 'dark';

    themeToggle.innerHTML = isDark
        ? '<i class="fas fa-moon"></i>'
        : '<i class="fas fa-sun"></i>';
});

// ===== VIEW ALL =====
viewAllBtn.addEventListener('click', () => {
    fullEntriesSection.style.display =
        fullEntriesSection.style.display === 'block' ? 'none' : 'block';
});

// ===== INITIAL LOAD =====
updateSummary();
renderEntries();
updateCategories();
