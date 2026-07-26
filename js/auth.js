/* ============================================
   E-COMMERCE WEBSITE - AUTHENTICATION
   ============================================ */

class Auth {
    constructor() {
        this.currentUser = this.loadUser();
        this.users = this.loadUsers();
    }

    loadUser() {
        try {
            const saved = localStorage.getItem('shopCurrentUser');
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    }

    loadUsers() {
        try {
            const saved = localStorage.getItem('shopUsers');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    }

    saveUsers() {
        localStorage.setItem('shopUsers', JSON.stringify(this.users));
    }

    saveCurrentUser(user) {
        this.currentUser = user;
        localStorage.setItem('shopCurrentUser', JSON.stringify(user));
        this.updateAuthUI();
    }

    register(name, email, password) {
        // Validation
        if (!name || !email || !password) {
            return { success: false, message: 'All fields are required!' };
        }

        if (password.length < 6) {
            return { success: false, message: 'Password must be at least 6 characters!' };
        }

        const existing = this.users.find(u => u.email === email);
        if (existing) {
            return { success: false, message: 'Email already registered!' };
        }

        const user = {
            id: Date.now(),
            name,
            email,
            password,
            phone: '',
            addresses: [],
            orders: [],
            createdAt: new Date().toISOString()
        };

        this.users.push(user);
        this.saveUsers();
        this.saveCurrentUser(user);

        return { success: true, message: 'Registration successful!' };
    }

    login(email, password) {
        if (!email || !password) {
            return { success: false, message: 'All fields are required!' };
        }

        const user = this.users.find(u => u.email === email && u.password === password);
        if (!user) {
            return { success: false, message: 'Invalid email or password!' };
        }

        this.saveCurrentUser(user);
        return { success: true, message: 'Login successful!' };
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('shopCurrentUser');
        this.updateAuthUI();
        window.location.href = '../index.html';
    }

    isLoggedIn() {
        return this.currentUser !== null;
    }

    updateProfile(data) {
        if (!this.currentUser) return false;

        const user = this.users.find(u => u.id === this.currentUser.id);
        if (!user) return false;

        Object.assign(user, data);
        Object.assign(this.currentUser, data);
        this.saveUsers();
        this.saveCurrentUser(this.currentUser);
        return true;
    }

    changePassword(oldPassword, newPassword) {
        if (!this.currentUser) return { success: false, message: 'Not logged in!' };

        const user = this.users.find(u => u.id === this.currentUser.id);
        if (!user) return { success: false, message: 'User not found!' };

        if (user.password !== oldPassword) {
            return { success: false, message: 'Current password is incorrect!' };
        }

        if (newPassword.length < 6) {
            return { success: false, message: 'New password must be at least 6 characters!' };
        }

        user.password = newPassword;
        this.currentUser.password = newPassword;
        this.saveUsers();
        this.saveCurrentUser(this.currentUser);
        return { success: true, message: 'Password changed successfully!' };
    }

    addOrder(order) {
        if (!this.currentUser) return false;

        const user = this.users.find(u => u.id === this.currentUser.id);
        if (!user) return false;

        order.id = 'ORD-' + Date.now();
        order.date = new Date().toISOString();
        user.orders.push(order);
        this.currentUser.orders.push(order);
        this.saveUsers();
        this.saveCurrentUser(this.currentUser);
        return order.id;
    }

    getOrders() {
        return this.currentUser?.orders || [];
    }

    updateAuthUI() {
        const isLoggedIn = this.isLoggedIn();
        const loginBtn = document.getElementById('loginBtn');
        const userMenu = document.getElementById('userMenu');
        const userName = document.getElementById('userName');
        const userAvatar = document.getElementById('userAvatar');

        if (loginBtn) loginBtn.style.display = isLoggedIn ? 'none' : 'flex';
        if (userMenu) userMenu.style.display = isLoggedIn ? 'flex' : 'none';
        if (userName && this.currentUser) userName.textContent = this.currentUser.name;
        if (userAvatar && this.currentUser) {
            userAvatar.textContent = this.currentUser.name.charAt(0).toUpperCase();
        }
    }

    validateForm(formId) {
        const form = document.getElementById(formId);
        if (!form) return true;

        let isValid = true;
        const inputs = form.querySelectorAll('[required]');

        inputs.forEach(input => {
            const errorEl = input.nextElementSibling?.classList.contains('error-message')
                ? input.nextElementSibling
                : input.parentElement.querySelector('.error-message');

            if (!input.value.trim()) {
                input.classList.add('error');
                if (errorEl) {
                    errorEl.textContent = 'This field is required';
                    errorEl.classList.add('show');
                }
                isValid = false;
            } else {
                input.classList.remove('error');
                input.classList.add('success');
                if (errorEl) {
                    errorEl.classList.remove('show');
                }

                // Email validation
                if (input.type === 'email' && !this.isValidEmail(input.value)) {
                    input.classList.add('error');
                    if (errorEl) {
                        errorEl.textContent = 'Please enter a valid email';
                        errorEl.classList.add('show');
                    }
                    isValid = false;
                }

                // Password match
                if (input.id === 'confirmPassword') {
                    const password = document.getElementById('regPassword');
                    if (password && input.value !== password.value) {
                        input.classList.add('error');
                        if (errorEl) {
                            errorEl.textContent = 'Passwords do not match';
                            errorEl.classList.add('show');
                        }
                        isValid = false;
                    }
                }
            }
        });

        return isValid;
    }

    isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }
}

// Initialize auth globally
const auth = new Auth();