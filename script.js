const balance = document.getElementById("balance");
const money_plus = document.getElementById("money-plus");
const money_minus = document.getElementById("money-minus");
const list = document.getElementById("list");
const form = document.getElementById("form");
const text = document.getElementById("text");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const error = document.getElementById("error");
const filterInput = document.getElementById("filterInput");
const downloadBtn = document.getElementById("download");
const darkToggle = document.getElementById("darkToggle");

let transactions = [];

// Add transaction
function addTransaction(e) {
  e.preventDefault();

  if (text.value.trim() === "" || amount.value.trim() === "") {
    error.textContent = "⚠️ Please enter text and amount";
    setTimeout(() => (error.textContent = ""), 2000);
  } else {
    const transaction = {
      id: Math.floor(Math.random() * 100000000),
      text: text.value,
      amount: type.value === "income" ? +amount.value : -Math.abs(amount.value)
    };
    transactions.push(transaction);
    addTransactionDOM(transaction);
    updateValues();
    text.value = "";
    amount.value = "";
  }
}

// Add transaction to DOM
function addTransactionDOM(transaction) {
  const item = document.createElement("li");
  item.classList.add(transaction.amount < 0 ? "minus" : "plus");

  item.innerHTML = `
    ${transaction.text} <span>${transaction.amount < 0 ? "-" : "+"}${Math.abs(transaction.amount)}</span>
    <button class="delete-btn" onclick="removeTransaction(${transaction.id})"><i>🗑</i></button>
  `;

  list.appendChild(item);
}

// Update balance, income, expense
function updateValues() {
  const amounts = transactions.map(t => t.amount);
  const total = amounts.reduce((acc, item) => acc + item, 0).toFixed(2);
  const income = amounts.filter(i => i > 0).reduce((a, b) => a + b, 0).toFixed(2);
  const expense = (amounts.filter(i => i < 0).reduce((a, b) => a + b, 0) * -1).toFixed(2);

  balance.innerText = `${total}`;
  money_plus.innerText = `+${income}`;
  money_minus.innerText = `-${expense}`;
}

// Remove transaction
function removeTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  init();
}

// Filter history
filterInput.addEventListener("keyup", () => {
  const filterValue = filterInput.value.toLowerCase();
  const items = list.getElementsByTagName("li");
  Array.from(items).forEach(item => {
    const text = item.textContent.toLowerCase();
    item.style.display = text.includes(filterValue) ? "flex" : "none";
  });
});

// Init app
function init() {
  list.innerHTML = "";
  transactions.forEach(addTransactionDOM);
  updateValues();
}
init();

form.addEventListener("submit", addTransaction);

// Dark mode toggle
darkToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  darkToggle.textContent = document.body.classList.contains("dark-mode") ? "☀️" : "🌙";
});

// Download PDF
downloadBtn.addEventListener("click", () => {
  if (transactions.length === 0) {
    error.textContent = "⚠️ No transactions found. Please add some before downloading report!";
    setTimeout(() => (error.textContent = ""), 2500);
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  const now = new Date();
  const options = { month: "long" };
  const monthName = new Intl.DateTimeFormat("en-US", options).format(now);
  const fileDate = `${monthName}-${now.getDate()}-${now.getFullYear()}`;
  const displayDate = now.toLocaleDateString();

  // Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(40, 116, 166);
  doc.text("Expense Tracker Report", 105, 20, null, null, "center");

  // Subheading
  doc.setFontSize(12);
  doc.setTextColor(100);
  doc.text(`Generated on: ${displayDate}`, 105, 30, null, null, "center");

  // Table headers
  let y = 50;
  doc.setFillColor(240, 240, 240);
  doc.rect(15, y - 6, 180, 10, "F");
  doc.setFontSize(14);
  doc.setTextColor(0);
  doc.setFont("helvetica", "bold");
  doc.text("Transaction", 25, y);
  doc.text("Amount", 160, y);
  y += 10;

  // Rows with page break
  doc.setFont("helvetica", "normal");
  transactions.forEach((t, index) => {
    if (y > 260) {
      doc.addPage();
      y = 20;
    }
    if (index % 2 === 0) {
      doc.setFillColor(250, 250, 250);
      doc.rect(15, y - 6, 180, 10, "F");
    }
    const sign = t.amount < 0 ? "-" : "+";
    const color = t.amount < 0 ? [220, 53, 69] : [40, 167, 69];
    doc.setTextColor(0);
    doc.text(t.text, 25, y);
    doc.setTextColor(...color);
    doc.text(`${sign}${Math.abs(t.amount)}`, 180, y, null, null, "right");
    y += 10;
  });

  
  if (y > 230) {
    doc.addPage();
    y = 30;
  }

  y += 15;
  doc.setFillColor(230, 247, 255); 
  doc.roundedRect(15, y - 10, 180, 40, 3, 3, "F");

  const amounts = transactions.map(t => t.amount);
  const total = amounts.reduce((acc, item) => acc + item, 0).toFixed(2);
  const income = amounts.filter(i => i > 0).reduce((a, b) => a + b, 0).toFixed(2);
  const expense = (amounts.filter(i => i < 0).reduce((a, b) => a + b, 0) * -1).toFixed(2);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(0);
  doc.text("Summary", 105, y, null, null, "center");

  y += 8;
  doc.setFont("helvetica", "normal");
  doc.setTextColor(40, 167, 69);
  doc.text(`Total Income: +${income}`, 25, y);
  doc.setTextColor(220, 53, 69);
  doc.text(`Total Expense: -${expense}`, 105, y);
  doc.setTextColor(40, 116, 166);
  doc.text(`Balance: ${total}`, 105, y + 10, null, null, "center"); 

  // Save PDF
  doc.save(`${fileDate}_Report.pdf`);
});
