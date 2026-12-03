// ===== Alberto Clocks – Product Database =====
// badge: "Bestseller" | "Sale" | "New"  (optional) · oldPrice: shown struck-through (optional)
const products = [
    { id: 1, name: "Classic Silver Watch",   category: "Men",    price: 28500, badge: "Bestseller", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600" },
    { id: 2, name: "Golden Luxury Watch",    category: "Luxury", price: 15000, image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=600" },
    { id: 3, name: "Elegant Women's Watch",  category: "Women",  price: 9500,  badge: "Sale", oldPrice: 11500, image: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=600" },
    { id: 4, name: "Premium Black Watch",    category: "Men",    price: 12000, image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600" },
    { id: 5, name: "Diamond Style Watch",    category: "Luxury", price: 18000, badge: "New", image: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600" },
    { id: 6, name: "Rose Gold Watch",        category: "Women",  price: 11500, badge: "Bestseller", image: "https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?w=600" },
    { id: 7, name: "Modern Men's Watch",     category: "Men",    price: 10500, image: "https://images.unsplash.com/photo-1539874754764-5a96559165b0?w=600" },
    { id: 8, name: "Royal Edition Watch",    category: "Luxury", price: 23000, image: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=600" }
];

// Smart Watch Finder preferences (per product id)
const watchPreferences = {
    1: { styles: ["Classic"],            occasions: ["Casual", "Formal", "Everyday"] },
    2: { styles: ["Luxury", "Elegant"],  occasions: ["Formal", "Party", "Gift"] },
    3: { styles: ["Elegant", "Classic"], occasions: ["Formal", "Party", "Gift"] },
    4: { styles: ["Modern", "Classic"],  occasions: ["Formal", "Everyday"] },
    5: { styles: ["Luxury", "Elegant"],  occasions: ["Party", "Gift"] },
    6: { styles: ["Elegant"],            occasions: ["Casual", "Party", "Gift", "Everyday"] },
    7: { styles: ["Modern"],             occasions: ["Casual", "Everyday"] },
    8: { styles: ["Luxury", "Classic"],  occasions: ["Formal", "Party", "Gift"] }
};

let cart = [];
let wishlist = [];

// ===== Helpers =====
const $ = id => document.getElementById(id);
const formatPrice = n => "Rs. " + n.toLocaleString("en-PK");
const collectionName = c => ({ Men: "Men's", Women: "Women's", Luxury: "Luxury" }[c] || c) + " Collection";
const cartTotal = () => cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

let toastTimer;
function showToast(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

// Fade-in on scroll
const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });

function observeReveals() {
    document.querySelectorAll(".reveal:not(.is-visible)").forEach(el => revealObserver.observe(el));
}

// Fallback if a remote image fails to load
const imageFallback = "data:image/svg+xml;utf8," + encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='200' height='200' fill='#161616'/>" +
    "<g fill='none' stroke='#c9a96e' stroke-width='2'><circle cx='100' cy='100' r='40'/><path d='M100 74v26l16 10'/></g></svg>");
document.addEventListener("error", e => {
    if (e.target.tagName === "IMG" && !e.target.dataset.failed) {
        e.target.dataset.failed = "1";
        e.target.src = imageFallback;
    }
}, true);

// ===== Products =====
function displayProducts(list) {
    const productList = $("product-list");

    if (list.length === 0) {
        productList.innerHTML = '<p class="no-results">No watches found. Try another search or collection.</p>';
        return;
    }

    productList.innerHTML = list.map(product => {
        const isFavourite = wishlist.some(item => item.id === product.id);
        const badge = product.badge
            ? `<span class="badge badge-${product.badge.toLowerCase()}">${product.badge}</span>` : "";
        const oldPrice = product.oldPrice ? `<s>${formatPrice(product.oldPrice)}</s>` : "";

        return `
            <article class="product-card reveal">
                <div class="product-media">
                    ${badge}
                    <button class="heart-button ${isFavourite ? "active" : ""}"
                        aria-label="${isFavourite ? "Remove from" : "Add to"} wishlist"
                        onclick="toggleFavourite(${product.id})">${isFavourite ? "♥" : "♡"}</button>
                    <img src="${product.image}" alt="${product.name}" loading="lazy">
                </div>
                <div class="product-info">
                    <span class="product-category">${collectionName(product.category)}</span>
                    <h3>${product.name}</h3>
                    <div class="product-price">${formatPrice(product.price)}${oldPrice}</div>
                    <div class="product-actions">
                        <button class="add-button" onclick="addToCart(${product.id})">Add to Cart</button>
                    </div>
                </div>
            </article>`;
    }).join("");

    observeReveals();
}

// Filter by search text + category
function filterProducts() {
    const search = $("searchInput").value.toLowerCase().trim();
    const category = $("categoryFilter").value;

    displayProducts(products.filter(product =>
        product.name.toLowerCase().includes(search) &&
        (category === "All" || product.category === category)
    ));
}

function focusSearch() {
    setTimeout(() => $("searchInput").focus({ preventScroll: true }), 600);
}

// ===== Cart =====
function addToCart(id) {
    const product = products.find(item => item.id === id);
    const existing = cart.find(item => item.id === id);

    if (existing) existing.quantity++;
    else cart.push({ ...product, quantity: 1 });

    updateCart();
    showToast(product.name + " added to cart");
}

function changeQuantity(id, change) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.quantity += change;
    if (item.quantity <= 0) return removeFromCart(id);
    updateCart();
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCart();
}

function updateCart() {
    const cartItems = $("cart-items");
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);

    cartItems.innerHTML = cart.length === 0
        ? '<p class="empty-message">Your cart is empty.</p>'
        : cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}">
                <div class="item-info">
                    <h4>${item.name}</h4>
                    <p class="item-price">${formatPrice(item.price)}</p>
                    <div class="item-row">
                        <div class="qty">
                            <button onclick="changeQuantity(${item.id}, -1)" aria-label="Decrease quantity">−</button>
                            <span>${item.quantity}</span>
                            <button onclick="changeQuantity(${item.id}, 1)" aria-label="Increase quantity">+</button>
                        </div>
                        <span class="line-total">${formatPrice(item.price * item.quantity)}</span>
                    </div>
                    <button class="link-button" onclick="removeFromCart(${item.id})">Remove</button>
                </div>
            </div>`).join("");

    $("cart-count").innerText = count;
    $("cart-total").innerText = cartTotal().toLocaleString("en-PK");
}

// ===== Wishlist =====
function toggleFavourite(id) {
    const product = products.find(item => item.id === id);

    if (wishlist.some(item => item.id === id)) {
        wishlist = wishlist.filter(item => item.id !== id);
        showToast(product.name + " removed from wishlist");
    } else {
        wishlist.push(product);
        showToast(product.name + " added to wishlist");
    }

    updateWishlist();
    filterProducts(); // refresh heart buttons
}

function updateWishlist() {
    const wishlistItems = $("wishlist-items");
    $("wishlist-count").innerText = wishlist.length;

    wishlistItems.innerHTML = wishlist.length === 0
        ? '<p class="empty-message">Your wishlist is empty.</p>'
        : wishlist.map(item => `
            <div class="wishlist-item">
                <img src="${item.image}" alt="${item.name}">
                <div class="item-info">
                    <h4>${item.name}</h4>
                    <p class="item-price">${formatPrice(item.price)}</p>
                    <div class="item-row">
                        <button class="add-button" onclick="addToCart(${item.id})">Add to Cart</button>
                        <button class="link-button" onclick="toggleFavourite(${item.id})">Remove</button>
                    </div>
                </div>
            </div>`).join("");
}

// ===== Panels =====
function setPanel(id, open) {
    $(id).classList.toggle("active", open);
    const anyOpen = !!document.querySelector(".cart-panel.active, .wishlist-panel.active");
    $("panel-overlay").classList.toggle("show", anyOpen);
    document.body.classList.toggle("locked", anyOpen);
}

function toggleWishlist() {
    const open = !$("wishlist-panel").classList.contains("active");
    setPanel("cart-panel", false);
    setPanel("wishlist-panel", open);
}

function toggleCart() {
    const open = !$("cart-panel").classList.contains("active");
    setPanel("wishlist-panel", false);
    setPanel("cart-panel", open);
}

function closePanels() {
    setPanel("cart-panel", false);
    setPanel("wishlist-panel", false);
}

// ===== Checkout =====
function checkout() {
    if (cart.length === 0) {
        showToast("Your shopping cart is empty");
        return;
    }

    $("thankyou-order").innerText = "AC" + Date.now().toString().slice(-8);
    $("thankyou-total").innerText = formatPrice(cartTotal());
    $("thankyou-card").classList.add("show");

    cart = [];
    updateCart();
}

function closeThankYou() {
    $("thankyou-card").classList.remove("show");
    closePanels();
}

// ===== Navigation =====
function toggleMenu() {
    document.getElementById("site-header").classList.toggle("menu-open");
}

window.addEventListener("scroll", () => {
    $("site-header").classList.toggle("scrolled", window.scrollY > 40);
}, { passive: true });

document.querySelectorAll(".nav-links a").forEach(link =>
    link.addEventListener("click", () => $("site-header").classList.remove("menu-open")));

document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    closePanels();
    $("thankyou-card").classList.remove("show");
    $("site-header").classList.remove("menu-open");
});

// ===== Contact & Newsletter =====
$("contactForm").addEventListener("submit", function (event) {
    event.preventDefault();
    showToast("Thank you for contacting Alberto Clocks. Our concierge team will respond shortly.");
    this.reset();
});

$("newsletterForm").addEventListener("submit", function (event) {
    event.preventDefault();
    showToast("Thank you for subscribing to Alberto Clocks.");
    this.reset();
});

// ===== Smart Watch Finder =====
$("watchFinderForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const category = $("finderCategory").value;
    const budget = Number($("finderBudget").value);
    const occasion = $("finderOccasion").value;
    const style = $("finderStyle").value;
    const results = $("finderResults");

    // Filter by category and budget
    let matches = products.filter(product => {
        const categoryMatch = category === "All" || product.category === category;
        let budgetMatch = true;

        if (budget === 10000) budgetMatch = product.price <= 10000;
        else if (budget === 15000) budgetMatch = product.price > 10000 && product.price <= 15000;
        else if (budget === 22000) budgetMatch = product.price > 15000 && product.price <= 22000;

        return categoryMatch && budgetMatch;
    });

    if (matches.length === 0) {
        results.innerHTML = `
            <h3>No Exact Match Found</h3>
            <p>Try changing your category or budget to discover more watches.</p>`;
        return;
    }

    // Score each watch, then show the best matches first
    matches = matches.map(product => {
        const preferences = watchPreferences[product.id];
        const reasons = [];
        let score = 0;

        if (style !== "Any" && preferences.styles.includes(style)) { score += 2; reasons.push(style + " style"); }
        if (preferences.occasions.includes(occasion)) { score += 2; reasons.push("suits " + occasion.toLowerCase() + " wear"); }

        return { ...product, recommendationScore: score, reasons };
    }).sort((a, b) => b.recommendationScore - a.recommendationScore);

    results.innerHTML = `
        <h3>Your Personal Watch Recommendations</h3>
        <p>Selected from your budget, category, style and occasion.</p>
        <div class="finder-product-grid">
            ${matches.map((product, index) => `
                <div class="finder-product" style="animation-delay:${index * 80}ms">
                    <img src="${product.image}" alt="${product.name}">
                    <div class="finder-body">
                        <small>${index === 0 ? "Best Match For You" : "Recommended For You"}</small>
                        <h4>${product.name}</h4>
                        <p class="item-price">${formatPrice(product.price)}</p>
                        <p class="finder-why">${product.reasons.length ? "Why: " + product.reasons.join(", ") : "Fits your budget and category"}</p>
                        <button onclick="addToCart(${product.id})">Add to Cart</button>
                    </div>
                </div>`).join("")}
        </div>`;

    results.scrollIntoView({ behavior: "smooth", block: "start" });
});

// ===== Initialise =====
$("searchInput").addEventListener("input", filterProducts);
$("categoryFilter").addEventListener("change", filterProducts);

displayProducts(products);
updateCart();
updateWishlist();
observeReveals();
