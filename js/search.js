/* ============================================
   E-COMMERCE WEBSITE - SEARCH & FILTER
   ============================================ */

class SearchFilter {
    constructor() {
        this.searchTerm = '';
        this.selectedCategory = '';
        this.priceRange = { min: 0, max: 2000 };
        this.minRating = 0;
        this.availability = 'all';
        this.sortBy = 'newest';
        this.currentPage = 1;
        this.itemsPerPage = 12;
    }

    getFilteredProducts() {
        let result = [...products];

        // Search
        if (this.searchTerm) {
            const term = this.searchTerm.toLowerCase();
            result = result.filter(p =>
                p.name.toLowerCase().includes(term) ||
                p.category.toLowerCase().includes(term) ||
                p.description.toLowerCase().includes(term)
            );
        }

        // Category
        if (this.selectedCategory) {
            result = result.filter(p => p.category === this.selectedCategory);
        }

        // Price Range
        result = result.filter(p =>
            p.price >= this.priceRange.min && p.price <= this.priceRange.max
        );

        // Rating
        if (this.minRating > 0) {
            result = result.filter(p => p.rating >= this.minRating);
        }

        // Availability
        if (this.availability === 'inStock') {
            result = result.filter(p => p.stock > 0);
        } else if (this.availability === 'outOfStock') {
            result = result.filter(p => p.stock === 0);
        }

        // Sort
        switch (this.sortBy) {
            case 'price-low':
                result.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                result.sort((a, b) => b.price - a.price);
                break;
            case 'newest':
                result.sort((a, b) => b.id - a.id);
                break;
            case 'best-selling':
                result.sort((a, b) => b.reviews - a.reviews);
                break;
            case 'highest-rated':
                result.sort((a, b) => b.rating - a.rating);
                break;
            default:
                result.sort((a, b) => b.id - a.id);
        }

        return result;
    }

    getPaginatedProducts() {
        const filtered = this.getFilteredProducts();
        const start = (this.currentPage - 1) * this.itemsPerPage;
        const end = start + this.itemsPerPage;
        return {
            products: filtered.slice(start, end),
            total: filtered.length,
            totalPages: Math.ceil(filtered.length / this.itemsPerPage),
            currentPage: this.currentPage
        };
    }

    getSearchSuggestions(term) {
        if (!term || term.length < 2) return [];
        const t = term.toLowerCase();
        return products
            .filter(p =>
                p.name.toLowerCase().includes(t) ||
                p.category.toLowerCase().includes(t)
            )
            .slice(0, 5);
    }

    renderProducts(containerId = 'productsGrid') {
        const container = document.getElementById(containerId);
        if (!container) return;

        const result = this.getPaginatedProducts();

        if (result.products.length === 0) {
            container.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1">
          <div class="icon"><i class="fas fa-search"></i></div>
          <h3>No Products Found</h3>
          <p>Try adjusting your search or filter criteria</p>
        </div>
      `;
            return;
        }

        container.innerHTML = result.products.map(product => `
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

        this.renderPagination(result.totalPages, result.currentPage);
        this.updateResultCount(result.total);
    }

    renderPagination(totalPages, currentPage) {
        const container = document.getElementById('pagination');
        if (!container) return;

        if (totalPages <= 1) {
            container.innerHTML = '';
            return;
        }

        let html = '';

        // Previous
        html += `<button class="page-btn ${currentPage === 1 ? 'disabled' : ''}" data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''}>
      <i class="fas fa-chevron-left"></i>
    </button>`;

        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || (i >= currentPage - 1 && i <= currentPage + 1)) {
                html += `<button class="page-btn ${i === currentPage ? 'active' : ''}" data-page="${i}">${i}</button>`;
            } else if (i === currentPage - 2 || i === currentPage + 2) {
                html += `<button class="page-btn disabled">...</button>`;
            }
        }

        // Next
        html += `<button class="page-btn ${currentPage === totalPages ? 'disabled' : ''}" data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''}>
      <i class="fas fa-chevron-right"></i>
    </button>`;

        container.innerHTML = html;

        container.querySelectorAll('.page-btn:not(.disabled)').forEach(btn => {
            btn.addEventListener('click', () => {
                const page = parseInt(btn.dataset.page);
                if (page && page !== this.currentPage) {
                    this.currentPage = page;
                    this.renderProducts();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }
            });
        });
    }

    updateResultCount(total) {
        const el = document.getElementById('resultCount');
        if (el) {
            el.textContent = `Showing ${Math.min(total, this.itemsPerPage)} of ${total} results`;
        }
    }

    renderSearchSuggestions(term) {
        const container = document.getElementById('searchSuggestions');
        if (!container) return;

        const suggestions = this.getSearchSuggestions(term);

        if (suggestions.length === 0 || term.length < 2) {
            container.classList.remove('show');
            return;
        }

        container.innerHTML = suggestions.map(p => `
      <div class="suggestion-item" onclick="window.location.href='pages/product-details.html?id=${p.id}'">
        <div style="width:40px;height:40px;background:var(--bg-secondary);border-radius:var(--radius-sm);display:flex;align-items:center;justify-content:center">
          <i class="fas ${p.icon}" style="color:var(--primary)"></i>
        </div>
        <div class="info">
          <h4>${p.name}</h4>
          <p>$${p.price.toFixed(2)}</p>
        </div>
      </div>
    `).join('');

        container.classList.add('show');
    }

    setupSearchListener() {
        const searchInput = document.getElementById('searchInput');
        const searchBtn = document.getElementById('searchBtn');
        const suggestions = document.getElementById('searchSuggestions');

        if (!searchInput) return;

        let debounceTimer;
        searchInput.addEventListener('input', () => {
            clearTimeout(debounceTimer);
            const term = searchInput.value.trim();
            this.searchTerm = term;
            this.currentPage = 1;

            debounceTimer = setTimeout(() => {
                this.renderSearchSuggestions(term);
                if (document.getElementById('productsGrid')) {
                    this.renderProducts();
                }
            }, 300);
        });

        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                suggestions?.classList.remove('show');
                if (document.getElementById('productsGrid')) {
                    this.renderProducts();
                }
            }
        });

        // Close suggestions on click outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-bar')) {
                suggestions?.classList.remove('show');
            }
        });

        if (searchBtn) {
            searchBtn.addEventListener('click', () => {
                suggestions?.classList.remove('show');
                if (document.getElementById('productsGrid')) {
                    this.renderProducts();
                }
            });
        }
    }

    setupFilterListeners() {
        // Category filters
        document.querySelectorAll('.category-filter').forEach(el => {
            el.addEventListener('change', () => {
                this.selectedCategory = el.value;
                this.currentPage = 1;
                this.renderProducts();
            });
        });

        // Category tabs
        document.querySelectorAll('.filter-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.selectedCategory = tab.dataset.category === 'all' ? '' : tab.dataset.category;
                this.currentPage = 1;
                this.renderProducts();
            });
        });

        // Price range
        const priceMin = document.getElementById('priceMin');
        const priceMax = document.getElementById('priceMax');
        if (priceMin && priceMax) {
            const updatePrice = () => {
                this.priceRange = { min: parseFloat(priceMin.value) || 0, max: parseFloat(priceMax.value) || 2000 };
                document.getElementById('priceMinVal').textContent = '$' + this.priceRange.min;
                document.getElementById('priceMaxVal').textContent = '$' + this.priceRange.max;
                this.currentPage = 1;
                this.renderProducts();
            };
            priceMin.addEventListener('input', updatePrice);
            priceMax.addEventListener('input', updatePrice);
        }

        // Rating filter
        document.querySelectorAll('.rating-filter').forEach(el => {
            el.addEventListener('change', () => {
                this.minRating = parseFloat(el.value) || 0;
                this.currentPage = 1;
                this.renderProducts();
            });
        });

        // Availability filter
        document.querySelectorAll('.availability-filter').forEach(el => {
            el.addEventListener('change', () => {
                this.availability = el.value;
                this.currentPage = 1;
                this.renderProducts();
            });
        });

        // Sort
        const sortSelect = document.getElementById('sortSelect');
        if (sortSelect) {
            sortSelect.addEventListener('change', () => {
                this.sortBy = sortSelect.value;
                this.currentPage = 1;
                this.renderProducts();
            });
        }

        // Filter toggle for mobile
        const filterToggle = document.getElementById('filterToggle');
        const filterSidebar = document.querySelector('.filter-sidebar');
        if (filterToggle && filterSidebar) {
            filterToggle.addEventListener('click', () => {
                filterSidebar.classList.toggle('show');
            });
        }
    }

    setupCategoryCards() {
        document.querySelectorAll('.category-card').forEach(card => {
            card.addEventListener('click', () => {
                const category = card.dataset.category;
                window.location.href = `pages/shop.html?category=${encodeURIComponent(category)}`;
            });
        });
    }
}

// Initialize search/filter globally
const searchFilter = new SearchFilter();