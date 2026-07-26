/* ============================================
   E-COMMERCE WEBSITE - CART FUNCTIONALITY
   ============================================ */

class ShoppingCart {
    constructor() {
        this.items = this.loadCart();
        this.couponCode = null;
        this.couponDiscount = 0;
        this.shippingMethod = 'standard';
    }

    loadCart() {
        try {
            const saved = localStorage.getItem('shopCart');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    }

    saveCart() {
        localStorage.setItem('shopCart', JSON.stringify(this.items));
        this.updateCartCount();
        this.updateCartDisplay();
    }

    addItem(productId, quantity = 1) {
        const product = products.find(p => p.id === productId);
        if (!product) return false;

        const existing = this.items.find(item => item.id === productId);
        if (existing) {
            existing.quantity += quantity;
        } else {
            this.items.push({
                id: product.id,
                name: product.name,
                price: product.price,
                originalPrice: product.originalPrice,
                image: product.icon,
                category: product.category,
                quantity: quantity,
                stock: product.stock
            });
        }

        this.saveCart();
        this.showNotification(`${product.name} added to cart!`, 'success');
        return true;
    }

    removeItem(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveCart();
    }

    updateQuantity(productId, quantity) {
        const item = this.items.find(item => item.id === productId);
        if (!item) return;

        if (quantity <= 0) {
            this.removeItem(productId);
            return;
        }

        item.quantity = Math.min(quantity, item.stock);
        this.saveCart();
    }

    getSubtotal() {
        return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }

    getDiscount() {
        if (!this.couponCode) return 0;
        const coupon = coupons[this.couponCode];
        if (!coupon) return 0;

        const subtotal = this.getSubtotal();
        if (subtotal < coupon.minAmount) return 0;

        if (coupon.type === 'percent') {
            return subtotal * (coupon.discount / 100);
        } else {
            return coupon.discount;
        }
    }

    getTax() {
        return (this.getSubtotal() - this.getDiscount()) * taxRate;
    }

    getShipping() {
        const subtotal = this.getSubtotal();
        if (subtotal >= freeShippingThreshold) return 0;
        return shippingRates[this.shippingMethod] || shippingRates.standard;
    }

    getTotal() {
        return this.getSubtotal() - this.getDiscount() + this.getTax() + this.getShipping();
    }

    getItemCount() {
        return this.items.reduce((sum, item) => sum + item.quantity, 0);
    }

    applyCoupon(code) {
        const coupon = coupons[code.toUpperCase()];
        if (!coupon) {
            this.showNotification('Invalid coupon code!', 'error');
            return false;
        }

        const subtotal = this.getSubtotal();
        if (subtotal < coupon.minAmount) {
            this.showNotification(`Minimum order amount of $${coupon.minAmount} required!`, 'warning');
            return false;
        }

        this.couponCode = code.toUpperCase();
        this.saveCart();
        this.showNotification('Coupon applied successfully!', 'success');
        return true;
    }

    clearCart() {
        this.items = [];
        this.couponCode = null;
        this.couponDiscount = 0;
        this.saveCart();
    }

    updateCartCount() {
        const count = this.getItemCount();
        document.querySelectorAll('.cart-count').forEach(el => {
            el.textContent = count;
            el.style.display = count > 0 ? 'flex' : 'none';
        });
    }

    updateCartDisplay() {
        // Update cart page if we're on it
        if (document.getElementById('cartItemsContainer')) {
            this.renderCartPage();
        }
        // Update cart summary if present
        if (document.getElementById('cartSummary')) {
            this.renderCartSummary();
        }
        // Update checkout summary if present
        if (document.getElementById('orderSummary')) {
            this.renderOrderSummary();
        }
    }

    renderCartPage() {
        const container = document.getElementById('cartItemsContainer');
        const emptyCart = document.getElementById('emptyCart');
        const cartContent = document.getElementById('cartContent');

        if (!container) return;

        if (this.items.length === 0) {
            emptyCart.style.display = 'block';
            cartContent.style.display = 'none';
            return;
        }

        emptyCart.style.display = 'none';
        cartContent.style.display = 'block';

        container.innerHTML = this.items.map(item => `
      <div class="cart-item" data-id="${item.id}">
        <div class="item-image">
          <div class="product-placeholder"><i class="fas ${item.image}"></i></div>
        </div>
        <div class="item-details">
          <h4>${item.name}</h4>
          <p class="item-category">${item.category}</p>
          <p class="item-price">$${item.price.toFixed(2)}</p>
        </div>
        <div class="item-actions">
          <div class="quantity-control">
            <button class="qty-decrease" data-id="${item.id}">−</button>
            <input type="number" class="qty-input" value="${item.quantity}" min="1" max="${item.stock}" data-id="${item.id}">
            <button class="qty-increase" data-id="${item.id}">+</button>
          </div>
          <p style="font-weight:600;color:var(--primary)">$${(item.price * item.quantity).toFixed(2)}</p>
          <button class="remove-btn" data-id="${item.id}"><i class="fas fa-trash"></i> Remove</button>
        </div>
      </div>
    `).join('');

        // Attach event listeners
        container.querySelectorAll('.qty-decrease').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                const item = this.items.find(i => i.id === id);
                if (item) this.updateQuantity(id, item.quantity - 1);
            });
        });

        container.querySelectorAll('.qty-increase').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                const item = this.items.find(i => i.id === id);
                if (item) this.updateQuantity(id, item.quantity + 1);
            });
        });

        container.querySelectorAll('.qty-input').forEach(input => {
            input.addEventListener('change', () => {
                const id = parseInt(input.dataset.id);
                const val = parseInt(input.value);
                if (val > 0) this.updateQuantity(id, val);
            });
        });

        container.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                this.removeItem(id);
                this.showNotification('Item removed from cart', 'info');
            });
        });
    }

    renderCartSummary() {
        const summary = document.getElementById('cartSummary');
        if (!summary) return;

        const subtotal = this.getSubtotal();
        const discount = this.getDiscount();
        const tax = this.getTax();
        const shipping = this.getShipping();
        const total = this.getTotal();

        summary.innerHTML = `
      <h3>Order Summary</h3>
      <div class="summary-row">
        <span>Subtotal (${this.getItemCount()} items)</span>
        <span>$${subtotal.toFixed(2)}</span>
      </div>
      ${discount > 0 ? `
      <div class="summary-row" style="color:var(--success)">
        <span>Discount ${this.couponCode ? '(' + this.couponCode + ')' : ''}</span>
        <span>-$${discount.toFixed(2)}</span>
      </div>` : ''}
      <div class="summary-row">
        <span>Tax (8%)</span>
        <span>$${tax.toFixed(2)}</span>
      </div>
      <div class="summary-row">
        <span>Shipping</span>
        <span>${shipping === 0 ? '<span style="color:var(--success)">FREE</span>' : '$' + shipping.toFixed(2)}</span>
      </div>
      <div class="summary-row total">
        <span>Total</span>
        <span class="amount">$${total.toFixed(2)}</span>
      </div>
      <div class="coupon-input">
        <input type="text" id="couponInput" placeholder="Enter coupon code" value="${this.couponCode || ''}">
        <button class="btn btn-primary btn-sm" id="applyCouponBtn">Apply</button>
      </div>
      <button class="checkout-btn" id="proceedCheckout">Proceed to Checkout <i class="fas fa-arrow-right"></i></button>
    `;

        document.getElementById('applyCouponBtn')?.addEventListener('click', () => {
            const code = document.getElementById('couponInput').value.trim();
            if (code) this.applyCoupon(code);
        });

        document.getElementById('proceedCheckout')?.addEventListener('click', () => {
            if (this.items.length === 0) {
                this.showNotification('Your cart is empty!', 'warning');
                return;
            }
            window.location.href = 'pages/checkout.html';
        });
    }

    renderOrderSummary() {
        const summary = document.getElementById('orderSummary');
        if (!summary) return;

        const subtotal = this.getSubtotal();
        const discount = this.getDiscount();
        const tax = this.getTax();
        const shipping = this.getShipping();
        const total = this.getTotal();

        summary.innerHTML = `
      <h3>Order Summary</h3>
      ${this.items.map(item => `
        <div style="display:flex;justify-content:space-between;padding:8px 0;font-size:0.9rem;border-bottom:1px solid var(--gray-100)">
          <span>${item.name} × ${item.quantity}</span>
          <span style="font-weight:600">$${(item.price * item.quantity).toFixed(2)}</span>
        </div>
      `).join('')}
      <div style="margin-top:15px">
        <div class="summary-row"><span>Subtotal</span><span>$${subtotal.toFixed(2)}</span></div>
        ${discount > 0 ? `<div class="summary-row" style="color:var(--success)"><span>Discount</span><span>-$${discount.toFixed(2)}</span></div>` : ''}
        <div class="summary-row"><span>Tax</span><span>$${tax.toFixed(2)}</span></div>
        <div class="summary-row"><span>Shipping</span><span>${shipping === 0 ? 'FREE' : '$' + shipping.toFixed(2)}</span></div>
        <div class="summary-row total"><span>Total</span><span class="amount">$${total.toFixed(2)}</span></div>
      </div>
    `;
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

// Initialize cart globally
const cart = new ShoppingCart();