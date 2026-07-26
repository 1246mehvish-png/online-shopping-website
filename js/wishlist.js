/* ============================================
   E-COMMERCE WEBSITE - WISHLIST FUNCTIONALITY
   ============================================ */

class Wishlist {
    constructor() {
        this.items = this.loadWishlist();
    }

    loadWishlist() {
        try {
            const saved = localStorage.getItem('shopWishlist');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    }

    saveWishlist() {
        localStorage.setItem('shopWishlist', JSON.stringify(this.items));
        this.updateWishlistCount();
        this.updateWishlistDisplay();
    }

    addItem(productId) {
        const product = products.find(p => p.id === productId);
        if (!product) return false;

        if (this.items.includes(productId)) {
            this.showNotification(`${product.name} is already in your wishlist!`, 'info');
            return false;
        }

        this.items.push(productId);
        this.saveWishlist();
        this.showNotification(`${product.name} added to wishlist!`, 'success');
        this.updateWishlistButtons(productId, true);
        return true;
    }

    removeItem(productId) {
        this.items = this.items.filter(id => id !== productId);
        this.saveWishlist();
        const product = products.find(p => p.id === productId);
        if (product) {
            this.showNotification(`${product.name} removed from wishlist`, 'info');
        }
        this.updateWishlistButtons(productId, false);
    }

    toggleItem(productId) {
        if (this.items.includes(productId)) {
            this.removeItem(productId);
        } else {
            this.addItem(productId);
        }
    }

    isInWishlist(productId) {
        return this.items.includes(productId);
    }

    getWishlistProducts() {
        return products.filter(p => this.items.includes(p.id));
    }

    moveToCart(productId) {
        const product = products.find(p => p.id === productId);
        if (!product) return;

        cart.addItem(productId);
        this.removeItem(productId);
    }

    getCount() {
        return this.items.length;
    }

    updateWishlistCount() {
        const count = this.getCount();
        document.querySelectorAll('.wishlist-count').forEach(el => {
            el.textContent = count;
            el.style.display = count > 0 ? 'flex' : 'none';
        });
    }

    updateWishlistButtons(productId, isWishlisted) {
        document.querySelectorAll(`.wishlist-btn[data-id="${productId}"]`).forEach(btn => {
            btn.classList.toggle('wishlisted', isWishlisted);
            btn.innerHTML = isWishlisted ? '<i class="fas fa-heart"></i>' : '<i class="far fa-heart"></i>';
        });
    }

    updateWishlistDisplay() {
        const container = document.getElementById('wishlistContainer');
        if (!container) return;

        const wishlistProducts = this.getWishlistProducts();

        if (wishlistProducts.length === 0) {
            container.innerHTML = `
        <div class="empty-state">
          <div class="icon"><i class="far fa-heart"></i></div>
          <h3>Your Wishlist is Empty</h3>
          <p>Save your favorite products to your wishlist and shop them later!</p>
          <a href="../index.html" class="btn btn-primary">Start Shopping</a>
        </div>
      `;
            return;
        }

        container.innerHTML = wishlistProducts.map(product => `
      <div class="product-card">
        <div class="product-image">
          <div class="product-placeholder"><i class="fas ${product.icon}" style="font-size:4rem;color:var(--primary)"></i></div>
          ${product.badge ? `<div class="product-badges"><span class="badge badge-${product.badgeType}">${product.badge}</span></div>` : ''}
          <div class="product-actions">
            <button class="product-action-btn wishlist-btn wishlisted" data-id="${product.id}" onclick="wishlist.toggleItem(${product.id})">
              <i class="fas fa-heart"></i>
            </button>
            <button class="product-action-btn" onclick="window.location.href='../pages/product-details.html?id=${product.id}'">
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
          <button class="add-to-cart-btn" onclick="wishlist.moveToCart(${product.id})">
            <i class="fas fa-shopping-cart"></i> Move to Cart
          </button>
        </div>
      </div>
    `).join('');
    }

    showNotification(message, type = 'info') {
        const notif = document.createElement('div');
        notif.className = `notification ${type}`;
        notif.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-times-circle' : type === 'warning' ? 'fa-exclamation-triangle' : 'fa-info-circle'}"></i> ${message}`;
        document.body.appendChild(notif);
        requestAnimationFrame(() => notif.classList.add('show'));
        setTimeout(() => {
            notif.classList.remove('show');
            setTimeout(() => notif.remove(), 300);
        }, 3000);
    }
}

// Initialize wishlist globally
const wishlist = new Wishlist();