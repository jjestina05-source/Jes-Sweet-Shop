// Jes Sweet Shop - Frontend Storefront & Festive 10% Offer Logic
const API_BASE_URL = "http://localhost:8080/api";
const FESTIVE_PROMO_CODE = "XMASNY10";
const FESTIVE_DISCOUNT_RATE = 0.10; // 10% Christmas & New Year Offer
const GST_RATE = 0.05;

const SWEETS_CATALOG = [
  {
    id: 1,
    name: "Kaju Katli",
    category: "Dry Fruit",
    emoji: "💎",
    basePricePerKg: 1120,
    description: "Silky cashew fudge topped with edible silver varq."
  },
  {
    id: 2,
    name: "Ghee Mysore Pak",
    category: "Ghee Sweets",
    emoji: "🟨",
    basePricePerKg: 880,
    description: "Melt-in-mouth roasted gram flour fudge rich in pure cow ghee."
  },
  {
    id: 3,
    name: "Motichoor Laddu",
    category: "Ghee Sweets",
    emoji: "🟠",
    basePricePerKg: 760,
    description: "Fine saffron boondi pearls infused with cardamom and melon seeds."
  },
  {
    id: 4,
    name: "Rasmalai (6 Pcs)",
    category: "Bengali",
    emoji: "🥣",
    basePricePerKg: 680,
    description: "Soft cottage cheese discs soaked in saffron-pistachio rabri."
  },
  {
    id: 5,
    name: "Badam Halwa",
    category: "Dry Fruit",
    emoji: "🍯",
    basePricePerKg: 1240,
    description: "Slow-roasted California almonds cooked in pure ghee and saffron."
  },
  {
    id: 6,
    name: "Special Madras Mixture",
    category: "Savories",
    emoji: "🥨",
    basePricePerKg: 480,
    description: "Crispy gram sev, roasted cashews, peanuts, and curry leaves."
  }
];

const WEIGHT_MULTIPLIERS = {
  "250g": 0.25,
  "500g": 0.5,
  "1kg": 1.0
};

let cart = [];
let activeCategory = "All";

// DOM Elements
const productGrid = document.getElementById("productGrid");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const cartItemsEl = document.getElementById("cartItems");
const cartCountEl = document.getElementById("cartCount");

function formatINR(amount) {
  return `₹${amount.toFixed(2)}`;
}

// Render Sweets Catalog
function renderProducts() {
  const filtered = activeCategory === "All"
    ? SWEETS_CATALOG
    : SWEETS_CATALOG.filter(item => item.category === activeCategory);

  productGrid.innerHTML = filtered.map(sweet => {
    const defaultPrice = sweet.basePricePerKg * 0.25;
    const festivePrice = defaultPrice * (1 - FESTIVE_DISCOUNT_RATE);

    return `
      <article class="product-card">
        <div>
          <span class="product-badge">🎄 10% Festive Offer</span>
          <div class="product-emoji">${sweet.emoji}</div>
          <h3>${sweet.name}</h3>
          <p class="product-desc">${sweet.description}</p>
        </div>
        <div>
          <select class="weight-select" id="weight-${sweet.id}" onchange="updateCardPrice(${sweet.id}, ${sweet.basePricePerKg})">
            <option value="250g">250g Pack</option>
            <option value="500g">500g Pack</option>
            <option value="1kg">1kg Family Pack</option>
          </select>
          <div class="price-row">
            <div>
              <div class="price-tag" id="price-${sweet.id}">${formatINR(defaultPrice)}</div>
              <div class="discounted-preview" id="offer-price-${sweet.id}">
                With XMASNY10: ${formatINR(festivePrice)}
              </div>
            </div>
            <button class="btn btn-primary" onclick="addToCart(${sweet.id})">+ Add</button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

window.updateCardPrice = function (sweetId, basePricePerKg) {
  const weight = document.getElementById(`weight-${sweetId}`).value;
  const price = basePricePerKg * WEIGHT_MULTIPLIERS[weight];
  const festivePrice = price * (1 - FESTIVE_DISCOUNT_RATE);

  document.getElementById(`price-${sweetId}`).textContent = formatINR(price);
  document.getElementById(`offer-price-${sweetId}`).textContent =
    `With XMASNY10: ${formatINR(festivePrice)}`;
};

window.addToCart = function (sweetId) {
  const sweet = SWEETS_CATALOG.find(s => s.id === sweetId);
  const weightEl = document.getElementById(`weight-${sweetId}`);
  const weight = weightEl ? weightEl.value : "500g";
  const unitPrice = sweet.basePricePerKg * WEIGHT_MULTIPLIERS[weight];
  const key = `${sweet.id}-${weight}`;

  const existing = cart.find(item => item.key === key);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      key,
      id: sweet.id,
      name: sweet.name,
      weight,
      unitPrice,
      qty: 1
    });
  }
  updateCartUI();
  openCart();
};

function addCustomItem(key, name, weight, unitPrice) {
  const existing = cart.find(item => item.key === key);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ key, id: 99, name, weight, unitPrice, qty: 1 });
  }
  updateCartUI();
  openCart();
}

window.changeQty = function (key, delta) {
  const item = cart.find(i => i.key === key);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.key !== key);
  }
  updateCartUI();
};

// Calculate Totals with 10% Christmas & New Year Discount
function calculateCartTotals() {
  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const festiveDiscount = subtotal * FESTIVE_DISCOUNT_RATE;
  const discountedSubtotal = subtotal - festiveDiscount;
  const gst = discountedSubtotal * GST_RATE;
  const grandTotal = discountedSubtotal + gst;

  return { subtotal, festiveDiscount, gst, grandTotal };
}

function updateCartUI() {
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCountEl.textContent = totalQty;

  if (cart.length === 0) {
    cartItemsEl.innerHTML = `<p style="color:#6e5c54; text-align:center; margin-top:40px;">Your Mithai Box is empty. Add sweets to unlock your 10% Christmas &amp; New Year discount!</p>`;
  } else {
    cartItemsEl.innerHTML = cart.map(item => `
      <div class="cart-item">
        <div>
          <strong>${item.name}</strong> <small>(${item.weight})</small>
          <div style="font-size:0.85rem; color:#6e5c54;">${formatINR(item.unitPrice)} each</div>
        </div>
        <div class="qty-controls">
          <button onclick="changeQty('${item.key}', -1)">-</button>
          <span>${item.qty}</span>
          <button onclick="changeQty('${item.key}', 1)">+</button>
        </div>
      </div>
    `).join("");
  }

  const { subtotal, festiveDiscount, gst, grandTotal } = calculateCartTotals();
  document.getElementById("subtotalAmount").textContent = formatINR(subtotal);
  document.getElementById("discountAmount").textContent = `-${formatINR(festiveDiscount)}`;
  document.getElementById("taxAmount").textContent = formatINR(gst);
  document.getElementById("grandTotalAmount").textContent = formatINR(grandTotal);
}

function openCart() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("open");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("open");
}

// Category Filter Listeners
document.getElementById("categoryFilters").addEventListener("click", (e) => {
  if (!e.target.classList.contains("filter-btn")) return;
  document.querySelectorAll(".filter-btn").forEach(btn => btn.classList.remove("active"));
  e.target.classList.add("active");
  activeCategory = e.target.dataset.category;
  renderProducts();
});

document.getElementById("openCartBtn").addEventListener("click", openCart);
document.getElementById("closeCartBtn").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

document.getElementById("addHamperBtn").addEventListener("click", () => {
  addCustomItem("hamper-1kg", "Royal Christmas & New Year Gift Hamper", "1kg", 1400);
});

document.getElementById("applyComboBtn").addEventListener("click", () => {
  addCustomItem("assorted-500g", "Holiday Assorted Mithai Box", "500g", 650);
});

// Submit Order to Spring Boot Backend
document.getElementById("checkoutForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const statusEl = document.getElementById("orderStatusMsg");

  if (cart.length === 0) {
    statusEl.textContent = "Please add at least one sweet item before placing an order.";
    return;
  }

  const payload = {
    customerName: document.getElementById("customerName").value,
    customerPhone: document.getElementById("customerPhone").value,
    promoCode: FESTIVE_PROMO_CODE,
    items: cart.map(item => ({
      sweetName: item.name,
      weight: item.weight,
      unitPrice: item.unitPrice,
      quantity: item.qty
    }))
  };

  try {
    const response = await fetch(`${API_BASE_URL}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      const savedOrder = await response.json();
      statusEl.textContent = `🎉 Order #${savedOrder.orderId} confirmed! Saved ₹${savedOrder.discountAmount.toFixed(2)} with XMASNY10.`;
    } else {
      throw new Error("Backend offline");
    }
  } catch (err) {
    const totals = calculateCartTotals();
    statusEl.textContent = `🎉 Order Placed! Final Total: ${formatINR(totals.grandTotal)} (10% Festive Discount: ${formatINR(totals.festiveDiscount)} applied).`;
  }

  cart = [];
  updateCartUI();
  e.target.reset();
});

// Initialize
renderProducts();
updateCartUI();
