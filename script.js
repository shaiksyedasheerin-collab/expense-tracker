const KEY = "expenses";
let expenses = JSON.parse(localStorage.getItem(KEY)) || [];

const $ = (id) => document.getElementById(id);
const form = $("form"), list = $("list"), empty = $("empty"), filter = $("filter");
const categories = [...$("category").options].map((o) => o.value);

categories.forEach((c) => filter.add(new Option(c, c)));
$("date").valueAsDate = new Date();

const money = (n) => n.toFixed(2);
const save = () => localStorage.setItem(KEY, JSON.stringify(expenses));

form.addEventListener("submit", (e) => {
  e.preventDefault();
  expenses.unshift({
    id: Date.now(),
    title: $("title").value.trim(),
    amount: parseFloat($("amount").value),
    category: $("category").value,
    date: $("date").value,
  });
  save();
  form.reset();
  $("date").valueAsDate = new Date();
  render();
});

list.addEventListener("click", (e) => {
  if (!e.target.classList.contains("del")) return;
  expenses = expenses.filter((x) => x.id !== Number(e.target.dataset.id));
  save();
  render();
});

$("clear").addEventListener("click", () => {
  if (expenses.length && confirm("Delete all expenses?")) {
    expenses = [];
    save();
    render();
  }
});

filter.addEventListener("change", render);

function render() {
  const shown = filter.value === "All" ? expenses : expenses.filter((x) => x.category === filter.value);

  list.innerHTML = "";
  shown.forEach((x) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div><div class="title"></div><div class="meta">${x.category} · ${x.date}</div></div>
      <div class="right"><span>${money(x.amount)}</span>
      <button class="del" data-id="${x.id}" aria-label="Delete expense">×</button></div>`;
    li.querySelector(".title").textContent = x.title; // avoids HTML injection
    list.appendChild(li);
  });
  empty.style.display = shown.length ? "none" : "block";

  const total = expenses.reduce((s, x) => s + x.amount, 0);
  const ym = new Date().toISOString().slice(0, 7);
  const month = expenses.filter((x) => x.date.startsWith(ym)).reduce((s, x) => s + x.amount, 0);
  const byCat = {};
  expenses.forEach((x) => (byCat[x.category] = (byCat[x.category] || 0) + x.amount));
  const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];

  $("total").textContent = money(total);
  $("month").textContent = money(month);
  $("top").textContent = top ? top[0] : "None";
}

render();
