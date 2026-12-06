
const WHATSAPP_NUMBER = "233536405605";

const money = amount =>
  new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency: "GHS",
    maximumFractionDigits: 2
  }).format(amount);

let cart = JSON.parse(localStorage.getItem("luxeCart") || "[]");

const featuredGrid = document.getElementById("featuredProducts");
const cartCount = document.getElementById("cartCount");

// Mobile navigation
const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");

if (menuToggle && navigation) {
  menuToggle.addEventListener("click", () => {
    navigation.classList.toggle("active");
  });

  navigation.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navigation.classList.remove("active");
    });
  });
}

// Load product catalogue
async function loadProducts() {
  try {
    const response = await fetch("products.json");

    if (!response.ok) {
      throw new Error("Could not load product catalogue");
    }

    const data = await response.json();

    localStorage.setItem("luxeProducts", JSON.stringify(data));

    return data;
  } catch (error) {
    console.error(error);

    if (featuredGrid) {
      featuredGrid.innerHTML =
        "<p class='loading'>Our fragrance collection is being updated. Please check again soon.</p>";
    }

    return [];
  }
}

// Update shopping cart number
function updateCartCount() {
  const total = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  if (cartCount) {
    cartCount.textContent = total;
  }
}

// Save cart
function saveCart() {
  localStorage.setItem("luxeCart", JSON.stringify(cart));
  updateCartCount();
}

// Add perfume to cart
function addToCart(productId) {
  const products = JSON.parse(
    localStorage.getItem("luxeProducts") || "[]"
  );

  const product = products.find(
    item => String(item.id) === String(productId)
  );

  if (!product) {
    alert("Product not found. Please refresh the page.");
    return;
  }

  const existing = cart.find(
    item => String(item.id) === String(productId)
  );

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: Number(product.retailPrice),
      size: product.size || "Standard",
      image: product.image,
      quantity: 1
    });
  }

  saveCart();
  alert(product.name + " added to your bag!");
}

// Remove product from cart
function removeFromCart(productId) {
  cart = cart.filter(
    item => String(item.id) !== String(productId)
  );

  saveCart();
}

// Change product quantity
function changeQuantity(productId, amount) {
  const item = cart.find(
    product => String(product.id) === String(productId)
  );

  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    removeFromCart(productId);
  } else {
    saveCart();
  }
}

// Calculate cart total
function getCartTotal() {
  return cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
}

// Display featured products
function renderFeatured(products) {
  if (!featuredGrid) return;

  if (!products.length) {
    featuredGrid.innerHTML =
      "<p class='loading'>No featured fragrances available.</p>";
    return;
  }

  featuredGrid.innerHTML = products.slice(0, 8).map(product => `
    <article class="product-card">
      <img
        class="product-image"
        src="${product.image || 'https://placehold.co/400x400/111111/c9a45c?text=LUXE+BEAUTY'}"
        alt="${product.name}"
        loading="lazy"
      >

      <div class="product-details">
        <p class="product-brand">${product.brand}</p>

        <h3 class="product-name">${product.name}</h3>

        <p class="product-price">
          ${money(Number(product.retailPrice))}
        </p>

        <button
          class="product-button"
          onclick="addToCart('${product.id}')"
        >
          ADD TO BAG
        </button>
      </div>
    </article>
  `).join("");
}

// Search products
function searchProducts(products, keyword) {
  const search = keyword.toLowerCase().trim();

  return products.filter(product =>
    product.name.toLowerCase().includes(search) ||
    product.brand.toLowerCase().includes(search) ||
    product.category.toLowerCase().includes(search)
  );
}

// Filter by category
function filterProducts(products, category) {
  if (!category || category === "All") {
    return products;
  }

  return products.filter(product =>
    product.category.toLowerCase() === category.toLowerCase()
  );
}

// Send order to WhatsApp
function orderOnWhatsApp() {
  if (!cart.length) {
    alert("Your shopping bag is empty.");
    return;
  }

  let message = "Hello LUXE BEAUTY GH! I would like to place an order:\n\n";

  cart.forEach((item, index) => {
    message += `${index + 1}. ${item.name}\n`;
    message += `Size: ${item.size}\n`;
    message += `Quantity: ${item.quantity}\n`;
    message += `Price: ${money(item.price * item.quantity)}\n\n`;
  });

  message += `TOTAL: ${money(getCartTotal())}\n\n`;
  message += "Please confirm availability and delivery details.";

  const url =
    "https://wa.me/" +
    WHATSAPP_NUMBER +
    "?text=" +
    encodeURIComponent(message);

  window.open(url, "_blank");
}

// Initialize homepage
async function initializeWebsite() {
  updateCartCount();

  const products = await loadProducts();

  renderFeatured(products);
}

initializeWebsite();
