let entries = [];
const totalIncomeEl = document.getElementById('totalIncome');
const totalExpensesEl = document.getElementById('totalExpenses');
const netBalanceEl = document.getElementById('netBalance');
const entryForm = document.getElementById('entryForm');
const entriesBody = document.getElementById('entriesBody');
const filterCategory = document.getElementById('filterCategory');
const resetFilter = document.getElementById('resetFilter');
const resetBudget = document.getElementById('resetBudget');

function updateSummary() {
    let totalIncome = 0;
    let totalExpenses = 0;
    entries.forEach(entry => {
        if (entry.type === 'income') totalIncome += entry.amount;
        else totalExpenses += entry.amount;
    });
    totalIncomeEl.textContent = totalIncome.toFixed(2);
    totalExpensesEl.textContent = totalExpenses.toFixed(2);
    netBalanceEl.textContent = (totalIncome - totalExpenses).toFixed(2);
}

function renderEntries(filter = '') {
    entriesBody.innerHTML = '';
    const filteredEntries = filter ? entries.filter(e => e.category === filter) : entries;
    filteredEntries.forEach(entry => {
        const row = document.createElement('tr');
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

entryForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const type = document.getElementById('type').value;
    const description = document.getElementById('description').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value;
    const date = new Date().toLocaleDateString();
    
    entries.push({ type, description, amount, category, date });
    updateSummary();
    renderEntries();
    updateCategories();
    entryForm.reset();
});

filterCategory.addEventListener('change', () => {
    renderEntries(filterCategory.value);
});

resetFilter.addEventListener('click', () => {
    filterCategory.value = '';
    renderEntries();
});

resetBudget.addEventListener('click', () => {
    if (confirm('Are you sure you want to reset the budget?')) {
        entries = [];
        updateSummary();
        renderEntries();
        updateCategories();
    }
});

// Initial render
updateSummary();
renderEntries();
updateCategories();