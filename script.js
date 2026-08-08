/* =========================================================
   Lucia Pizza Co. — configuration + ordering logic
   =========================================================
   EMAIL SETUP:
   1) Create a free Formspree form.
   2) Put the form endpoint in EMAIL_CONFIG.endpoint below.
      Example: https://formspree.io/f/xxxxxxxx
   3) The business email is configured inside Formspree.
      You do NOT put an email password/API secret here.
   ========================================================= */

const CONFIG = {
  businessName: "Pizza Yard",
  businessPhone: "7121777",
  includedToppings: 2,
  extraToppingPrice: 3.00,

  // REQUIRED: replace this placeholder with your Formspree endpoint.
  // Do not put a private password or API secret in this file.
  emailService: {
    provider: "Formspree",
    endpoint: "YOUR_EMAIL_SERVICE_ENDPOINT"
  },

  sizes: {
    Small: 20.00,
    Medium: 25.00,
    Large: 32.00
  },

  bases: [
    { id: "classic", name: "Classic Tomato", description: "Rich tomato sauce & herbs" },
    { id: "bbq", name: "BBQ Sauce", description: "Smoky, sweet BBQ base" },
    { id: "white", name: "Garlic White", description: "Creamy garlic & herb base" }
  ],

  toppings: {
    cheese: [
      { id: "mozzarella", name: "Extra Mozzarella" },
      { id: "cheddar", name: "Cheddar" },
      { id: "parmesan", name: "Parmesan" }
    ],
    meat: [
      { id: "pepperoni", name: "Pepperoni" },
      { id: "sausage", name: "Italian Sausage" },
      { id: "ham", name: "Ham" },
      { id: "bacon", name: "Bacon" },
      { id: "chicken", name: "Chicken" },
      { id: "beef", name: "Seasoned Beef" }
    ],
    vegetables: [
      { id: "onion", name: "Onion" },
      { id: "pepper", name: "Bell Pepper" },
      { id: "mushroom", name: "Mushrooms" },
      { id: "olive", name: "Black Olives" },
      { id: "tomato", name: "Fresh Tomato" },
      { id: "jalapeno", name: "Jalapeño" }
    ],
    other: [
      { id: "pineapple", name: "Pineapple" },
      { id: "corn", name: "Sweet Corn" },
      { id: "oregano", name: "Extra Oregano" }
    ]
  },

  menu: [
    { name: "Classic Cheese", description: "Tomato sauce, mozzarella & herbs.", price: 20, toppings: ["Mozzarella", "Oregano"], preset: ["mozzarella", "oregano"] },
    { name: "Pepperoni", description: "Classic tomato, mozzarella & pepperoni.", price: 25, toppings: ["Mozzarella", "Pepperoni"], preset: ["mozzarella", "pepperoni"] },
    { name: "Meat Lovers", description: "Pepperoni, sausage, ham & bacon.", price: 32, toppings: ["Pepperoni", "Sausage", "Ham", "Bacon"], preset: ["pepperoni", "sausage", "ham", "bacon"] },
    { name: "Hawaiian", description: "Ham, pineapple, mozzarella & tomato.", price: 25, toppings: ["Ham", "Pineapple"], preset: ["ham", "pineapple"] },
    { name: "Veggie Supreme", description: "Peppers, mushrooms, onion, olives & tomato.", price: 25, toppings: ["Peppers", "Mushrooms", "Onion", "Olives"], preset: ["pepper", "mushroom", "onion", "olive"] },
    { name: "BBQ Chicken", description: "BBQ base, chicken, onion & cheddar.", price: 25, toppings: ["Chicken", "Onion", "Cheddar"], preset: ["chicken", "onion", "cheddar"] }
  ]
};

const state = {
  size: "Medium",
  base: "classic",
  toppings: new Set(),
  quantity: 1
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const money = (value) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

function allToppings() {
  return Object.values(CONFIG.toppings).flat();
}

function toppingById(id) {
  return allToppings().find((t) => t.id === id);
}

function calculate() {
  const basePrice = CONFIG.sizes[state.size] ?? 0;
  const toppingCount = state.toppings.size;
  const extraCount = Math.max(0, toppingCount - CONFIG.includedToppings);
  const extraCost = extraCount * CONFIG.extraToppingPrice;
  const unitTotal = basePrice + extraCost;
  const total = unitTotal * state.quantity;

  return { basePrice, toppingCount, extraCount, extraCost, unitTotal, total };
}

function renderSizes() {
  $("#sizeOptions").innerHTML = Object.entries(CONFIG.sizes).map(([name, price]) => `
    <label class="choice-card">
      <input type="radio" name="pizza_size" value="${name}" ${state.size === name ? "checked" : ""}>
      <strong>${name}</strong>
      <small>${money(price)} base price</small>
    </label>
  `).join("");

  $$("#sizeOptions input").forEach(input => {
    input.addEventListener("change", () => {
      state.size = input.value;
      updateSummary();
    });
  });
}

function renderBases() {
  $("#baseOptions").innerHTML = CONFIG.bases.map(base => `
    <label class="choice-card">
      <input type="radio" name="pizza_base" value="${base.id}" ${state.base === base.id ? "checked" : ""}>
      <strong>${base.name}</strong>
      <small>${base.description}</small>
    </label>
  `).join("");

  $$("#baseOptions input").forEach(input => {
    input.addEventListener("change", () => {
      state.base = input.value;
      updateSummary();
    });
  });
}

function renderToppings() {
  const targetMap = {
    cheese: "#cheeseOptions",
    meat: "#meatOptions",
    vegetables: "#vegetableOptions",
    other: "#otherOptions"
  };

  Object.entries(CONFIG.toppings).forEach(([group, toppings]) => {
    $(targetMap[group]).innerHTML = toppings.map(topping => `
      <label class="topping-option">
        <input type="checkbox" name="toppings" value="${topping.id}" ${state.toppings.has(topping.id) ? "checked" : ""}>
        <strong>${topping.name}</strong>
        <small>+$${CONFIG.extraToppingPrice.toFixed(2)} after first ${CONFIG.includedToppings}</small>
      </label>
    `).join("");

    $(`${targetMap[group]}`).querySelectorAll("input").forEach(input => {
      input.addEventListener("change", () => {
        if (input.checked) state.toppings.add(input.value);
        else state.toppings.delete(input.value);
        updateSummary();
      });
    });
  });
}

function selectedToppingNames() {
  return [...state.toppings].map(id => toppingById(id)?.name).filter(Boolean);
}

function updateSummary() {
  const calc = calculate();
  const base = CONFIG.bases.find(b => b.id === state.base);

  $("#summaryPizzaName").textContent = `${state.size} Pizza`;
  $("#summaryBase").textContent = base?.name ?? "";
  $("#summaryBasePrice").textContent = money(calc.basePrice);
  $("#summaryExtraCount").textContent = calc.extraCount;
  $("#summaryExtraCost").textContent = money(calc.extraCost);
  $("#summaryQuantity").textContent = state.quantity;
  $("#summaryTotal").textContent = money(calc.total);
  $("#qtyValue").textContent = state.quantity;

  const names = selectedToppingNames();
  $("#summaryToppings").innerHTML = names.length
    ? names.map(name => `<span class="topping-pill">${name}</span>`).join("")
    : `<span class="empty-summary">Choose your toppings</span>`;
}

function buildOrderText() {
  const calc = calculate();
  const base = CONFIG.bases.find(b => b.id === state.base);
  const fulfillment = document.querySelector('input[name="fulfillment"]:checked')?.value || "Pickup";
  const address = $("#deliveryAddress").value.trim();
  const instructions = $("#instructions").value.trim();
  const name = $("#customerName").value.trim();
  const phone = $("#customerPhone").value.trim();
  const email = $("#customerEmail").value.trim();

  return [
    "NEW PIZZA ORDER 🍕",
    "",
    "Customer:",
    name,
    "",
    "Phone:",
    phone,
    "",
    "Email:",
    email,
    "",
    "Order:",
    `${state.size} Pizza`,
    `Base: ${base?.name || ""}`,
    "",
    "Toppings:",
    ...(selectedToppingNames().length ? selectedToppingNames().map(t => `- ${t}`) : ["- None"]),
    "",
    `Base price: ${money(calc.basePrice)}`,
    `Included toppings: ${CONFIG.includedToppings}`,
    `Extra toppings: ${calc.extraCount}`,
    `Extra topping cost: ${money(calc.extraCost)}`,
    `Quantity: ${state.quantity}`,
    "",
    `Delivery: ${fulfillment === "Delivery" ? "Yes" : "No"}`,
    ...(fulfillment === "Delivery" ? [`Address: ${address}`] : []),
    "",
    "Special instructions:",
    instructions || "None",
    "",
    `TOTAL: ${money(calc.total)}`
  ].join("\n");
}

function updateHiddenFields() {
  const calc = calculate();
  $("#orderDetails").value = buildOrderText();
  $("#hiddenBasePrice").value = money(calc.basePrice);
  $("#hiddenIncludedToppings").value = CONFIG.includedToppings;
  $("#hiddenExtraToppings").value = calc.extraCount;
  $("#hiddenExtraCost").value = money(calc.extraCost);
  $("#hiddenQuantity").value = state.quantity;
  $("#hiddenTotal").value = money(calc.total);
}

function setupQuantity() {
  $("#qtyMinus").addEventListener("click", () => {
    state.quantity = Math.max(1, state.quantity - 1);
    updateSummary();
  });
  $("#qtyPlus").addEventListener("click", () => {
    state.quantity = Math.min(20, state.quantity + 1);
    updateSummary();
  });
}

function setupFulfillment() {
  $$('input[name="fulfillment"]').forEach(input => {
    input.addEventListener("change", () => {
      const delivery = input.value === "Delivery" && input.checked;
      $("#addressWrap").classList.toggle("hidden", !delivery);
      $("#deliveryAddress").required = delivery;
      if (!delivery) $("#deliveryAddress").value = "";
    });
  });
}

function validPhone(phone) {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

function showFormError(message) {
  $("#formMessage").textContent = message;
  $("#formMessage").scrollIntoView({ behavior: "smooth", block: "center" });
}

function validateForm() {
  const form = $("#orderForm");
  $("#formMessage").textContent = "";

  if (!form.checkValidity()) {
    form.reportValidity();
    return false;
  }

  if (!validPhone($("#customerPhone").value)) {
    showFormError("Please enter a valid phone number.");
    $("#customerPhone").focus();
    return false;
  }

  if (state.toppings.size < 1) {
    showFormError("Please choose at least one topping.");
    document.querySelector(".topping-group").scrollIntoView({ behavior: "smooth", block: "center" });
    return false;
  }

  const delivery = document.querySelector('input[name="fulfillment"]:checked')?.value === "Delivery";
  if (delivery && !$("#deliveryAddress").value.trim()) {
    showFormError("Please enter your delivery address.");
    $("#deliveryAddress").focus();
    return false;
  }

  return true;
}

async function submitOrder(event) {
  event.preventDefault();
  if (!validateForm()) return;

  if (!CONFIG.emailService.endpoint || CONFIG.emailService.endpoint === "YOUR_EMAIL_SERVICE_ENDPOINT") {
    showFormError("Email ordering is not connected yet. Replace YOUR_EMAIL_SERVICE_ENDPOINT in script.js with your Formspree form endpoint.");
    return;
  }

  updateHiddenFields();

  const submitBtn = $("#submitBtn");
  submitBtn.disabled = true;
  submitBtn.classList.add("loading");
  $("#formMessage").textContent = "";

  try {
    const formData = new FormData($("#orderForm"));

    const response = await fetch(CONFIG.emailService.endpoint, {
      method: "POST",
      body: formData,
      headers: { Accept: "application/json" }
    });

    if (!response.ok) {
      let detail = "";
      try {
        const data = await response.json();
        detail = data?.errors?.map(e => e.message).join(" ") || "";
      } catch (_) {}
      throw new Error(detail || "The email service could not accept the order.");
    }

    $("#confirmedTotal").textContent = money(calculate().total);
    $("#confirmationModal").hidden = false;
    document.body.classList.add("modal-open");
  } catch (error) {
    console.error(error);
    showFormError(`We couldn't send the order. ${error.message} Please check your connection and try again.`);
  } finally {
    submitBtn.disabled = false;
    submitBtn.classList.remove("loading");
  }
}

function resetOrder() {
  state.size = "Medium";
  state.base = "classic";
  state.toppings = new Set();
  state.quantity = 1;

  $("#orderForm").reset();
  $("#addressWrap").classList.add("hidden");
  $("#deliveryAddress").required = false;
  $("#formMessage").textContent = "";

  renderSizes();
  renderBases();
  renderToppings();
  updateSummary();

  $("#confirmationModal").hidden = true;
  document.body.classList.remove("modal-open");
  $("#builder").scrollIntoView({ behavior: "smooth" });
}

function renderMenu() {
  $("#menuGrid").innerHTML = CONFIG.menu.map((item, index) => `
    <article class="pizza-card">
      <div class="pizza-image" aria-hidden="true"><span>${["🧀","🍕","🥩","🍍","🥬","🍗"][index]}</span></div>
      <div class="pizza-card-content">
        <h3>${item.name}</h3>
        <p>${item.description}</p>
        <div class="pizza-meta">
          <span class="price">From ${money(item.price)}</span>
          <button class="btn btn-primary small-btn" type="button" data-preset="${index}">Customize</button>
        </div>
      </div>
    </article>
  `).join("");

  $$("[data-preset]").forEach(button => {
    button.addEventListener("click", () => applyPreset(Number(button.dataset.preset)));
  });
}

function applyPreset(index) {
  const item = CONFIG.menu[index];
  state.toppings = new Set(item.preset);
  state.size = item.name === "Meat Lovers" ? "Large" : "Medium";
  renderSizes();
  renderToppings();
  updateSummary();
  $("#builder").scrollIntoView({ behavior: "smooth" });
}

function setupNav() {
  $("#navToggle").addEventListener("click", () => {
    const open = $("#navLinks").classList.toggle("open");
    $("#navToggle").setAttribute("aria-expanded", String(open));
  });

  $$("#navLinks a").forEach(link => link.addEventListener("click", () => {
    $("#navLinks").classList.remove("open");
    $("#navToggle").setAttribute("aria-expanded", "false");
  }));
}

document.addEventListener("DOMContentLoaded", () => {
  $("#year").textContent = new Date().getFullYear();
  renderMenu();
  renderSizes();
  renderBases();
  renderToppings();
  setupQuantity();
  setupFulfillment();
  setupNav();
  updateSummary();

  $("#orderForm").addEventListener("submit", submitOrder);
  $("#anotherOrder").addEventListener("click", resetOrder);
});
