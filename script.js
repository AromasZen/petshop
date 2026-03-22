// Main JavaScript file - PetVida Pet Shop
document.addEventListener('DOMContentLoaded', function () {

    // ===== Mobile Navigation Toggle =====
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');

    if (navToggle && navMenu) {
        navToggle.addEventListener('click', function () {
            navToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu when clicking a link
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(function (link) {
            link.addEventListener('click', function () {
                navToggle.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', function (e) {
            if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
                navToggle.classList.remove('active');
                navMenu.classList.remove('active');
            }
        });
    }

    // ===== Navbar Scroll Effect =====
    const navbar = document.getElementById('navbar');

    function handleNavbarScroll() {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    }

    window.addEventListener('scroll', handleNavbarScroll, { passive: true });
    handleNavbarScroll();

    // ===== Fade-in on Scroll (Intersection Observer) =====
    const fadeElements = document.querySelectorAll('.fade-in');

    function showAllFadeElements() {
        fadeElements.forEach(function (el) {
            el.classList.add('visible');
        });
    }

    if ('IntersectionObserver' in window) {
        const fadeObserver = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        fadeObserver.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.05,
                rootMargin: '0px 0px -20px 0px',
            }
        );

        fadeElements.forEach(function (el) {
            fadeObserver.observe(el);
        });

        // Safety fallback: show all elements after 3 seconds
        setTimeout(showAllFadeElements, 3000);
    } else {
        // Fallback for older browsers
        showAllFadeElements();
    }

    // Make hero elements visible immediately
    var heroFadeEls = document.querySelectorAll('.hero .fade-in');
    heroFadeEls.forEach(function (el) {
        el.classList.add('visible');
    });

    // ===== Smooth Scroll for Anchor Links =====
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(function (link) {
        link.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                const navHeight = navbar.offsetHeight;
                const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY - navHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth',
                });
            }
        });
    });

    // ===== Active Nav Link Highlight =====
    const sections = document.querySelectorAll('section[id]');

    function highlightActiveNav() {
        const scrollPos = window.scrollY + 100;

        sections.forEach(function (section) {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                document.querySelectorAll('.nav-link').forEach(function (link) {
                    link.classList.remove('active-link');
                    if (link.getAttribute('href') === '#' + sectionId) {
                        link.classList.add('active-link');
                    }
                });
            }
        });
    }

    window.addEventListener('scroll', highlightActiveNav, { passive: true });

    // ===== Supabase Integration & Shop Logic =====
    const supabaseUrl = 'https://xbmlpqkjmyldamhtzsgu.supabase.co';
    const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhibWxwcWtqbXlsZGFtaHR6c2d1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM5NDQ2NjEsImV4cCI6MjA4OTUyMDY2MX0._NvGgoP4bbLKRm8QJKN0mY985C-SRIttbqMKyaMPj20';
    const _supabase = window.supabase.createClient(supabaseUrl, supabaseKey);

    const empresaId = 1;
    let allProducts = [];
    let filteredProducts = [];
    let cart = [];
    let visibleCount = 10;
    const itemsPerPage = 10;
    let activeCategory = 'Todos';

    const productsGrid = document.getElementById('products-grid');
    const loadMoreBtn = document.getElementById('loadMoreBtn');
    const searchInput = document.getElementById('productSearch');
    const categoryButtons = document.querySelectorAll('.filter-btn');
    const bgContainer = document.getElementById('bg-animation');
    // ... references ...
    // ... references ...
    const clearSearchBtn = document.getElementById('clearSearch');
    const cartToggle = document.getElementById('cartToggle');
    const cartSidebar = document.getElementById('cartSidebar');
    const closeCartBtn = document.getElementById('closeCart');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartItemsContainer = document.getElementById('cartItems');
    const cartCountBadge = document.getElementById('cartCount');
    const cartTotalValue = document.getElementById('cartTotalValue');
    const checkoutBtn = document.getElementById('checkoutBtn');

    async function fetchProducts() {
        try {
            const { data, error } = await _supabase
                .from('petshop')
                .select('*')
                .eq('empresa_id', empresaId);

            if (error) throw error;
            allProducts = data || [];
            filteredProducts = [...allProducts];
            renderProducts();
        } catch (err) {
            console.error('Error al cargar productos:', err);
            if (productsGrid) productsGrid.innerHTML = '<p class="section-desc text-danger">Error al cargar productos.</p>';
        }
    }

    function renderProducts() {
        if (!productsGrid) return;
        productsGrid.innerHTML = '';

        const productsToShow = filteredProducts.slice(0, visibleCount);

        if (productsToShow.length === 0) {
            productsGrid.innerHTML = '<p class="section-desc">No se encontraron productos.</p>';
            if (loadMoreBtn) loadMoreBtn.style.display = 'none';
            return;
        }

        productsToShow.forEach(producto => {
            const hasOffer = producto.oferta && producto.oferta > 0;
            const price = parseFloat(producto.precio);
            const offerPrice = hasOffer ? parseFloat(producto.oferta) : null;
            const displayPrice = hasOffer ? offerPrice : price;

            const productCard = document.createElement('div');
            productCard.className = 'category-card glass-card fade-in visible';
            productCard.innerHTML = `
                <div class="category-img-wrapper">
                    <img src="${producto.imagen_url || 'https://via.placeholder.com/400x300?text=Producto'}" alt="${producto.nombre}" loading="lazy">
                </div>
                <div class="category-info">
                    <span class="category-icon">${getCategoryIcon(producto.categoria)}</span>
                    <h3>${producto.nombre}</h3>
                    <div class="product-price-container">
                        ${hasOffer 
                            ? `<span class="price-current">$${displayPrice.toLocaleString()}</span>
                               <span class="price-original">$${price.toLocaleString()}</span>
                               <span class="discount-tag">-${Math.round(((price - offerPrice) / price) * 100)}% OFF</span>`
                            : `<span class="price-current">$${price.toLocaleString()}</span>`
                        }
                    </div>
                    <button class="add-to-cart-btn" data-id="${producto.id}">Añadir al Carrito</button>
                </div>
            `;
            productsGrid.appendChild(productCard);
        });

        // Habilitar/deshabilitar botón Ver más
        if (loadMoreBtn) {
            if (visibleCount >= filteredProducts.length) {
                loadMoreBtn.style.display = 'none';
            } else {
                loadMoreBtn.style.display = 'inline-block';
            }
        }

        // Eventos de botones
        document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
            btn.addEventListener('click', () => addToCart(parseInt(btn.getAttribute('data-id'))));
        });
    }

    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', () => {
            visibleCount += itemsPerPage;
            renderProducts();
        });
    }

    function getCategoryIcon(categoria) {
        const icons = { 'Alimento': '🥩', 'Juguetes': '🧸', 'Higiene': '🧴', 'Accesorios': '🎒' };
        return icons[categoria] || '🐾';
    }

    // ===== Combined Filtering Logic =====
    function applyFilters() {
        const term = searchInput ? searchInput.value.toLowerCase().trim() : '';
        
        filteredProducts = allProducts.filter(p => {
            const matchesSearch = p.nombre.toLowerCase().includes(term) || 
                                 (p.categoria && p.categoria.toLowerCase().includes(term));
            const matchesCategory = activeCategory === 'Todos' || p.categoria === activeCategory;
            return matchesSearch && matchesCategory;
        });

        visibleCount = itemsPerPage;
        renderProducts();
    }

    // Category Button Events
    categoryButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            categoryButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeCategory = btn.getAttribute('data-category');
            applyFilters();
        });
    });

    // Search Logic
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase().trim();
            if (clearSearchBtn) clearSearchBtn.style.display = term ? 'block' : 'none';
            applyFilters();
        });
    }

    if (clearSearchBtn) {
        clearSearchBtn.addEventListener('click', () => {
            searchInput.value = '';
            clearSearchBtn.style.display = 'none';
            applyFilters();
            searchInput.focus();
        });
    }

    // ===== Animated Background Logic =====
    function initBackgroundAnimation() {
        if (!bgContainer) {
            console.error('❌ Background container not found');
            return;
        }
        
        console.log('🐾 Initializing background animation...');
        const pawIcons = ['🐾', '🐶', '🐱', '🦴'];
        const pawCount = 30; // Increased count

        for (let i = 0; i < pawCount; i++) {
            createPaw(pawIcons, true);
        }

        // Periodically add new ones if needed, but the animation loops
    }

    function createPaw(icons, initial = false) {
        const paw = document.createElement('div');
        paw.className = 'floating-paw';
        paw.textContent = icons[Math.floor(Math.random() * icons.length)];
        
        const startX = Math.random() * 100;
        const duration = 10 + Math.random() * 10;
        const delay = initial ? (Math.random() * -20) : 0;
        const size = 0.8 + Math.random() * 1.5;

        paw.style.left = `${startX}vw`;
        paw.style.animationDuration = `${duration}s`;
        paw.style.animationDelay = `${delay}s`;
        paw.style.fontSize = `${size}rem`;

        bgContainer.appendChild(paw);
    }

    // Initialize
    fetchProducts();
    initBackgroundAnimation();

    // ===== Cart Logic =====
    function addToCart(id) {
        const product = allProducts.find(p => p.id === id);
        if (!product) return;

        const existing = cart.find(item => item.id === id);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({ ...product, quantity: 1 });
        }

        updateCartUI();
        // openCart(); // Comentado para que no se abra solo al agregar
    }

    function removeFromCart(id) {
        cart = cart.filter(item => item.id !== id);
        updateCartUI();
    }

    function updateCartUI() {
        if (!cartItemsContainer) return;
        cartItemsContainer.innerHTML = '';

        let total = 0;
        let count = 0;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart-msg">Tu carrito está vacío</p>';
        } else {
            cart.forEach(item => {
                const price = item.oferta && item.oferta > 0 ? parseFloat(item.oferta) : parseFloat(item.precio);
                const subtotal = price * item.quantity;
                total += subtotal;
                count += item.quantity;

                const itemEl = document.createElement('div');
                itemEl.className = 'cart-item';
                itemEl.innerHTML = `
                    <img src="${item.imagen_url || 'https://via.placeholder.com/60/60?text=P'}" class="cart-item-img">
                    <div class="cart-item-info">
                        <span class="cart-item-title">${item.nombre} x${item.quantity}</span>
                        <span class="cart-item-price">$${subtotal.toLocaleString()}</span>
                        <button class="cart-item-remove" data-id="${item.id}">Eliminar</button>
                    </div>
                `;
                cartItemsContainer.appendChild(itemEl);
            });
        }

        if (cartCountBadge) cartCountBadge.textContent = count;
        if (cartTotalValue) cartTotalValue.textContent = `$${total.toLocaleString()}`;

        document.querySelectorAll('.cart-item-remove').forEach(btn => {
            btn.addEventListener('click', () => removeFromCart(parseInt(btn.getAttribute('data-id'))));
        });
    }

    function openCart() {
        if (cartSidebar) cartSidebar.classList.add('active');
        if (cartOverlay) cartOverlay.classList.add('active');
    }

    function closeCart() {
        if (cartSidebar) cartSidebar.classList.remove('active');
        if (cartOverlay) cartOverlay.classList.remove('active');
    }

    if (cartToggle) cartToggle.addEventListener('click', openCart);
    if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
    if (cartOverlay) cartOverlay.addEventListener('click', closeCart);

    // ===== WhatsApp Checkout =====
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) return;

            let message = "¡Hola PetVida! 🐾 Quiero realizar el siguiente pedido:\n\n";
            let total = 0;

            cart.forEach(item => {
                const price = item.oferta && item.oferta > 0 ? parseFloat(item.oferta) : parseFloat(item.precio);
                const subtotal = price * item.quantity;
                total += subtotal;
                message += `• ${item.nombre} (x${item.quantity}) - $${subtotal.toLocaleString()}\n`;
            });

            message += `\n*TOTAL: $${total.toLocaleString()}*`;
            
            const encodedMsg = encodeURIComponent(message);
            const wspUrl = `https://wa.me/5492914425849?text=${encodedMsg}`;
            window.open(wspUrl, '_blank');
        });
    }

    console.log('🐾 PetVida - Landing Page loaded successfully!');
});