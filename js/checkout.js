/* ============================================
   E-COMMERCE WEBSITE - CHECKOUT FUNCTIONALITY
   ============================================ */

class Checkout {
    constructor() {
        this.currentStep = 1;
        this.formData = {};
    }

    init() {
        this.setupPaymentMethods();
        this.setupFormValidation();
        this.setupPlaceOrder();
        this.updateOrderSummary();
    }

    setupPaymentMethods() {
        document.querySelectorAll('.payment-method').forEach(method => {
            method.addEventListener('click', () => {
                document.querySelectorAll('.payment-method').forEach(m => m.classList.remove('selected'));
                method.classList.add('selected');
                this.formData.paymentMethod = method.dataset.method;
            });
        });

        // Select first by default
        const first = document.querySelector('.payment-method');
        if (first) {
            first.classList.add('selected');
            this.formData.paymentMethod = first.dataset.method;
        }
    }

    setupFormValidation() {
        const form = document.getElementById('checkoutForm');
        if (!form) return;

        form.querySelectorAll('[required]').forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => {
                if (input.classList.contains('error')) {
                    this.validateField(input);
                }
            });
        });
    }

    validateField(input) {
        const errorEl = input.parentElement.querySelector('.error-message') ||
            input.closest('.form-group')?.querySelector('.error-message');

        if (!input.value.trim()) {
            input.classList.add('error');
            input.classList.remove('success');
            if (errorEl) {
                errorEl.textContent = 'This field is required';
                errorEl.classList.add('show');
            }
            return false;
        }

        if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value)) {
            input.classList.add('error');
            input.classList.remove('success');
            if (errorEl) {
                errorEl.textContent = 'Please enter a valid email';
                errorEl.classList.add('show');
            }
            return false;
        }

        if (input.type === 'tel' && input.value.length < 10) {
            input.classList.add('error');
            input.classList.remove('success');
            if (errorEl) {
                errorEl.textContent = 'Please enter a valid phone number';
                errorEl.classList.add('show');
            }
            return false;
        }

        input.classList.remove('error');
        input.classList.add('success');
        if (errorEl) {
            errorEl.classList.remove('show');
        }
        return true;
    }

    validateForm() {
        const form = document.getElementById('checkoutForm');
        if (!form) return false;

        let isValid = true;
        form.querySelectorAll('[required]').forEach(input => {
            if (!this.validateField(input)) {
                isValid = false;
            }
        });

        return isValid;
    }

    collectFormData() {
        const form = document.getElementById('checkoutForm');
        if (!form) return {};

        const data = new FormData(form);
        const formData = {};
        for (const [key, value] of data.entries()) {
            formData[key] = value;
        }
        formData.paymentMethod = this.formData.paymentMethod;
        return formData;
    }

    setupPlaceOrder() {
        const btn = document.getElementById('placeOrderBtn');
        if (!btn) return;

        btn.addEventListener('click', (e) => {
            e.preventDefault();

            if (!this.validateForm()) {
                cart.showNotification('Please fill in all required fields correctly!', 'error');
                return;
            }

            if (cart.items.length === 0) {
                cart.showNotification('Your cart is empty!', 'warning');
                return;
            }

            const formData = this.collectFormData();
            const order = {
                ...formData,
                items: [...cart.items],
                subtotal: cart.getSubtotal(),
                discount: cart.getDiscount(),
                tax: cart.getTax(),
                shipping: cart.getShipping(),
                total: cart.getTotal(),
                couponCode: cart.couponCode,
                status: 'Confirmed'
            };

            // Save order
            const orderId = auth.addOrder(order);
            if (orderId) {
                cart.clearCart();
                this.showOrderSuccess(orderId);
            } else {
                cart.showNotification('Please login to place an order!', 'warning');
            }
        });
    }

    showOrderSuccess(orderId) {
        const container = document.querySelector('.checkout-layout');
        if (!container) return;

        container.innerHTML = `
      <div class="order-success" style="grid-column:1/-1">
        <div class="success-icon"><i class="fas fa-check"></i></div>
        <h2>Order Placed Successfully! 🎉</h2>
        <p>Thank you for your purchase! Your order has been confirmed and will be processed shortly.</p>
        <div style="background:var(--bg-secondary);padding:20px;border-radius:var(--radius-md);margin-bottom:25px;display:inline-block">
          <p style="font-size:0.9rem;color:var(--text-secondary);margin-bottom:5px">Order ID</p>
          <p style="font-size:1.2rem;font-weight:700;color:var(--primary)">${orderId}</p>
        </div>
        <div style="display:flex;gap:15px;justify-content:center;flex-wrap:wrap">
          <a href="../index.html" class="btn btn-primary"><i class="fas fa-home"></i> Continue Shopping</a>
          <a href="dashboard.html" class="btn btn-secondary"><i class="fas fa-user"></i> View Orders</a>
        </div>
      </div>
    `;
    }

    updateOrderSummary() {
        cart.updateCartDisplay();
    }
}

// Initialize checkout when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('checkoutForm')) {
        const checkout = new Checkout();
        checkout.init();
    }
});