class Product {
    constructor(id, name, price, category, image) {
        this.id = id;
        this.name = name;
        this.price = price;
        this.category = category;
        this.image = image;
        this.isFavorite = false;
        this.isInCart = false;
        this.quantity = 1;
    }
}

const products = [
    new Product(1, 'Iphone 18 Pro Max', 1399, 'Apple', 'images/iphone 18 pro max.jpg'),
    new Product(2, 'Iphone 17 Pro Max', 1299, 'Apple', 'images/iphone 17 pro max.jpg'),
    new Product(3, 'Google Pixel 10 Pro XL', 810, 'Google', 'images/Google Pixel 10 Pro XL.jpg'),
    new Product(4, 'Samsung S26 Ultra', 1599, 'Samsung', 'images/sam s26 ultra.jpg'),
    new Product(5, 'Samsung Z Fold8 Ultra', 1949, 'Samsung', 'images/sam z flod8 ultra.jpg'),
    new Product(6, 'Motorola Edge 70 Fusion', 749, 'Motorola', 'images/Motorola Edge 70 Fusion.jpg'),
    new Product(7, 'OPPO Find X9 Ultra', 2095, 'OPPO', 'images/OPPO Find X9 Ultra.jpg'),
    new Product(8, 'OPPO RENO 16', 700, 'OPPO', 'images/OPPO RENO 16.jpg'),
    new Product(9, 'Xiaomi 17 Ultra', 1150, 'Xiaomi', 'images/Xiaomi 17 Ultra.jpg'),
];

// ------------------------------------------------

function renderProducts(productList) {
    const productsRow = document.getElementById('products-row');
    if (!productsRow) return;

    productsRow.innerHTML = '';

    productList.forEach(product => {
        const productCard = `
            <div class="col-md-4 mb-4">
                <div class="card">
                    <img src="${product.image}" class="card-img-top" alt="${product.name}">
                    <div class="card-body">
                        <h5 class="card-title">${product.name}</h5>
                        <p class="card-text">Price: $${product.price}</p>
                        <p class="card-text">Category: ${product.category}</p>
                        <div class="action-container">
                            <i class="fas fa-heart ${product.isFavorite ? 'active' : ''}" onclick="toggleFavorite(${product.id})"></i>
                            <button class="btn ${product.isInCart ? 'btn-outline-danger active' : 'btn-primary'}" onclick="toggleCart(${product.id})">
                                ${product.isInCart ? 'Remove from Cart' : 'Add to Cart'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>`;
        productsRow.insertAdjacentHTML('beforeend', productCard);
    });
}

// ------------------------------------------------

function searchProducts() {
    const searchTypeEl = document.getElementById('searchType');
    const searchBoxEl = document.getElementById('searchBox');
    if (!searchTypeEl || !searchBoxEl) return;

    const searchType = searchTypeEl.value;
    const searchText = searchBoxEl.value.toLowerCase();

    const filteredProducts = products.filter(product => {
        if (searchType === 'name') {
            return product.name.toLowerCase().includes(searchText);
        } else if (searchType === 'category') {
            return product.category.toLowerCase().includes(searchText);
        }
        return false;
    });

    renderProducts(filteredProducts);
}

// ------------------------------------------------

function redirectTo(url) {
    window.location.href = url;
}

// ------------------------------------------------

let loggedIn = false;

function register() {
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    if (!firstName || !lastName || !email || !password) {
        alert('Please fill in all fields.');
        return;
    }

    const users = JSON.parse(localStorage.getItem('users')) || {};
    users[email] = { password, firstName, lastName };
    localStorage.setItem('users', JSON.stringify(users));
    alert('Account created successfully!');
    window.location.href = 'login.html';
}

// ------------------------------------------------

function login() {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const users = JSON.parse(localStorage.getItem('users')) || {};

    if (users[email] && users[email].password === password) {
        localStorage.setItem('loggedInUser', JSON.stringify(users[email]));
        loggedIn = true;
        localStorage.setItem('loggedIn', JSON.stringify(true));
        window.location.href = 'index.html';
    } else {
        alert('Invalid email or password.');
    }
}

// ------------------------------------------------

function logout() {
    localStorage.removeItem('loggedInUser');
    localStorage.removeItem('loggedIn');
    localStorage.removeItem('cart');
    localStorage.removeItem('favorites');
    loggedIn = false;
    window.location.href = 'index.html';
}

// ------------------------------------------------

function updateNavbarUI(isUserLoggedIn, user) {
    const guestControls = document.getElementById('guestControls');
    const authControls = document.getElementById('authControls');
    const usernameDisplay = document.getElementById('usernameDisplay');

    if (usernameDisplay) {
        usernameDisplay.textContent = (isUserLoggedIn && user) ? `Hello, ${user.firstName}` : '';
    }

    if (!guestControls || !authControls) return;

    if (isUserLoggedIn && user) {
        guestControls.classList.add('d-none');
        authControls.classList.remove('d-none');
        authControls.classList.add('d-flex');
    } else {
        authControls.classList.add('d-none');
        authControls.classList.remove('d-flex');
        guestControls.classList.remove('d-none');
    }
}

// ------------------------------------------------

function toggleCart(productId) {
    const isLoggedIn = JSON.parse(localStorage.getItem('loggedIn'));

    if (!isLoggedIn) {
        redirectTo('login.html');
        return;
    }

    const product = products.find(p => p.id === productId);
    if (!product) return;

    if (product.isInCart) {
        product.isInCart = false;
        product.quantity = 0;
    } else {
        product.isInCart = true;
        product.quantity = 1;
    }

    saveCartAndFavorites();
    updateCartDropdown();
    updateCartCount();
    renderProducts(products);
}

function toggleFavorite(productId) {
    const isLoggedIn = JSON.parse(localStorage.getItem('loggedIn'));

    if (!isLoggedIn) {
        redirectTo('login.html');
        return;
    }

    const product = products.find(p => p.id === productId);
    if (!product) return;

    if (product.isFavorite) {
        removeFavorite(productId);
    } else {
        product.isFavorite = true;
        saveCartAndFavorites();
        const productCardHeart = document.querySelector(`.fa-heart[onclick="toggleFavorite(${productId})"]`);
        if (productCardHeart) {
            productCardHeart.classList.add('active');
        }
    }

    renderProducts(products);
    if (window.location.href.includes('cart.html')) {
        renderFavoriteItems();
    }
}

function toggleCartDropdown(e) {
    if (e) e.preventDefault();
    const cartDropdownMenu = document.getElementById('cartDropdownMenu');
    if (cartDropdownMenu) {
        cartDropdownMenu.classList.toggle('show');
    }
}

// ------------------------------------------------

function updateCartCount() {
    const cartCountEl = document.getElementById('cartCount');
    if (!cartCountEl) return;

    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartCountEl.textContent = totalItems;
}

function updateCartDropdown() {
    const cartDropdownItems = document.getElementById('cartDropdownItems');
    if (!cartDropdownItems) return;

    const cartItems = products.filter(product => product.isInCart);
    cartDropdownItems.innerHTML = '';

    if (cartItems.length === 0) {
        cartDropdownItems.innerHTML = '<p style="text-align: center; margin: 10px 0;">Your cart is empty.</p>';
    } else {
        cartItems.forEach(item => {
            const cartItem = `
                <div class="cart-item_dd justify-content-between align-items-center mb-2 p-2"> 
                    <div class="ml-2 d-flex justify-content-between">
                        <h6 class="mb-0">${item.name}</h6>
                        <p class="mb-0 ml-2">Price: $<span id="itemPrice${item.id}">${item.price * item.quantity}</span></p>                  
                    </div>
                    <div class="d-flex align-items-center mt-1">
                        <button class="btn btn-sm btn-outline-secondary" onclick="decreaseQuantity(${item.id})">-</button>
                        <span id="itemQuantity${item.id}" class="mx-2">${item.quantity}</span>
                        <button class="btn btn-sm btn-outline-secondary" onclick="increaseQuantity(${item.id})">+</button>
                    </div>
                </div>`;
            cartDropdownItems.insertAdjacentHTML('beforeend', cartItem);
        });
    }
    updateCartCount();
}

// ------------------------------------------------

function increaseQuantity(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    product.quantity++;
    saveCartAndFavorites();
    updateCartDropdown();
    renderCartItems();
    updateTotalPrice();
}

function decreaseQuantity(productId) {
    const product = products.find(p => p.id === productId);
    if (!product || !product.isInCart) return;

    product.quantity--;
    if (product.quantity <= 0) {
        product.isInCart = false;
        product.quantity = 0;
    }

    saveCartAndFavorites();
    updateCartDropdown();
    renderProducts(products);
    renderCartItems();
    updateTotalPrice();
}

// ------------------------------------------------

function saveCartAndFavorites() {
    const cart = products.filter(product => product.isInCart);
    const favorites = products.filter(product => product.isFavorite);
    localStorage.setItem('cart', JSON.stringify(cart));
    localStorage.setItem('favorites', JSON.stringify(favorites));
}

function loadCartAndFavorites() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const favorites = JSON.parse(localStorage.getItem('favorites')) || [];

    products.forEach(product => {
        const cartProduct = cart.find(p => p.id === product.id);
        const favoriteProduct = favorites.find(p => p.id === product.id);

        if (cartProduct) {
            product.isInCart = true;
            product.quantity = cartProduct.quantity;
        } else {
            product.isInCart = false;
            product.quantity = 0;
        }
        product.isFavorite = Boolean(favoriteProduct);
    });
}

// ------------------------------------------------

function renderCartItems() {
    const cartItemsContainer = document.getElementById('cart-items');
    if (!cartItemsContainer) return;

    const cartItems = JSON.parse(localStorage.getItem('cart')) || [];
    cartItemsContainer.innerHTML = '';

    if (cartItems.length === 0) {
        cartItemsContainer.innerHTML = '<div class="col-12"><p style="text-align: center;">Your cart is empty.</p></div>';
        updateTotalPrice();
        return;
    }

    const cartItemsHtml = cartItems.map(item => `
        <div class="col-md-6 mb-4">
            <div class="card d-flex flex-row align-items-center" data-product-id="${item.id}">
                <img src="${item.image}" class="card-img-left" alt="${item.name}" style="width: 100px; height: auto;">
                <div class="card-body">
                    <h5 class="card-title">${item.name}</h5>
                    <p class="card-text">Category: ${item.category}</p>
                    <p class="card-text">Price: $${item.price * item.quantity}</p>
                    <div class="d-flex align-items-center">
                        <button class="btn btn-sm btn-outline-secondary" onclick="decreaseQuantity(${item.id})">-</button>
                        <span id="itemQuantity${item.id}" class="mx-2">${item.quantity}</span>
                        <button class="btn btn-sm btn-outline-secondary" onclick="increaseQuantity(${item.id})">+</button>
                        <button class="btn btn-danger ml-5" onclick="removeFromCart(${item.id})">Remove from Cart</button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');

    cartItemsContainer.innerHTML = cartItemsHtml;
    updateTotalPrice();
}

function renderFavoriteItems() {
    const favoriteItemsContainer = document.getElementById('favorite-items');
    if (!favoriteItemsContainer) return;

    const favorites = JSON.parse(localStorage.getItem('favorites')) || [];
    favoriteItemsContainer.innerHTML = '';

    if (favorites.length === 0) {
        favoriteItemsContainer.innerHTML = '<p class="text-center">You have no favorite items.</p>';
        return;
    }

    const favoriteItemsHtml = favorites.map(item => `
        <div class="card card_fav" data-product-id="${item.id}">
            <img src="${item.image}" class="card-img-top" alt="${item.name}">
            <div class="card-body">
                <h5 class="card-title">${item.name}</h5>
                <p class="card-text">Category: ${item.category}</p>
                <i class="fas fa-heart ${item.isFavorite ? 'active' : ''}" onclick="toggleFavorite(${item.id})"></i>
            </div>
        </div>
    `).join('');

    favoriteItemsContainer.innerHTML = favoriteItemsHtml;
}

// ------------------------------------------------

function updateTotalPrice() {
    const totalPriceEl = document.getElementById('totalPrice');
    if (!totalPriceEl) return;

    const totalPrice = products
        .filter(product => product.isInCart)
        .reduce((total, product) => total + product.price * product.quantity, 0);

    totalPriceEl.textContent = totalPrice.toFixed(2);
}

// ------------------------------------------------

function removeFromCart(productId) {
    const product = products.find(p => p.id === productId);
    if (product) {
        product.isInCart = false;
        product.quantity = 0;
        saveCartAndFavorites();
        renderCartItems();
        updateCartDropdown();
        updateTotalPrice();
    }
}

function removeFavorite(productId) {
    const product = products.find(p => p.id === productId);
    if (product && product.isFavorite) {
        product.isFavorite = false;
        saveCartAndFavorites();

        const productCardHeart = document.querySelector(`.fa-heart[onclick="toggleFavorite(${productId})"]`);
        if (productCardHeart) {
            productCardHeart.classList.remove('active');
        }
        renderFavoriteItems();
    }
}

// ------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
    const loggedInUser = JSON.parse(localStorage.getItem('loggedInUser'));
    const isLoggedIn = JSON.parse(localStorage.getItem('loggedIn'));

    if (window.location.href.includes('cart.html') && (!loggedInUser || !isLoggedIn)) {
        window.location.href = 'login.html';
        return;
    }

    loggedIn = Boolean(loggedInUser && isLoggedIn);
    updateNavbarUI(loggedIn, loggedInUser);

    loadCartAndFavorites();
    renderProducts(products);
    renderCartItems();
    renderFavoriteItems();
    updateCartDropdown();
    updateCartCount();

    const cartIcon = document.getElementById('cartDropdown');
    if (cartIcon) {
        cartIcon.addEventListener('click', toggleCartDropdown);
    }
});