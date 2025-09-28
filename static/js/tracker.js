// // User Interaction Tracker
// class UserTracker {
//     constructor() {
//         this.sessionId = this.getOrCreateSessionId();
//         this.hoverTimers = new Map();
//         this.cartCount = 0;
//         this.products = [];
//         this.init();
//     }

//     getOrCreateSessionId() {
//         // Try to get existing session ID from various sources
        
//         // 1. Check if already set in current instance
//         if (this.sessionId) {
//             return this.sessionId;
//         }
        
//         // 2. Check window object (survives page refreshes in same tab)
//         if (window.userTrackerSessionId) {
//             return window.userTrackerSessionId;
//         }
        
//         // 3. Create new session ID
//         const sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        
//         // Store it in window object for persistence during browser session
//         window.userTrackerSessionId = sessionId;
        
//         console.log('Created new session:', sessionId);
//         return sessionId;
//     }

//     async init() {
//         // Load products first
//         await this.loadProducts();
//         this.setupEventListeners();
//         this.trackPageLoad();
//     }

//     async loadProducts() {
//         try {
//             const response = await fetch('/api/products');
//             this.products = await response.json();
//             window.PRODUCTS = this.products; // Make available globally for compatibility
//         } catch (error) {
//             console.error('Failed to load products:', error);
//             this.products = []; // Fallback to empty array
//         }
//     }

//     // Track data to backend
//     async trackEvent(eventData) {
//         try {
//             const response = await fetch('/api/track', {
//                 method: 'POST',
//                 headers: {
//                     'Content-Type': 'application/json',
//                 },
//                 body: JSON.stringify({
//                     ...eventData,
//                     session_id: this.sessionId,
//                     user_agent: navigator.userAgent,
//                     url: window.location.href
//                 })
//             });
            
//             if (!response.ok) {
//                 console.warn('Failed to track event:', eventData);
//             }
//         } catch (error) {
//             console.error('Tracking error:', error);
//         }
//     }

//     setupEventListeners() {
//         // Track product card hovers
//         document.querySelectorAll('.product-card').forEach(card => {
//             const productId = card.dataset.productId;
            
//             card.addEventListener('mouseenter', () => {
//                 const startTime = Date.now();
//                 this.hoverTimers.set(productId, startTime);
                
//                 this.trackEvent({
//                     type: 'hover_start',
//                     product_id: parseInt(productId),
//                     element: 'product_card'
//                 });
//             });

//             card.addEventListener('mouseleave', () => {
//                 const startTime = this.hoverTimers.get(productId);
//                 if (startTime) {
//                     const duration = Date.now() - startTime;
//                     this.hoverTimers.delete(productId);
                    
//                     this.trackEvent({
//                         type: 'hover',
//                         product_id: parseInt(productId),
//                         duration: duration,
//                         element: 'product_card'
//                     });
//                 }
//             });

//             // Track product card clicks
//             card.addEventListener('click', (e) => {
//                 if (!e.target.closest('button')) { // Avoid double tracking button clicks
//                     this.trackEvent({
//                         type: 'click',
//                         product_id: parseInt(productId),
//                         element: 'product_card',
//                         click_x: e.clientX,
//                         click_y: e.clientY
//                     });
//                 }
//             });

//             // Track product image clicks specifically
//             const productImage = card.querySelector('.product-image img');
//             if (productImage) {
//                 productImage.addEventListener('click', (e) => {
//                     e.stopPropagation();
//                     this.trackEvent({
//                         type: 'click',
//                         product_id: parseInt(productId),
//                         element: 'product_image',
//                         click_x: e.clientX,
//                         click_y: e.clientY
//                     });
//                 });
//             }
//         });

//         // Track Add to Cart buttons
//         document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
//             btn.addEventListener('click', (e) => {
//                 e.preventDefault();
//                 e.stopPropagation();
//                 const productId = btn.dataset.productId;
//                 this.cartCount++;
//                 this.updateCartDisplay();
                
//                 this.trackEvent({
//                     type: 'add_to_cart',
//                     product_id: parseInt(productId),
//                     cart_count: this.cartCount
//                 });

//                 // Visual feedback
//                 this.showAddToCartAnimation(btn);
//             });
//         });

//         // Track Quick View buttons
//         document.querySelectorAll('.quick-view-btn').forEach(btn => {
//             btn.addEventListener('click', (e) => {
//                 e.preventDefault();
//                 e.stopPropagation();
//                 const productId = btn.dataset.productId;
                
//                 this.trackEvent({
//                     type: 'quick_view',
//                     product_id: parseInt(productId)
//                 });

//                 this.showProductModal(productId);
//             });
//         });

//         // Track filter usage
//         document.querySelectorAll('.filter-btn').forEach(btn => {
//             btn.addEventListener('click', () => {
//                 const category = btn.dataset.category;
                
//                 this.trackEvent({
//                     type: 'filter',
//                     category: category,
//                     element: 'filter_button'
//                 });

//                 this.filterProducts(category);
//                 this.updateFilterButtons(btn);
//             });
//         });

//         // Track navigation clicks
//         document.querySelectorAll('.nav-link').forEach(link => {
//             link.addEventListener('click', (e) => {
//                 e.preventDefault();
//                 this.trackEvent({
//                     type: 'navigation',
//                     link_text: link.textContent,
//                     element: 'nav_link'
//                 });
//             });
//         });

//         // Track cart icon clicks
//         document.getElementById('cart').addEventListener('click', () => {
//             this.trackEvent({
//                 type: 'cart_view',
//                 cart_count: this.cartCount
//             });
//         });

//         // Track scroll behavior
//         let scrollTimer = null;
//         window.addEventListener('scroll', () => {
//             clearTimeout(scrollTimer);
//             scrollTimer = setTimeout(() => {
//                 this.trackEvent({
//                     type: 'scroll',
//                     scroll_position: window.pageYOffset,
//                     page_height: document.body.scrollHeight,
//                     viewport_height: window.innerHeight
//                 });
//             }, 500);
//         });

//         // Track modal interactions
//         this.setupModalTracking();

//         // Track analytics panel
//         this.setupAnalyticsTracking();
//     }

//     trackPageLoad() {
//         this.trackEvent({
//             type: 'page_load',
//             page_title: document.title,
//             referrer: document.referrer,
//             viewport_width: window.innerWidth,
//             viewport_height: window.innerHeight
//         });
//     }

//     updateCartDisplay() {
//         document.getElementById('cart-count').textContent = this.cartCount;
//     }

//     showAddToCartAnimation(btn) {
//         const originalText = btn.textContent;
//         btn.textContent = 'Added! ✓';
//         btn.style.background = '#28a745';
        
//         setTimeout(() => {
//             btn.textContent = originalText;
//             btn.style.background = '';
//         }, 2000);
//     }

//     showProductModal(productId) {
//         const product = this.products.find(p => p.id == productId);
//         if (!product) return;

//         const modal = document.getElementById('product-modal');
//         const modalBody = document.getElementById('modal-body');
        
//         modalBody.innerHTML = `
//             <div class="modal-product">
//                 <img src="${product.image}" alt="${product.name}" style="width: 100%; max-width: 300px; border-radius: 10px; margin-bottom: 1rem;">
//                 <h2>${product.name}</h2>
//                 <p>${product.description}</p>
//                 <div class="modal-price" style="font-size: 1.5rem; color: #667eea; font-weight: bold; margin: 1rem 0;">
//                     ${product.price.toFixed(2)}
//                 </div>
//                 <button class="add-to-cart-btn" data-product-id="${product.id}" style="margin-top: 1rem;">
//                     Add to Cart
//                 </button>
//             </div>
//         `;

//         // Add event listener to the new button
//         modalBody.querySelector('.add-to-cart-btn').addEventListener('click', (e) => {
//             const productId = e.target.dataset.productId;
//             this.cartCount++;
//             this.updateCartDisplay();
            
//             this.trackEvent({
//                 type: 'add_to_cart',
//                 product_id: parseInt(productId),
//                 cart_count: this.cartCount,
//                 source: 'modal'
//             });

//             this.showAddToCartAnimation(e.target);
//         });

//         modal.style.display = 'block';
//     }

//     setupModalTracking() {
//         const modal = document.getElementById('product-modal');
//         const closeBtn = modal.querySelector('.close');

//         closeBtn.addEventListener('click', () => {
//             this.trackEvent({
//                 type: 'modal_close',
//                 method: 'close_button'
//             });
//             modal.style.display = 'none';
//         });

//         window.addEventListener('click', (e) => {
//             if (e.target === modal) {
//                 this.trackEvent({
//                     type: 'modal_close',
//                     method: 'outside_click'
//                 });
//                 modal.style.display = 'none';
//             }
//         });
//     }

//     filterProducts(category) {
//         const products = document.querySelectorAll('.product-card');
        
//         products.forEach(product => {
//             const productCategory = product.dataset.category;
            
//             if (category === 'all' || productCategory === category) {
//                 product.classList.remove('hidden');
//             } else {
//                 product.classList.add('hidden');
//             }
//         });
//     }

//     updateFilterButtons(activeBtn) {
//         document.querySelectorAll('.filter-btn').forEach(btn => {
//             btn.classList.remove('active');
//         });
//         activeBtn.classList.add('active');
//     }

//     setupAnalyticsTracking() {
//         const analyticsBtn = document.getElementById('analytics-btn');
//         const analyticsPanel = document.getElementById('analytics-panel');
//         const closeAnalytics = document.getElementById('close-analytics');

//         analyticsBtn.addEventListener('click', () => {
//             this.trackEvent({
//                 type: 'analytics_open'
//             });
//             this.showAnalytics();
//         });

//         closeAnalytics.addEventListener('click', () => {
//             this.trackEvent({
//                 type: 'analytics_close'
//             });
//             analyticsPanel.classList.add('hidden');
//         });
//     }

//     async showAnalytics() {
//         try {
//             const response = await fetch('/api/analytics');
//             const data = await response.json();
            
//             const analyticsContent = document.getElementById('analytics-content');
//             const panel = document.getElementById('analytics-panel');
            
//             analyticsContent.innerHTML = this.generateAnalyticsHTML(data);
//             panel.classList.remove('hidden');
            
//         } catch (error) {
//             console.error('Failed to load analytics:', error);
//         }
//     }

//     generateAnalyticsHTML(data) {
//         // Most viewed products
//         const mostViewed = data.most_viewed_products || [];
        
//         // Top clicked products
//         const topClicks = Object.entries(data.product_clicks)
//             .filter(([name]) => name !== 'No clicks yet')
//             .sort(([,a], [,b]) => b - a)
//             .slice(0, 5);

//         // Top hover times
//         const topHovers = Object.entries(data.average_hover_time)
//             .filter(([name]) => name !== 'No hover data')
//             .sort(([,a], [,b]) => b - a)
//             .slice(0, 5);

//         return `
//             <div class="analytics-grid">
//                 <div class="analytics-card">
//                     <h4>Total Sessions</h4>
//                     <div class="value">${data.total_sessions}</div>
//                 </div>
//                 <div class="analytics-card">
//                     <h4>Total Interactions</h4>
//                     <div class="value">${data.total_interactions}</div>
//                 </div>
//                 <div class="analytics-card">
//                     <h4>Total Product Clicks</h4>
//                     <div class="value">${Object.values(data.product_clicks).reduce((a, b) => a + b, 0)}</div>
//                 </div>
//                 <div class="analytics-card">
//                     <h4>Products in Cart</h4>
//                     <div class="value">${this.cartCount}</div>
//                 </div>
//             </div>
            
//             <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 2rem; margin-top: 2rem;">
//                 <div>
//                     <h4 style="margin-bottom: 1rem; color: #333;">Most Viewed Products</h4>
//                     <div style="background: #f8f9fa; border-radius: 10px; padding: 1rem;">
//                         ${mostViewed.length > 0 ? mostViewed.map(product => 
//                             `<div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #eee;">
//                                 <span style="font-size: 0.9rem;">${product.name}</span>
//                                 <strong>${product.views} views</strong>
//                             </div>`
//                         ).join('') : '<p>No view data available</p>'}
//                     </div>
//                 </div>
                
//                 <div>
//                     <h4 style="margin-bottom: 1rem; color: #333;">Most Clicked Products</h4>
//                     <div style="background: #f8f9fa; border-radius: 10px; padding: 1rem;">
//                         ${topClicks.length > 0 ? topClicks.map(([name, clicks]) => 
//                             `<div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #eee;">
//                                 <span style="font-size: 0.9rem;">${name}</span>
//                                 <strong>${clicks} clicks</strong>
//                             </div>`
//                         ).join('') : '<p>No click data available</p>'}
//                     </div>
//                 </div>
                
//                 <div>
//                     <h4 style="margin-bottom: 1rem; color: #333;">Longest Hover Times</h4>
//                     <div style="background: #f8f9fa; border-radius: 10px; padding: 1rem;">
//                         ${topHovers.length > 0 ? topHovers.map(([name, time]) => 
//                             `<div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #eee;">
//                                 <span style="font-size: 0.9rem;">${name}</span>
//                                 <strong>${time}ms</strong>
//                             </div>`
//                         ).join('') : '<p>No hover data available</p>'}
//                     </div>
//                 </div>
//             </div>
//         `;
//     }
// }

// // Initialize tracker when page loads
// document.addEventListener('DOMContentLoaded', () => {
//     window.userTracker = new UserTracker();
// });


// Cookie-based User Interaction Tracker
class CookieUserTracker {
    // constructor() {
    //     this.sessionId = this.getOrCreateSessionId();
    //     this.hoverTimers = new Map();
    //     this.cartCount = this.getCartCount();
    //     this.products = [];
    //     this.cookieName = 'user_interactions';
    //     this.init();
    // }
    constructor() {
        this.sessionId = this.getOrCreateSessionId();
        this.hoverTimers = new Map();
        this.cartCount = this.getCartCount();
        this.products = [];
        this.cookieName = 'user_interactions';
        this.currentSearchTerm = ''; // Add this
        this.init();
    }

    // Cookie Management Functions
    setCookie(name, value, days = 30) {
        const expires = new Date();
        expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
        document.cookie = `${name}=${JSON.stringify(value)};expires=${expires.toUTCString()};path=/`;
    }

    getCookie(name) {
        const nameEQ = name + "=";
        const ca = document.cookie.split(';');
        for(let i = 0; i < ca.length; i++) {
            let c = ca[i];
            while (c.charAt(0) === ' ') c = c.substring(1, c.length);
            if (c.indexOf(nameEQ) === 0) {
                try {
                    return JSON.parse(c.substring(nameEQ.length, c.length));
                } catch (e) {
                    return null;
                }
            }
        }
        return null;
    }

    // Session Management
    getOrCreateSessionId() {
        let data = this.getCookie(this.cookieName) || { sessions: [] };
        
        // Check if we have a current session (within last 30 minutes)
        const now = Date.now();
        const sessionTimeout = 30 * 60 * 1000; // 30 minutes
        
        for (let session of data.sessions) {
            if (session.session_id && session.last_activity && 
                (now - session.last_activity) < sessionTimeout) {
                session.last_activity = now; // Update activity
                this.setCookie(this.cookieName, data);
                console.log('Continuing session:', session.session_id);
                return session.session_id;
            }
        }
        
        // Create new session
        const sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        console.log('Created new session:', sessionId);
        return sessionId;
    }

    getCartCount() {
        const data = this.getCookie(this.cookieName) || { sessions: [] };
        for (let session of data.sessions) {
            if (session.session_id === this.sessionId && session.cart_count) {
                return session.cart_count;
            }
        }
        return 0;
    }

    // Store interaction in cookies
    storeInteraction(eventData) {
        try {
            let data = this.getCookie(this.cookieName) || { sessions: [] };
            
            // Add timestamp and unique ID
            eventData.timestamp = new Date().toISOString();
            eventData.id = 'int_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
            
            // Find or create session
            let sessionFound = false;
            for (let session of data.sessions) {
                if (session.session_id === this.sessionId) {
                    if (!session.interactions) session.interactions = [];
                    session.interactions.push(eventData);
                    session.last_activity = Date.now();
                    session.cart_count = this.cartCount;
                    sessionFound = true;
                    break;
                }
            }
            
            if (!sessionFound) {
                data.sessions.push({
                    session_id: this.sessionId,
                    start_time: new Date().toISOString(),
                    last_activity: Date.now(),
                    cart_count: this.cartCount,
                    interactions: [eventData]
                });
            }
            
            // Clean old sessions (keep only last 10 sessions to avoid cookie size limit)
            if (data.sessions.length > 10) {
                data.sessions = data.sessions.slice(-10);
            }
            
            // Store in cookie
            this.setCookie(this.cookieName, data);
            
        } catch (error) {
            console.error('Failed to store interaction in cookie:', error);
        }
    }

    async init() {
        // Load products first
        await this.loadProducts();
        this.setupEventListeners();
        this.trackPageLoad();
        this.updateCartDisplay();
    }

    async loadProducts() {
        try {
            const response = await fetch('/api/products');
            this.products = await response.json();
            window.PRODUCTS = this.products; // Make available globally for compatibility
        } catch (error) {
            console.error('Failed to load products:', error);
            this.products = []; // Fallback to empty array
        }
    }

    // Track data to cookies instead of backend
    trackEvent(eventData) {
        this.storeInteraction(eventData);
    }

    setupEventListeners() {
        // Track product card hovers
        document.querySelectorAll('.product-card').forEach(card => {
            const productId = card.dataset.productId;
            
            card.addEventListener('mouseenter', () => {
                const startTime = Date.now();
                this.hoverTimers.set(productId, startTime);
                
                this.trackEvent({
                    type: 'hover_start',
                    product_id: parseInt(productId),
                    element: 'product_card'
                });
            });

            card.addEventListener('mouseleave', () => {
                const startTime = this.hoverTimers.get(productId);
                if (startTime) {
                    const duration = Date.now() - startTime;
                    this.hoverTimers.delete(productId);
                    
                    this.trackEvent({
                        type: 'hover',
                        product_id: parseInt(productId),
                        duration: duration,
                        element: 'product_card'
                    });
                }
            });

            // Track product card clicks
            card.addEventListener('click', (e) => {
                if (!e.target.closest('button')) { // Avoid double tracking button clicks
                    this.trackEvent({
                        type: 'click',
                        product_id: parseInt(productId),
                        element: 'product_card',
                        click_x: e.clientX,
                        click_y: e.clientY
                    });
                }
            });

            // Track product image clicks specifically
            const productImage = card.querySelector('.product-image img');
            if (productImage) {
                productImage.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.trackEvent({
                        type: 'click',
                        product_id: parseInt(productId),
                        element: 'product_image',
                        click_x: e.clientX,
                        click_y: e.clientY
                    });
                });
            }
        });

        // Track Add to Cart buttons
        document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const productId = btn.dataset.productId;
                this.cartCount++;
                this.updateCartDisplay();
                
                this.trackEvent({
                    type: 'add_to_cart',
                    product_id: parseInt(productId),
                    cart_count: this.cartCount
                });

                // Visual feedback
                this.showAddToCartAnimation(btn);
            });
        });

        // Track Quick View buttons
        document.querySelectorAll('.quick-view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const productId = btn.dataset.productId;
                
                this.trackEvent({
                    type: 'quick_view',
                    product_id: parseInt(productId)
                });

                this.showProductModal(productId);
            });
        });

        // Track filter usage
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const category = btn.dataset.category;
                
                this.trackEvent({
                    type: 'filter',
                    category: category,
                    element: 'filter_button'
                });

                this.filterProducts(category);
                this.updateFilterButtons(btn);
            });
        });

        // Track navigation clicks
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.trackEvent({
                    type: 'navigation',
                    link_text: link.textContent,
                    element: 'nav_link'
                });
            });
        });

        // Track cart icon clicks
        document.getElementById('cart').addEventListener('click', () => {
            this.trackEvent({
                type: 'cart_view',
                cart_count: this.cartCount
            });
        });

        // Track scroll behavior
        let scrollTimer = null;
        window.addEventListener('scroll', () => {
            clearTimeout(scrollTimer);
            scrollTimer = setTimeout(() => {
                this.trackEvent({
                    type: 'scroll',
                    scroll_position: window.pageYOffset,
                    page_height: document.body.scrollHeight,
                    viewport_height: window.innerHeight
                });
            }, 500);
        });
        // Add this at the end of setupEventListeners() method, before setupAnalyticsTracking():

// Track search functionality
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const clearSearchBtn = document.getElementById('clear-search');

searchInput.addEventListener('input', (e) => {
    if (e.target.value.length > 2) {
        this.performSearch(e.target.value);
    } else if (e.target.value.length === 0) {
        this.clearSearch();
    }
});

searchBtn.addEventListener('click', () => {
    const searchTerm = searchInput.value.trim();
    if (searchTerm) {
        this.performSearch(searchTerm);
    }
});

clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    this.clearSearch();
});

// Track search on Enter key
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const searchTerm = e.target.value.trim();
        if (searchTerm) {
            this.performSearch(searchTerm);
        }
    }
});
        // Track modal interactions
        this.setupModalTracking();

        // Track analytics panel
        this.setupAnalyticsTracking();
    }

    trackPageLoad() {
        this.trackEvent({
            type: 'page_load',
            page_title: document.title,
            referrer: document.referrer,
            viewport_width: window.innerWidth,
            viewport_height: window.innerHeight
        });
    }

    updateCartDisplay() {
        document.getElementById('cart-count').textContent = this.cartCount;
    }

    showAddToCartAnimation(btn) {
        const originalText = btn.textContent;
        btn.textContent = 'Added! ✓';
        btn.style.background = '#28a745';
        
        setTimeout(() => {
            btn.textContent = originalText;
            btn.style.background = '';
        }, 2000);
    }

    showProductModal(productId) {
        const product = this.products.find(p => p.id == productId);
        if (!product) return;

        const modal = document.getElementById('product-modal');
        const modalBody = document.getElementById('modal-body');
        
        modalBody.innerHTML = `
            <div class="modal-product">
                <img src="${product.image}" alt="${product.name}" style="width: 100%; max-width: 300px; border-radius: 10px; margin-bottom: 1rem;">
                <h2>${product.name}</h2>
                <p>${product.description}</p>
                <div class="modal-price" style="font-size: 1.5rem; color: #667eea; font-weight: bold; margin: 1rem 0;">
                    $${product.price.toFixed(2)}
                </div>
                <button class="add-to-cart-btn" data-product-id="${product.id}" style="margin-top: 1rem;">
                    Add to Cart
                </button>
            </div>
        `;

        // Add event listener to the new button
        modalBody.querySelector('.add-to-cart-btn').addEventListener('click', (e) => {
            const productId = e.target.dataset.productId;
            this.cartCount++;
            this.updateCartDisplay();
            
            this.trackEvent({
                type: 'add_to_cart',
                product_id: parseInt(productId),
                cart_count: this.cartCount,
                source: 'modal'
            });

            this.showAddToCartAnimation(e.target);
        });

        modal.style.display = 'block';
    }

    setupModalTracking() {
        const modal = document.getElementById('product-modal');
        const closeBtn = modal.querySelector('.close');

        closeBtn.addEventListener('click', () => {
            this.trackEvent({
                type: 'modal_close',
                method: 'close_button'
            });
            modal.style.display = 'none';
        });

        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.trackEvent({
                    type: 'modal_close',
                    method: 'outside_click'
                });
                modal.style.display = 'none';
            }
        });
    }

    // filterProducts(category) {
    //     const products = document.querySelectorAll('.product-card');
        
    //     products.forEach(product => {
    //         const productCategory = product.dataset.category;
            
    //         if (category === 'all' || productCategory === category) {
    //             product.classList.remove('hidden');
    //         } else {
    //             product.classList.add('hidden');
    //         }
    //     });
    // }
    filterProducts(category) {
        const products = document.querySelectorAll('.product-card');
        
        products.forEach(product => {
            const productCategory = product.dataset.category;
            let shouldShow = false;
            
            // Apply category filter
            if (category === 'all' || productCategory === category) {
                shouldShow = true;
            }
            
            // If there's an active search, also check search criteria
            if (shouldShow && this.currentSearchTerm) {
                const productId = product.dataset.productId;
                const productData = this.products.find(p => p.id == productId);
                
                if (productData) {
                    const searchableText = (
                        productData.name + ' ' + 
                        productData.description + ' ' + 
                        productData.category + ' ' + 
                        (productData.tags ? productData.tags.join(' ') : '')
                    ).toLowerCase();
                    
                    shouldShow = searchableText.includes(this.currentSearchTerm);
                }
            }
            
            if (shouldShow) {
                product.classList.remove('hidden');
            } else {
                product.classList.add('hidden');
            }
        });
    }

    updateFilterButtons(activeBtn) {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        activeBtn.classList.add('active');
    }

    setupAnalyticsTracking() {
        const analyticsBtn = document.getElementById('analytics-btn');
        const analyticsPanel = document.getElementById('analytics-panel');
        const closeAnalytics = document.getElementById('close-analytics');

        analyticsBtn.addEventListener('click', () => {
            this.trackEvent({
                type: 'analytics_open'
            });
            this.showAnalytics();
        });

        closeAnalytics.addEventListener('click', () => {
            this.trackEvent({
                type: 'analytics_close'
            });
            analyticsPanel.classList.add('hidden');
        });
    }

    // Generate analytics from cookie data
    generateAnalyticsFromCookies() {
        const data = this.getCookie(this.cookieName) || { sessions: [] };
        
        const analytics = {
            total_sessions: data.sessions.length,
            total_interactions: 0,
            product_clicks: {},
            product_hovers: {},
            average_hover_time: {},
            most_viewed_products: [],
            product_names: {}
        };
        
        // Create product names mapping
        for (let product of this.products) {
            analytics.product_names[product.id.toString()] = product.name;
        }
        
        // Process all interactions from all sessions
        for (let session of data.sessions) {
            if (!session.interactions) continue;
            analytics.total_interactions += session.interactions.length;
            
            for (let interaction of session.interactions) {
                if (interaction.type === 'click' && interaction.product_id) {
                    const productName = analytics.product_names[interaction.product_id.toString()] || `Product ${interaction.product_id}`;
                    analytics.product_clicks[productName] = (analytics.product_clicks[productName] || 0) + 1;
                } else if (interaction.type === 'hover' && interaction.product_id && interaction.duration) {
                    const productName = analytics.product_names[interaction.product_id.toString()] || `Product ${interaction.product_id}`;
                    
                    if (!analytics.product_hovers[productName]) {
                        analytics.product_hovers[productName] = { count: 0, total_time: 0 };
                    }
                    
                    analytics.product_hovers[productName].count += 1;
                    analytics.product_hovers[productName].total_time += interaction.duration;
                }
            }
        }
        
        // Calculate average hover times
        for (let [productName, data] of Object.entries(analytics.product_hovers)) {
            if (data.count > 0) {
                analytics.average_hover_time[productName] = Math.round(data.total_time / data.count);
            }
        }
        
        // Calculate most viewed products
        const productViews = {};
        for (let [productName, data] of Object.entries(analytics.product_hovers)) {
            productViews[productName] = data.count;
        }
        for (let [productName, clicks] of Object.entries(analytics.product_clicks)) {
            productViews[productName] = (productViews[productName] || 0) + clicks;
        }
        
        analytics.most_viewed_products = Object.entries(productViews)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 5)
            .map(([name, views]) => ({ name, views }));
        
        // Ensure no empty values
        if (Object.keys(analytics.product_clicks).length === 0) {
            analytics.product_clicks = { 'No clicks yet': 0 };
        }
        if (Object.keys(analytics.product_hovers).length === 0) {
            analytics.product_hovers = { 'No hovers yet': { count: 0, total_time: 0 } };
        }
        if (Object.keys(analytics.average_hover_time).length === 0) {
            analytics.average_hover_time = { 'No hover data': 0 };
        }
        if (analytics.most_viewed_products.length === 0) {
            analytics.most_viewed_products = [{ name: 'No views yet', views: 0 }];
        }
        // Add this after the existing analytics object initialization:
analytics.search_terms = {};
analytics.total_searches = 0;

// Then in the interaction processing loop, add this case:
for (let interaction of session.interactions) {
    if (interaction.type === 'click' && interaction.product_id) {
        // existing click tracking code...
    } else if (interaction.type === 'hover' && interaction.product_id && interaction.duration) {
        // existing hover tracking code...
    } else if (interaction.type === 'search' && interaction.search_term) {
        analytics.total_searches++;
        const term = interaction.search_term.toLowerCase();
        analytics.search_terms[term] = (analytics.search_terms[term] || 0) + 1;
    }
}
        
        return analytics;
    }

    showAnalytics() {
        const data = this.generateAnalyticsFromCookies();
        const analyticsContent = document.getElementById('analytics-content');
        const panel = document.getElementById('analytics-panel');
        
        analyticsContent.innerHTML = this.generateAnalyticsHTML(data);
        panel.classList.remove('hidden');
    }

    generateAnalyticsHTML(data) {
        // Most viewed products
        const mostViewed = data.most_viewed_products || [];
        
        // Top clicked products
        const topClicks = Object.entries(data.product_clicks)
            .filter(([name]) => name !== 'No clicks yet')
            .sort(([,a], [,b]) => b - a)
            .slice(0, 5);

        // Top hover times
        const topHovers = Object.entries(data.average_hover_time)
            .filter(([name]) => name !== 'No hover data')
            .sort(([,a], [,b]) => b - a)
            .slice(0, 5);

        return `
            <div class="analytics-grid">
                <div class="analytics-card">
                    <h4>Total Sessions</h4>
                    <div class="value">${data.total_sessions}</div>
                </div>
                <div class="analytics-card">
                    <h4>Total Interactions</h4>
                    <div class="value">${data.total_interactions}</div>
                </div>
                <div class="analytics-card">
                    <h4>Total Product Clicks</h4>
                    <div class="value">${Object.values(data.product_clicks).reduce((a, b) => a + b, 0)}</div>
                </div>
                <div class="analytics-card">
                    <h4>Products in Cart</h4>
                    <div class="value">${this.cartCount}</div>
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 2rem; margin-top: 2rem;">
                <div>
                    <h4 style="margin-bottom: 1rem; color: #333;">Most Viewed Products</h4>
                    <div style="background: #f8f9fa; border-radius: 10px; padding: 1rem;">
                        ${mostViewed.length > 0 ? mostViewed.map(product => 
                            `<div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #eee;">
                                <span style="font-size: 0.9rem;">${product.name}</span>
                                <strong>${product.views} views</strong>
                            </div>`
                        ).join('') : '<p>No view data available</p>'}
                    </div>
                </div>
                
                <div>
                    <h4 style="margin-bottom: 1rem; color: #333;">Most Clicked Products</h4>
                    <div style="background: #f8f9fa; border-radius: 10px; padding: 1rem;">
                        ${topClicks.length > 0 ? topClicks.map(([name, clicks]) => 
                            `<div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #eee;">
                                <span style="font-size: 0.9rem;">${name}</span>
                                <strong>${clicks} clicks</strong>
                            </div>`
                        ).join('') : '<p>No click data available</p>'}
                    </div>
                </div>
                
                <div>
                    <h4 style="margin-bottom: 1rem; color: #333;">Longest Hover Times</h4>
                    <div style="background: #f8f9fa; border-radius: 10px; padding: 1rem;">
                        ${topHovers.length > 0 ? topHovers.map(([name, time]) => 
                            `<div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #eee;">
                                <span style="font-size: 0.9rem;">${name}</span>
                                <strong>${time}ms</strong>
                            </div>`
                        ).join('') : '<p>No hover data available</p>'}
                    </div>
                </div>
            </div>
            
            <div style="margin-top: 2rem; padding: 1rem; background: #e3f2fd; border-radius: 10px;">
                <h5 style="color: #1976d2; margin-bottom: 0.5rem;">📊 Cookie Storage Info</h5>
                <p style="font-size: 0.9rem; color: #555; margin: 0;">
                    All interaction data is stored locally in your browser cookies. 
                    Data persists across sessions and includes ${data.total_sessions} session(s) 
                    with ${data.total_interactions} total interactions.
                </p>
            </div>
        `;
    }

    // Debug function to view cookie data
    viewCookieData() {
        const data = this.getCookie(this.cookieName);
        console.log('Cookie Data:', data);
        return data;
    }

    // Function to clear all tracking data
    clearTrackingData() {
        document.cookie = `${this.cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
        console.log('All tracking data cleared');
        location.reload();
    }
    performSearch(searchTerm) {
        this.currentSearchTerm = searchTerm.toLowerCase();
        
        // Track search interaction
        this.trackEvent({
            type: 'search',
            search_term: searchTerm,
            timestamp: new Date().toISOString()
        });
    
        const products = document.querySelectorAll('.product-card');
        let resultsCount = 0;
    
        products.forEach(product => {
            const productId = product.dataset.productId;
            const productData = this.products.find(p => p.id == productId);
            
            if (productData) {
                const searchableText = (
                    productData.name + ' ' + 
                    productData.description + ' ' + 
                    productData.category + ' ' + 
                    (productData.tags ? productData.tags.join(' ') : '')
                ).toLowerCase();
    
                if (searchableText.includes(this.currentSearchTerm)) {
                    product.classList.remove('hidden');
                    resultsCount++;
                } else {
                    product.classList.add('hidden');
                }
            }
        });
    
        // Track search results
        this.trackEvent({
            type: 'search_results',
            search_term: searchTerm,
            results_count: resultsCount
        });
    
        // Show/hide clear button
        document.getElementById('clear-search').style.display = 'inline-block';
    
        // Reset filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
    }
    
    clearSearch() {
        this.currentSearchTerm = '';
        
        // Track search clear
        this.trackEvent({
            type: 'search_clear'
        });
    
        // Show all products
        document.querySelectorAll('.product-card').forEach(product => {
            product.classList.remove('hidden');
        });
    
        // Hide clear button
        document.getElementById('clear-search').style.display = 'none';
    
        // Reset filter to 'all'
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector('.filter-btn[data-category="all"]').classList.add('active');
    }
}

// Initialize tracker when page loads
document.addEventListener('DOMContentLoaded', () => {
    window.userTracker = new CookieUserTracker();
    
    // Add debug functions to window for testing
    window.viewTrackingData = () => window.userTracker.viewCookieData();
    window.clearTrackingData = () => window.userTracker.clearTrackingData();
});