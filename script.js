// =========================
// State
// =========================

const STORAGE_KEY = "transactions";

let transactions = loadTransactions();


// =========================
// DOM Elements
// =========================

const form = document.getElementById("transactionForm");
const descInput = document.getElementById("desc");
const amountInput = document.getElementById("amount");

const list = document.getElementById("list");
const emptyMessage = document.getElementById("emptyMessage");

const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");
const balanceElement = document.getElementById("balance");


// =========================
// Event Listeners
// =========================

form.addEventListener("submit", addTransaction);

list.addEventListener("click", handleTransactionClick);


// =========================
// Add Transaction
// =========================

function addTransaction(event) {
    event.preventDefault();

    const description = descInput.value.trim();
    const amount = Number(amountInput.value);

    // Validate description
    if (!description) {
        alert("Please enter a description.");
        descInput.focus();
        return;
    }

    // Validate amount
    if (!Number.isFinite(amount) || amount === 0) {
        alert("Please enter a valid amount other than 0.");
        amountInput.focus();
        return;
    }

    const transaction = {
        id: crypto.randomUUID(),
        description,
        amount
    };

    transactions.push(transaction);

    saveTransactions();
    render();

    // Clear form
    form.reset();

    descInput.focus();
}


// =========================
// Delete Transaction
// =========================

function deleteTransaction(id) {
    transactions = transactions.filter(
        transaction => transaction.id !== id
    );

    saveTransactions();
    render();
}


// =========================
// Handle List Clicks
// =========================

function handleTransactionClick(event) {
    const deleteButton = event.target.closest(".delete-btn");

    if (!deleteButton) {
        return;
    }

    const id = deleteButton.dataset.id;

    deleteTransaction(id);
}


// =========================
// Render
// =========================

function render() {
    renderTransactions();
    updateSummary();
}


// =========================
// Render Transactions
// =========================

function renderTransactions() {
    list.innerHTML = "";

    if (transactions.length === 0) {
        emptyMessage.hidden = false;
        return;
    }

    emptyMessage.hidden = true;

    const fragment = document.createDocumentFragment();

    transactions.forEach(transaction => {

        const li = document.createElement("li");

        const isIncome = transaction.amount > 0;

        li.classList.add(
            isIncome
                ? "income-transaction"
                : "expense-transaction"
        );


        // Transaction information
        const info = document.createElement("div");

        info.className = "transaction-info";


        // Description
        const description = document.createElement("span");

        description.className = "transaction-description";
        description.textContent = transaction.description;


        // Amount
        const amount = document.createElement("span");

        amount.className = "transaction-amount";
        amount.textContent = formatCurrency(transaction.amount);


        info.appendChild(description);
        info.appendChild(amount);


        // Delete button
        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "delete-btn";
        deleteButton.dataset.id = transaction.id;
        deleteButton.textContent = "Delete";


        li.appendChild(info);
        li.appendChild(deleteButton);

        fragment.appendChild(li);
    });

    list.appendChild(fragment);
}


// =========================
// Update Summary
// =========================

function updateSummary() {

    const income = transactions
        .filter(transaction => transaction.amount > 0)
        .reduce(
            (total, transaction) => total + transaction.amount,
            0
        );


    const expense = transactions
        .filter(transaction => transaction.amount < 0)
        .reduce(
            (total, transaction) => total + Math.abs(transaction.amount),
            0
        );


    const balance = transactions.reduce(
        (total, transaction) => total + transaction.amount,
        0
    );


    incomeElement.textContent = formatCurrency(income);

    expenseElement.textContent = formatCurrency(expense);

    balanceElement.textContent = formatCurrency(balance);


    // Change balance color depending on value
    balanceElement.style.color =
        balance >= 0
            ? "green"
            : "red";
}


// =========================
// Local Storage
// =========================

function loadTransactions() {

    try {

        const storedTransactions =
            localStorage.getItem(STORAGE_KEY);

        if (!storedTransactions) {
            return [];
        }

        const parsedTransactions =
            JSON.parse(storedTransactions);

        if (!Array.isArray(parsedTransactions)) {
            return [];
        }

        // Only keep valid transaction objects
        return parsedTransactions.filter(transaction =>
            transaction &&
            typeof transaction.id === "string" &&
            typeof transaction.description === "string" &&
            typeof transaction.amount === "number" &&
            Number.isFinite(transaction.amount)
        );

    } catch (error) {

        console.error(
            "Could not load transactions:",
            error
        );

        return [];
    }
}


function saveTransactions() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(transactions)
        );

    } catch (error) {

        console.error(
            "Could not save transactions:",
            error
        );

        alert(
            "Your transaction could not be saved. Please check your browser storage."
        );
    }
}


// =========================
// Currency Formatting
// =========================

function formatCurrency(amount) {

    return new Intl.NumberFormat(
        "en-US",
        {
            style: "currency",
            currency: "USD"
        }
    ).format(amount);
}


// =========================
// Initial Render
// =========================

render();
