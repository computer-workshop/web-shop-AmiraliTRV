// =====================================
// Dark Roast - Main JavaScript
// =====================================


// =====================================
// General Functions
// =====================================

function getCart() {

    try {

        const cart = JSON.parse(
            localStorage.getItem("darkRoastCart")
        );

        return Array.isArray(cart) ? cart : [];

    } catch (error) {

        return [];

    }

}


function saveCart(cart) {

    localStorage.setItem(
        "darkRoastCart",
        JSON.stringify(cart)
    );

}


function formatPrice(price) {

    return Number(price).toLocaleString("fa-IR") + " تومان";

}


function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, function (character) {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];

    });

}


function getCartCount() {

    const cart = getCart();

    return cart.reduce((total, item) => {

        return total + Number(item.quantity || 0);

    }, 0);

}


function getCartTotal() {

    const cart = getCart();

    return cart.reduce((total, item) => {

        return total + Number(item.price) * Number(item.quantity);

    }, 0);

}


function updateCartCount() {

    const cartCount = document.getElementById("cart-count");

    if (cartCount) {

        cartCount.textContent = getCartCount().toLocaleString("fa-IR");

    }

}


// =====================================
// Add to Cart
// =====================================

function addToCart(button) {

    const id = button.dataset.id;

    const name = button.dataset.name;

    const price = Number(button.dataset.price);

    const image = button.dataset.image;


    if (!id || !name || !Number.isFinite(price) || price <= 0) {

        alert("اطلاعات محصول معتبر نیست.");

        return;

    }


    const cart = getCart();

    const existingProduct = cart.find(item => item.id === id);


    if (existingProduct) {

        existingProduct.quantity++;

    } else {

        cart.push({

            id: id,

            name: name,

            price: price,

            image: image,

            quantity: 1

        });

    }


    saveCart(cart);

    updateCartCount();

    alert(name + " به سبد خرید اضافه شد.");

}


function setupAddToCartButtons() {

    const buttons = document.querySelectorAll(".add-to-cart");


    buttons.forEach(button => {

        button.addEventListener("click", function () {

            addToCart(button);

        });

    });

}


// =====================================
// Product Search
// =====================================

function setupProductSearch() {

    const searchInput = document.getElementById("product-search");

    const searchButton = document.getElementById("search-button");

    const searchMessage = document.getElementById("search-message");


    if (!searchInput) return;


    function searchProducts() {

        const searchText = searchInput.value.trim().toLowerCase();

        const activeFilter = document.querySelector(".filter-button.active");

        const selectedCategory = activeFilter
            ? activeFilter.dataset.category
            : "all";


        let visibleCount = 0;


        document.querySelectorAll(".product-card").forEach(card => {

            const name = card.querySelector("h3").textContent.toLowerCase();

            const category = card.dataset.category;

            const matchesSearch = name.includes(searchText);

            const matchesCategory =
                selectedCategory === "all" ||
                category === selectedCategory;


            const isVisible = matchesSearch && matchesCategory;

            card.style.display = isVisible ? "" : "none";


            if (isVisible) {

                visibleCount++;

            }

        });


        updateProductGroups();


        if (searchMessage) {

            searchMessage.textContent = visibleCount === 0
                ? "محصولی با این مشخصات پیدا نشد."
                : visibleCount + " محصول پیدا شد.";

        }

    }


    searchInput.addEventListener("input", searchProducts);


    if (searchButton) {

        searchButton.addEventListener("click", searchProducts);

    }

}


// =====================================
// Category Filters
// =====================================

function updateProductGroups() {

    document.querySelectorAll(".product-group").forEach(group => {

        const visibleCards = Array.from(
            group.querySelectorAll(".product-card")
        ).filter(card => card.style.display !== "none");

        group.style.display = visibleCards.length > 0 ? "" : "none";

    });

}


function setupCategoryFilters() {

    const filterButtons = document.querySelectorAll(".filter-button");


    if (filterButtons.length === 0) return;


    filterButtons.forEach(button => {

        button.addEventListener("click", function () {

            filterButtons.forEach(item => {

                item.classList.remove("active");

            });


            button.classList.add("active");


            const selectedCategory = button.dataset.category;

            const searchInput = document.getElementById("product-search");

            const searchText = searchInput
                ? searchInput.value.trim().toLowerCase()
                : "";


            let visibleCount = 0;


            document.querySelectorAll(".product-card").forEach(card => {

                const category = card.dataset.category;

                const name = card.querySelector("h3").textContent.toLowerCase();


                const matchesCategory =
                    selectedCategory === "all" ||
                    category === selectedCategory;

                const matchesSearch = name.includes(searchText);


                const isVisible = matchesCategory && matchesSearch;

                card.style.display = isVisible ? "" : "none";


                if (isVisible) {

                    visibleCount++;

                }

            });


            updateProductGroups();


            const searchMessage = document.getElementById("search-message");


            if (searchMessage) {

                searchMessage.textContent = visibleCount === 0
                    ? "محصولی پیدا نشد."
                    : visibleCount + " محصول پیدا شد.";

            }

        });

    });

}


// =====================================
// Cart Page
// =====================================

function renderCart() {

    const cartContainer = document.getElementById("cart-items");

    if (!cartContainer) return;


    const cart = getCart();

    const emptyMessage = document.getElementById("cart-empty");

    const checkoutLink = document.getElementById("checkout-link");

    const subtotalElement = document.getElementById("cart-subtotal");

    const totalElement = document.getElementById("cart-total");

    const countElement = document.getElementById("cart-summary-count");


    if (cart.length === 0) {

        cartContainer.innerHTML = "";

        emptyMessage.hidden = false;

        checkoutLink.style.pointerEvents = "none";

        checkoutLink.style.opacity = "0.5";

        subtotalElement.textContent = formatPrice(0);

        totalElement.textContent = formatPrice(0);

        countElement.textContent = "۰";

        updateCartCount();

        return;

    }


    emptyMessage.hidden = true;

    checkoutLink.style.pointerEvents = "auto";

    checkoutLink.style.opacity = "1";


    let subtotal = 0;

    let totalCount = 0;


    cartContainer.innerHTML = "";


    cart.forEach(item => {

        subtotal += item.price * item.quantity;

        totalCount += item.quantity;


        const cartItem = document.createElement("div");

        cartItem.className = "cart-item";


        cartItem.innerHTML = `

            <div class="cart-item-image">

                <img
                    src="${escapeHTML(item.image)}"
                    alt="${escapeHTML(item.name)}"
                >

            </div>


            <div class="cart-item-info">

                <h3>${escapeHTML(item.name)}</h3>

                <p class="cart-item-price">
                    ${formatPrice(item.price)}
                </p>


                <div class="quantity-controls">

                    <button
                        type="button"
                        class="quantity-decrease"
                        data-id="${escapeHTML(item.id)}"
                    >
                        −
                    </button>


                    <span>${item.quantity}</span>


                    <button
                        type="button"
                        class="quantity-increase"
                        data-id="${escapeHTML(item.id)}"
                    >
                        +
                    </button>

                </div>


                <button
                    type="button"
                    class="remove-item"
                    data-id="${escapeHTML(item.id)}"
                >
                    حذف محصول
                </button>

            </div>


            <div class="cart-item-total">

                ${formatPrice(item.price * item.quantity)}

            </div>

        `;


        cartContainer.appendChild(cartItem);

    });


    subtotalElement.textContent = formatPrice(subtotal);

    totalElement.textContent = formatPrice(subtotal);

    countElement.textContent = totalCount.toLocaleString("fa-IR");


    updateCartCount();

}


function setupCartButtons() {

    const cartContainer = document.getElementById("cart-items");

    if (!cartContainer) return;


    cartContainer.addEventListener("click", function (event) {

        const button = event.target.closest("button");

        if (!button) return;


        const id = button.dataset.id;

        const cart = getCart();

        const product = cart.find(item => item.id === id);


        if (!product) return;


        if (button.classList.contains("quantity-increase")) {

            product.quantity++;

        } else if (button.classList.contains("quantity-decrease")) {

            if (product.quantity > 1) {

                product.quantity--;

            }

        } else if (button.classList.contains("remove-item")) {

            const updatedCart = cart.filter(item => item.id !== id);

            saveCart(updatedCart);

            renderCart();

            return;

        }


        saveCart(cart);

        renderCart();

    });

}


// =====================================
// Checkout Page
// =====================================

function renderCheckout() {

    const checkoutForm = document.getElementById("checkout-form");

    if (!checkoutForm) return;


    const cart = getCart();


    if (cart.length === 0) {

        alert("سبد خرید شما خالی است.");

        window.location.href = "products.html";

        return;

    }


    const checkoutTotal = document.getElementById("checkout-total");

    const checkoutCount = document.getElementById("checkout-count");


    if (checkoutTotal) {

        checkoutTotal.textContent = formatPrice(getCartTotal());

    }


    if (checkoutCount) {

        checkoutCount.textContent = getCartCount().toLocaleString("fa-IR");

    }

}


// =====================================
// Save Order
// =====================================

function getOrders() {

    try {

        const orders = JSON.parse(
            localStorage.getItem("darkRoastOrders")
        );

        return Array.isArray(orders) ? orders : [];

    } catch (error) {

        return [];

    }

}


function setupCheckoutForm() {

    const checkoutForm = document.getElementById("checkout-form");

    if (!checkoutForm) return;


    checkoutForm.addEventListener("submit", function (event) {

        event.preventDefault();


        const cart = getCart();


        if (cart.length === 0) {

            alert("سبد خرید شما خالی است.");

            window.location.href = "products.html";

            return;

        }


        if (!checkoutForm.checkValidity()) {

            checkoutForm.reportValidity();

            return;

        }


        const fullname = document.getElementById("fullname").value.trim();

        const phone = document.getElementById("phone").value.trim();

        const email = document.getElementById("email").value.trim();

        const province = document.getElementById("province").value.trim();

        const city = document.getElementById("city").value.trim();

        const address = document.getElementById("address").value.trim();

        const postalCode = document.getElementById("postal-code").value.trim();


        const payment = document.querySelector(
            'input[name="payment"]:checked'
        );


        if (!payment) {

            alert("لطفاً روش پرداخت را انتخاب کنید.");

            return;

        }


        const order = {

            id: "DR-" + Date.now(),

            date: new Date().toLocaleString("fa-IR"),

            customer: {

                fullname: fullname,

                phone: phone,

                email: email,

                province: province,

                city: city,

                address: address,

                postalCode: postalCode

            },

            payment: payment.value,

            items: cart,

            total: getCartTotal(),

            status: "ثبت شده"

        };


        const orders = getOrders();

        orders.push(order);


        localStorage.setItem(
            "darkRoastOrders",
            JSON.stringify(orders)
        );


        localStorage.setItem(
            "darkRoastLastOrder",
            JSON.stringify(order)
        );


        saveCart([]);

        alert("سفارش شما با موفقیت ثبت شد.");

        window.location.href = "orders.html";

    });

}


// =====================================
// Orders Page
// =====================================

function getLastOrder() {

    try {

        const order = JSON.parse(
            localStorage.getItem("darkRoastLastOrder")
        );

        return order;

    } catch (error) {

        return null;

    }

}


// ساخت HTML محصولات سفارش
function createOrderProducts(items) {

    if (!Array.isArray(items)) return "";


    return items.map(item => {

        return `

            <div class="ordered-product">

                <div class="ordered-product-info">

                    <h4>${escapeHTML(item.name)}</h4>

                    <p>
                        تعداد: ${Number(item.quantity).toLocaleString("fa-IR")}
                    </p>

                </div>


                <strong>
                    ${formatPrice(item.price * item.quantity)}
                </strong>

            </div>

        `;

    }).join("");

}


// ساخت HTML یک سفارش
function createOrderHTML(order) {

    if (!order) return "";


    const customer = order.customer || {};

    const paymentText = order.payment === "online"
        ? "پرداخت آنلاین"
        : "پرداخت هنگام تحویل";


    return `

        <article class="order-card">

            <div class="order-header">

                <div>

                    <h3>سفارش ${escapeHTML(order.id)}</h3>

                    <p>
                        تاریخ ثبت: ${escapeHTML(order.date)}
                    </p>

                </div>


                <span class="order-status">
                    ${escapeHTML(order.status || "ثبت شده")}
                </span>

            </div>


            <div class="order-details">

                <p>
                    <strong>نام مشتری:</strong>
                    ${escapeHTML(customer.fullname || "نامشخص")}
                </p>


                <p>
                    <strong>شماره تماس:</strong>
                    ${escapeHTML(customer.phone || "نامشخص")}
                </p>


                <p>
                    <strong>آدرس:</strong>
                    ${escapeHTML(customer.province || "")}
                    ${escapeHTML(customer.city || "")}
                    ${escapeHTML(customer.address || "")}
                </p>


                <p>
                    <strong>کد پستی:</strong>
                    ${escapeHTML(customer.postalCode || "نامشخص")}
                </p>


                <p>
                    <strong>روش پرداخت:</strong>
                    ${paymentText}
                </p>

            </div>


            <div class="ordered-products">

                ${createOrderProducts(order.items)}

            </div>


            <div class="order-total">

                <strong>مبلغ نهایی:</strong>

                <strong>
                    ${formatPrice(order.total)}
                </strong>

            </div>

        </article>

    `;

}


// نمایش سفارش‌ها
function renderOrders() {

    const latestContainer = document.getElementById(
        "latest-order-container"
    );

    const historyContainer = document.getElementById(
        "order-history"
    );

    const emptyMessage = document.getElementById("orders-empty");

    const historySection = document.getElementById(
        "order-history-section"
    );


    if (!latestContainer || !historyContainer) return;


    const orders = getOrders();

    const lastOrder = getLastOrder();


    if (orders.length === 0) {

        latestContainer.innerHTML = "";

        historyContainer.innerHTML = "";

        emptyMessage.hidden = false;

        historySection.hidden = true;

        return;

    }


    emptyMessage.hidden = true;

    historySection.hidden = false;


    const latest = lastOrder || orders[orders.length - 1];


    latestContainer.innerHTML = `

        <h2>آخرین سفارش شما</h2>

        ${createOrderHTML(latest)}

    `;


    const previousOrders = orders.filter(order => {

        return order.id !== latest.id;

    }).reverse();


    if (previousOrders.length === 0) {

        historyContainer.innerHTML = `
            <p class="no-order-history">
                سفارش قبلی دیگری وجود ندارد.
            </p>
        `;

    } else {

        historyContainer.innerHTML = previousOrders.map(order => {

            return createOrderHTML(order);

        }).join("");

    }

}


// =====================================
// Initialize
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    updateCartCount();

    setupAddToCartButtons();

    setupProductSearch();

    setupCategoryFilters();

    renderCart();

    setupCartButtons();

    renderCheckout();

    setupCheckoutForm();

    renderOrders();

});