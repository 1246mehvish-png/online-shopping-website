/* ============================================
   E-COMMERCE WEBSITE - MAIN JAVASCRIPT
   ============================================ */

// ===== DOM Ready =====
document.addEventListener('DOMContentLoaded', () => {

    // ===== Initialize =====
    initHeader();
    initBackToTop();
    initThemeToggle();
    initMobileMenu();
    initSmoothScroll();
    initCountdownTimer();
    initNewsletter();
    initFAQ();
    initContactForm();
    initAuthForms();
    initDashboard();
    initProductDetails();
    initShopPage();
    initHomePage();

    // Update cart and wishlist counts
    cart.updateCartCount();
    wishlist.updateWishlistCount();
    auth.updateAuthUI();

    // Cart page
    if (document.getElementById('cartItemsContainer')) {
        cart.renderCartPage();
        cart.renderCartSummary();
    }

    // Wishlist page
    if (document.getElementById('wishlistContainer')) {
        wishlist.updateWishlistDisplay();
    }
});

// ===== Header =====
function initHeader() {
    const header = document.querySelector('.header');
    if (!header) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });
}

// ===== Mobile Menu =====
function initMobileMenu() {
    const toggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.nav');

    if (!toggle || !nav) return;

    toggle.addEventListener('click', () => {
        toggle.classList.toggle('active');
        nav.classList.toggle('open');
    });

    // Close menu on link click
    nav.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            toggle.classList.remove('active');
            nav.classList.remove('open');
        });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.header-inner')) {
            toggle.classList.remove('active');
            nav.classList.remove('open');
        }
    });
}

// ===== Back to Top =====
function initBackToTop() {
    const btn = document.querySelector('.back-to-top');
    if (!btn) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            btn.classList.add('show');
        } else {
            btn.classList.remove('show');
        }
    });

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ===== Theme Toggle =====
function initThemeToggle() {
    const toggle = document.querySelector('.theme-toggle');
    if (!toggle) return;

    // Check saved theme
    const savedTheme = localStorage.getItem('shopTheme') || 'light';
    if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        toggle.innerHTML = '<i class="fas fa-sun"></i>';
    }

    toggle.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        if (current === 'dark') {
            document.documentElement.removeAttribute('data-theme');
            localStorage.setItem('shopTheme', 'light');
            toggle.innerHTML = '<i class="fas fa-moon"></i>';
        } else {
            document.documentElement.setAttribute('data-theme', 'dark');
            localStorage.setItem('shopTheme', 'dark');
            toggle.innerHTML = '<i class="fas fa-sun"></i>';
        }
    });
}

// ===== Smooth Scroll =====
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const href = anchor.getAttribute('href');
            if (href === '#') return;
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });
}

// ===== Countdown Timer =====
function initCountdownTimer() {
    const timer = document.querySelector('.countdown-timer');
    if (!timer) return;

    // Set countdown to 24 hours from now
    const endTime = new Date();
    endTime.setHours(endTime.getHours() + 24);

    function updateTimer() {
        const now = new Date();
        const diff = endTime - now;

        if (diff <= 0) {
            // Reset for next day
            endTime.setHours(endTime.getHours() + 24);
            return;
        }

        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        document.getElementById('countdownHours').textContent = String(hours).padStart(2, '0');
        document.getElementById('countdownMinutes').textContent = String(minutes).padStart(2, '0');
        document.getElementById('countdownSeconds').textContent = String(seconds).padStart(2, '0');
    }

    updateTimer();
    setInterval(updateTimer, 1000);
}

// ===== Newsletter =====
function initNewsletter() {
    const form = document.querySelector('.newsletter-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('input');
        const email = input.value.trim();

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            cart.showNotification('Please enter a valid email address!', 'error');
            return;
        }

        cart.showNotification('Successfully subscribed to our newsletter!', 'success');
        input.value = '';
    });
}

// ===== FAQ Accordion =====
function initFAQ() {
    document.querySelectorAll('.faq-question').forEach(question => {
        question.addEventListener('click', () => {
            const item = question.closest('.faq-item');
            const isActive = item.classList.contains('active');

            // Close all
            document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('active'));

            // Toggle current
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });
}

// ===== Contact Form =====
function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('contactName')?.value.trim();
        const email = document.getElementById('contactEmail')?.value.trim();
        const subject = document.getElementById('contactSubject')?.value.trim();
        const message = document.getElementById('contactMessage')?.value.trim();

        if (!name || !email || !subject || !message) {
            cart.showNotification('Please fill in all fields!', 'error');
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            cart.showNotification('Please enter a valid email!', 'error');
            return;
        }

        cart.showNotification('Message sent successfully! We will get back to you soon.', 'success');
        form.reset();
    });
}

// ===== Auth Forms =====
function initAuthForms() {
    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value.trim();
            const password = document.getElementById('loginPassword').value;

            const result = auth.login(email, password);
            if (result.success) {
                cart.showNotification(result.message, 'success');
                setTimeout(() => {
                    window.location.href = '../index.html';
                }, 1000);
            } else {
                cart.showNotification(result.message, 'error');
            }
        });
    }

    // Register form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('regName').value.trim();
            const email = document.getElementById('regEmail').value.trim();
            const password = document.getElementById('regPassword').value;
            const confirm = document.getElementById('regConfirmPassword')?.value;

            if (password !== confirm) {
                cart.showNotification('Passwords do not match!', 'error');
                return;
            }

            const result = auth.register(name, email, password);
            if (result.success) {
                cart.showNotification(result.message, 'success');
                setTimeout(() => {
                    window.location.href = '../index.html';
                }, 1000);
            } else {
                cart.showNotification(result.message, 'error');
            }
        });
    }

    // Forgot password form
    const forgotForm = document.getElementById('forgotForm');
    if (forgotForm) {
        forgotForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('forgotEmail').value.trim();
            if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                cart.showNotification('Please enter a valid email!', 'error');
                return;
            }
            cart.showNotification('Password reset link sent to your email!', 'success');
        });
    }

    // Reset password form
    const resetForm = document.getElementById('resetForm');
    if (resetForm) {
        resetForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const password = document.getElementById('resetPassword').value;
            const confirm = document.getElementById('resetConfirmPassword').value;

            if (password.length < 6) {
                cart.showNotification('Password must be at least 6 characters!', 'error');
                return;
            }

            if (password !== confirm) {
                cart.showNotification('Passwords do not match!', 'error');
                return;
            }

            cart.showNotification('Password reset successfully!', 'success');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
        });
    }

    // Toggle password visibility
    document.querySelectorAll('.toggle-password').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = btn.parentElement.querySelector('input');
            const type = input.type === 'password' ? 'text' : 'password';
            input.type = type;
            btn.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
        });
    });
}

// ===== Dashboard =====
function initDashboard() {
    if (!document.getElementById('dashboardContent')) return;

    if (!auth.isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }

    // Load user info
    const user = auth.currentUser;
    document.getElementById('dashUserName').textContent = user.name;
    document.getElementById('dashUserEmail').textContent = user.email;
    document.getElementById('dashUserAvatar').textContent = user.name.charAt(0).toUpperCase();

    // Load orders
    const orders = auth.getOrders();
    document.getElementById('orderCount').textContent = orders.length;
    document.getElementById('wishlistCount').textContent = wishlist.getCount();

    // Calculate total spent
    const totalSpent = orders.reduce((sum, order) => sum + (order.total || 0), 0);
    document.getElementById('totalSpent').textContent = '$' + totalSpent.toFixed(2);

    // Render orders
    const ordersContainer = document.getElementById('ordersList');
    if (ordersContainer) {
        if (orders.length === 0) {
            ordersContainer.innerHTML = `
        <div class="empty-state">
          <div class="icon"><i class="fas fa-shopping-bag"></i></div>
          <h3>No Orders Yet</h3>
          <p>Start shopping to see your orders here!</p>
          <a href="../index.html" class="btn btn-primary">Start Shopping</a>
        </div>
      `;
        } else {
            ordersContainer.innerHTML = orders.slice().reverse().map(order => `
        <div style="padding:20px;border:1px solid var(--gray-200);border-radius:var(--radius-md);margin-bottom:15px">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:15px">
            <div>
              <p style="font-size:0.85rem;color:var(--text-secondary)">Order ID</p>
              <p style="font-weight:600;color:var(--primary)">${order.id}</p>
            </div>
            <div style="text-align:right">
              <p style="font-size:0.85rem;color:var(--text-secondary)">Date</p>
              <p style="font-weight:600">${new Date(order.date).toLocaleDateString()}</p>
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
            <span class="badge badge-success" style="background:var(--success);color:white">${order.status}</span>
            <span style="font-weight:700;font-size:1.1rem;color:var(--primary)">$${order.total.toFixed(2)}</span>
          </div>
          <div style="margin-top:10px;font-size:0.85rem;color:var(--text-secondary)">
            ${order.items.map(item => `${item.name} × ${item.quantity}`).join(', ')}
          </div>
        </div>
      `).join('');
        }
    }

    // Profile form
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        document.getElementById('profileName').value = user.name || '';
        document.getElementById('profileEmail').value = user.email || '';
        document.getElementById('profilePhone').value = user.phone || '';

        profileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('profileName').value.trim();
            const phone = document.getElementById('profilePhone').value.trim();

            if (auth.updateProfile({ name, phone })) {
                cart.showNotification('Profile updated successfully!', 'success');
                document.getElementById('dashUserName').textContent = name;
            }
        });
    }

    // Password change form
    const passwordForm = document.getElementById('passwordForm');
    if (passwordForm) {
        passwordForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const current = document.getElementById('currentPassword').value;
            const newPass = document.getElementById('newPassword').value;
            const confirm = document.getElementById('confirmNewPassword').value;

            if (newPass !== confirm) {
                cart.showNotification('New passwords do not match!', 'error');
                return;
            }

            const result = auth.changePassword(current, newPass);
            if (result.success) {
                cart.showNotification(result.message, 'success');
                passwordForm.reset();
            } else {
                cart.showNotification(result.message, 'error');
            }
        });
    }

    // Logout
    document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
        e.preventDefault();
        auth.logout();
    });

    // Dashboard navigation
    document.querySelectorAll('.dashboard-nav a[data-section]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.dataset.section;

            document.querySelectorAll('.dashboard-nav a').forEach(a => a.classList.remove('active'));
            link.classList.add('active');

            document.querySelectorAll('.dashboard-section').forEach(s => s.style.display = 'none');
            document.getElementById(section)?.style.display = 'block';
        });
    });
}

// ===== Product Details =====
function initProductDetails() {
    const container = document.getElementById('productDetailsContainer');
    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    const productId = parseInt(params.get('id'));
    const product = products.find(p => p.id === productId);

    if (!product) {
        container.innerHTML = `
      <div class="empty-state">
        <div class="icon"><i class="fas fa-exclamation-circle"></i></div>
        <h3>Product Not Found</h3>
        <p>The product you're looking for doesn't exist.</p>
        <a href="../index.html" class="btn btn-primary">Back to Home</a>
      </div>
    `;
        return;
    }

    // Update breadcrumb
    document.getElementById('breadcrumbProduct')?.textContent = product.name;

    // Render product details
    container.innerHTML = `
    <div class="product-details-grid">
      <div class="product-gallery">
        <div class="main-image" id="mainImage">
          <div class="product-placeholder"><i class="fas ${product.icon}" style="font-size:8rem;color:var(--primary)"></i></div>
        </div>
        <div class="gallery-thumbs">
          ${product.images.map((img, i) => `
            <div class="gallery-thumb ${i === 0 ? 'active' : ''}" data-index="${i}">
              <div class="product-placeholder"><i class="fas ${product.icon}" style="font-size:1.5rem;color:var(--primary)"></i></div>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="product-info-details">
        <p class="product-category" style="color:var(--primary);font-weight:600;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px">${product.category}</p>
        <h1 class="product-name">${product.name}</h1>
        <div class="product-rating">
          <div class="stars">${'<i class="fas fa-star"></i>'.repeat(Math.floor(product.rating))}${product.rating % 1 >= 0.5 ? '<i class="fas fa-star-half-alt"></i>' : ''}</div>
          <span class="reviews">${product.rating} (${product.reviews.toLocaleString()} reviews)</span>
        </div>
        <div class="product-price">
          <span class="current">$${product.price.toFixed(2)}</span>
          <span class="original">$${product.originalPrice.toFixed(2)}</span>
          <span class="discount">Save ${product.discount}%</span>
        </div>
        <p class="product-description">${product.description}</p>
        <div class="product-specs">
          <h4>Key Features</h4>
          <ul>
            ${product.features.map(f => `<li><i class="fas fa-check-circle"></i> ${f}</li>`).join('')}
          </ul>
        </div>
        <div class="product-specs">
          <h4>Specifications</h4>
          <ul>
            ${Object.entries(product.specs).map(([key, val]) => `
              <li><strong>${key}:</strong> ${val}</li>
            `).join('')}
          </ul>
        </div>
        <div class="product-stock ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}" style="font-size:1rem;margin-bottom:20px">
          <i class="fas ${product.stock > 0 ? 'fa-check-circle' : 'fa-times-circle'}"></i>
          ${product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}
        </div>
        <div class="product-actions">
          <button class="btn btn-primary btn-lg" onclick="cart.addItem(${product.id})" ${product.stock === 0 ? 'disabled' : ''}>
            <i class="fas fa-shopping-cart"></i> Add to Cart
          </button>
          <button class="btn btn-outline btn-lg wishlist-btn ${wishlist.isInWishlist(product.id) ? 'wishlisted' : ''}" onclick="wishlist.toggleItem(${product.id})">
            <i class="${wishlist.isInWishlist(product.id) ? 'fas' : 'far'} fa-heart"></i> Wishlist
          </button>
        </div>
      </div>
    </div>
    <div id="relatedProducts">
      <h2 class="section-title" style="text-align:left;margin-bottom:30px">Related Products</h2>
      <div class="products-grid" id="relatedProductsGrid"></div>
    </div>
  `;

    // Gallery thumb click
    container.querySelectorAll('.gallery-thumb').forEach(thumb => {
        thumb.addEventListener('click', () => {
            container.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
            thumb.classList.add('active');
        });
    });

    // Related products
    const related = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 4);
    const relatedGrid = document.getElementById('relatedProductsGrid');
    if (relatedGrid) {
        relatedGrid.innerHTML = related.map(p => `
      <div class="product-card">
        <div class="product-image">
          <div class="product-placeholder"><i class="fas ${p.icon}" style="font-size:4rem;color:var(--primary)"></i></div>
          ${p.badge ? `<div class="product-badges"><span class="badge badge-${p.badgeType}">${p.badge}</span></div>` : ''}
        </div>
        <div class="product-info">
          <p class="product-category">${p.category}</p>
          <h3 class="product-name">${p.name}</h3>
          <div class="product-price">
            <span class="current">$${p.price.toFixed(2)}</span>
            <span class="original">$${p.originalPrice.toFixed(2)}</span>
          </div>
          <button class="add-to-cart-btn" onclick="window.location.href='product-details.html?id=${p.id}'">
            <i class="fas fa-eye"></i> View Details
          </button>
        </div>
      </div>
    `).join('');
    }
}

// ===== Shop Page =====
function initShopPage() {
    if (!document.getElementById('productsGrid')) return;

    // Get URL params
    const params = new URLSearchParams(window.location.search);
    const category = params.get('category');
    if (category) {
        searchFilter.selectedCategory = category;
        // Activate the correct filter tab
        document.querySelectorAll('.filter-tab').forEach(tab => {
            if (tab.dataset.category === category) {
                tab.classList.add('active');
            }
        });
    }

    searchFilter.setupSearchListener();
    searchFilter.setupFilterListeners();
    searchFilter.renderProducts();
}

// ===== Home Page =====
function initHomePage() {
    if (!document.getElementById('featuredProducts')) return;

    // Featured products
    const featured = products.filter(p => p.badge === 'Best Seller').slice(0, 8);
    renderProductGrid('featuredProducts', featured);

    // New arrivals
    const newArrivals = products.filter(p => p.badge === 'New').slice(0, 4);
    renderProductGrid('newArrivals', newArrivals);

    // Best selling
    const bestSelling = products.filter(p => p.badge === 'Best Seller' || p.badge === 'Hot').slice(0, 4);
    renderProductGrid('bestSelling', bestSelling);

    // Flash sale products
    const flashSale = products.filter(p => p.discount >= 35).slice(0, 4);
    renderProductGrid('flashSaleProducts', flashSale);

    // Categories
    renderCategories();

    // Testimonials
    renderTestimonials();

    // Category tabs
    searchFilter.setupFilterListeners();
    searchFilter.setupCategoryCards();
    searchFilter.setupSearchListener();
}

function renderProductGrid(containerId, productsList) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = productsList.map(product => `
    <div class="product-card">
      <div class="product-image">
        <div class="product-placeholder"><i class="fas ${product.icon}" style="font-size:4rem;color:var(--primary)"></i></div>
        ${product.badge ? `<div class="product-badges"><span class="badge badge-${product.badgeType}">${product.badge}</span></div>` : ''}
        <div class="product-actions">
          <button class="product-action-btn wishlist-btn ${wishlist.isInWishlist(product.id) ? 'wishlisted' : ''}" data-id="${product.id}" onclick="wishlist.toggleItem(${product.id})">
            <i class="${wishlist.isInWishlist(product.id) ? 'fas' : 'far'} fa-heart"></i>
          </button>
          <button class="product-action-btn" onclick="window.location.href='pages/product-details.html?id=${product.id}'">
            <i class="fas fa-eye"></i>
          </button>
        </div>
      </div>
      <div class="product-info">
        <p class="product-category">${product.category}</p>
        <h3 class="product-name">${product.name}</h3>
        <div class="product-rating">
          <div class="stars">${'<i class="fas fa-star"></i>'.repeat(Math.floor(product.rating))}${product.rating % 1 >= 0.5 ? '<i class="fas fa-star-half-alt"></i>' : ''}</div>
          <span class="count">(${product.reviews})</span>
        </div>
        <div class="product-price">
          <span class="current">$${product.price.toFixed(2)}</span>
          <span class="original">$${product.originalPrice.toFixed(2)}</span>
          <span class="discount">-${product.discount}%</span>
        </div>
        <div class="product-stock ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}">
          <i class="fas ${product.stock > 0 ? 'fa-check-circle' : 'fa-times-circle'}"></i>
          ${product.stock > 0 ? 'In Stock' : 'Out of Stock'}
        </div>
        <button class="add-to-cart-btn" onclick="cart.addItem(${product.id})" ${product.stock === 0 ? 'disabled' : ''}>
          <i class="fas fa-shopping-cart"></i> ${product.stock > 0 ? 'Add to Cart' : 'Sold Out'}
        </button>
      </div>
    </div>
  `).join('');
}

function renderCategories() {
    const container = document.getElementById('categoriesGrid');
    if (!container) return;

    container.innerHTML = categories.map(cat => `
    <div class="category-card" data-category="${cat.name}">
      <div class="icon"><i class="fas ${cat.icon}"></i></div>
      <h4>${cat.name}</h4>
      <p>${cat.count} Products</p>
    </div>
  `).join('');
}

function renderTestimonials() {
    const container = document.getElementById('testimonialsGrid');
    if (!container) return;

    container.innerHTML = testimonials.map(t => `
    <div class="testimonial-card">
      <div class="stars">${'<i class="fas fa-star"></i>'.repeat(t.rating)}</div>
      <p>"${t.text}"</p>
      <div class="user">
        <div class="avatar">${t.avatar}</div>
        <div class="info">
          <h4>${t.name}</h4>
          <p>${t.role}</p>
        </div>
      </div>
    </div>
  `).join('');
}