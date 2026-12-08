const items = [
    { id: crypto.randomUUID(), name: "Mlijeko", category: "mliječni proizvodi", quantity: 2, bought: true },
    { id: crypto.randomUUID(), name: "Jabuke", category: "voće i povrće", quantity: 6, bought: false },
    { id: crypto.randomUUID(), name: "Kruh", category: "pekarnica", quantity: 1, bought: true },
    { id: crypto.randomUUID(), name: "Deterdžent za suđe", category: "kućanstvo", quantity: 1, bought: false },
    { id: crypto.randomUUID(), name: "Rajčice", category: "voće i povrće", quantity: 4, bought: false },
    { id: crypto.randomUUID(), name: "Jogurt", category: "mliječni proizvodi", quantity: 3, bought: false },
];

console.log(items);

const list = document.querySelector("#list");
const counter = document.querySelector("#counter");
const empty = document.querySelector("#empty");

const state = {
    query: "",
    category: "all",
    sort: "name"
};

function createItem(item) {
    const li = document.createElement("li");
    li.dataset.id = item.id;
    li.className = "flex items-center gap-2 rounded bg-white p-3 shadow";
    li.classList.toggle("opacity-60", item.bought);

    const text = document.createElement("span");
    text.className = "flex-1";
    text.classList.toggle("line-through", item.bought);
    text.textContent = `${item.name} - ${item.category} - ${item.quantity} kom`;

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.dataset.action = "toggle";
    toggle.className = "rounded bg-emerald-100 px-2 py-1 text-sm hover:bg-emerald-200";
    toggle.textContent = item.bought ? "Vrati" : "Kupljeno";

    const remove = document.createElement("button");
    remove.type = "button";
    remove.dataset.action = "delete";
    remove.className = "rounded bg-red-100 px-2 py-1 text-sm hover:bg-red-200";
    remove.textContent = "Obriši";

    li.append(text, toggle, remove);
    return li;
}

function visibleItems() {
    const query = state.query.trim().toLowerCase();

    const filtered = items.filter((item) => {
        const matchesQuery = item.name.toLocaleLowerCase().includes(query);
        const matchesCategory = state.category === "all" || item.category === state.category;
        return matchesQuery && matchesCategory;
    });

    const comparisons = {
        "name": (a, b) => a.name.localeCompare(b.name, "hr"),
        "quantity-asc": (a, b) => a.quantity - b.quantity,
        "quantity-desc": (a, b) => b.quantity - a.quantity
    };

    return filtered.toSorted(comparisons[state.sort]);
}

function render() {
    const visible = visibleItems();
    list.replaceChildren(...visible.map(createItem));
    counter.textContent = `Prikazano ${visible.length} od ${items.length}`;
    empty.hidden = visible.length > 0;
}

list.addEventListener("click", (event) => {
    console.log(`target: ${event.target}; currentTarget : ${event.currentTarget}`);

    const button = event.target.closest("[data-action]");
    console.log("Button", button);
    if (!button) return;

    console.log("Idemo dalje");
    const id = button.closest("li").dataset.id;

    if (button.dataset.action === "toggle") {
        const item = items.find((i) => i.id === id);
        item.bought = !item.bought;
    } else if (button.dataset.action === "delete") {
        console.log("Aktivira se");

        items.splice(items.findIndex((i) => i.id === id), 1);
    }

    render();
});

document.querySelector("#hint-close").addEventListener("click", () => {
    document.querySelector("#hint").remove();
}, { once: true });

const form = document.querySelector("#add-form");
const nameInput = form.elements.name;
const message = document.querySelector("#message");

function errorMessage(field) {
    const v = field.validity;

    if (v.valueMissing) return "Ovo polje je obavezno.";
    if (v.tooShort) return `Upiši barem ${field.minLength} znaka.`;
    if (v.badInput) return "Upiši broj.";
    if (v.rangeUnderflow) return `Najmanje ${field.min} kom.`;
    if (v.rangeOverflow) return `Najviše ${field.max} kom.`;
    if (v.stepMismatch) return "Upiši cijeli broj komada.";
    if (v.customError) return field.validationMessage;

    return "";
}

function checkField(field) {
    const text = errorMessage(field);
    document.querySelector(`#${field.id}-error`).textContent = text;
    field.setAttribute("aria-invalid", text !== "");
    return text === "";
}

function checkUniqueName() {
    const name = nameInput.value.trim().toLowerCase();
    const exists = items.some((item) => item.name.toLowerCase() === name);
    nameInput.setCustomValidity(exists ? "Stavka s tim nazivom je već na popisu." : "");
}

let submitAttempted = false;

form.addEventListener("submit", (event) => {
    event.preventDefault();

    submitAttempted = true;
    nameInput.value = nameInput.value.trim();
    checkUniqueName();
    const fields = [...form.elements].filter((el) => el.willValidate && el.required);
    const results = fields.map(checkField);
    const firstInvalid = fields[results.indexOf(false)];

    if (firstInvalid) {
        firstInvalid.focus();
        return;
    }

    const formData = new FormData(form);
    const data = Object.fromEntries(formData);

    items.push({
        id: crypto.randomUUID(),
        name: data.name,
        category: data.category,
        quantity: Number(data.quantity),
        bought: form.elements.bought.checked
    });

    render();

    message.textContent = `Dodano: ${data.name}`;
    form.reset();
    submitAttempted = false;
    nameInput.focus();
});

form.addEventListener("input", (event) => {
    if (event.target === nameInput) checkUniqueName();
    if (submitAttempted && event.target.required) checkField(event.target);
});

form.addEventListener("change", (event) => {
    if (submitAttempted && event.target.required) checkField(event.target);
});

const search = document.querySelector("#search");
search.addEventListener("input", (event) => {
    state.query = event.target.value;
    render();
});

search.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        search.value = "";
        state.query = "";
        render();
    }
});

const categoryFilter = document.querySelector("#category-filter");
const categories = [...new Set(items.map((item) => item.category))].sort((a, b) => a.localeCompare(b, "hr"));
for (const category of categories) {
    categoryFilter.append(new Option(category, category));
}

categoryFilter.addEventListener("change", (event) => {
    state.category = event.target.value;
    render();
});

document.querySelector("#sort").addEventListener("change", (event) => {
    state.sort = event.target.value;
    render();
});

render();