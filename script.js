/* ============================================
   RESTAURANT WEBSITE FLOWCHART — SCRIPT
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    createParticles();
    drawConnectors();
    observeNodes();
    initBlockPreviews();
    animateJourneyFlows();

    // Redraw connectors on resize
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(drawConnectors, 200);
    });
});

/* ---- Background Particles ---- */
function createParticles() {
    const container = document.getElementById('particles');
    const count = 35;
    const colors = [
        'rgba(249, 115, 22, 0.15)',
        'rgba(59, 130, 246, 0.12)',
        'rgba(96, 165, 250, 0.1)',
        'rgba(253, 186, 116, 0.12)',
        'rgba(14, 165, 233, 0.1)',
    ];

    for (let i = 0; i < count; i++) {
        const p = document.createElement('div');
        p.classList.add('particle');
        const size = Math.random() * 4 + 2;
        const color = colors[Math.floor(Math.random() * colors.length)];
        const left = Math.random() * 100;
        const duration = Math.random() * 18 + 12;
        const delay = Math.random() * 20;

        p.style.cssText = `
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            left: ${left}%;
            animation-duration: ${duration}s;
            animation-delay: ${delay}s;
            box-shadow: 0 0 ${size * 3}px ${color};
        `;
        container.appendChild(p);
    }
}

/* ---- SVG Connectors ---- */
function drawConnectors() {
    const svg = document.getElementById('connectorSvg');
    const wrapper = document.querySelector('.flowchart-wrapper');
    if (!svg || !wrapper) return;

    // Clear existing
    svg.innerHTML = '';

    // Resize SVG to match wrapper
    const wrapperRect = wrapper.getBoundingClientRect();
    svg.setAttribute('width', wrapperRect.width);
    svg.setAttribute('height', wrapperRect.height);

    const connections = [
        // Home → Level 1 sections
        { from: 'node-home', to: 'node-menu' },
        { from: 'node-home', to: 'node-about' },
        { from: 'node-home', to: 'node-reservation' },
        { from: 'node-home', to: 'node-order' },
        { from: 'node-home', to: 'node-contact' },

        // Menu → categories
        { from: 'node-menu', to: 'node-appetizers' },
        { from: 'node-menu', to: 'node-mains' },
        { from: 'node-menu', to: 'node-desserts' },
        { from: 'node-menu', to: 'node-drinks' },

        // Reservation → confirm
        { from: 'node-reservation', to: 'node-confirm' },

        // Order → cart, checkout
        { from: 'node-order', to: 'node-cart' },
        { from: 'node-order', to: 'node-checkout' },

        // Contact → feedback
        { from: 'node-contact', to: 'node-feedback' },

        // Level 2 → Level 3
        { from: 'node-mains', to: 'node-dish-detail' },
        { from: 'node-checkout', to: 'node-order-success' },
    ];

    connections.forEach((conn, i) => {
        const fromEl = document.getElementById(conn.from);
        const toEl = document.getElementById(conn.to);
        if (!fromEl || !toEl) return;

        const fromRect = fromEl.getBoundingClientRect();
        const toRect = toEl.getBoundingClientRect();
        const wRect = wrapper.getBoundingClientRect();

        const x1 = fromRect.left + fromRect.width / 2 - wRect.left;
        const y1 = fromRect.bottom - wRect.top;
        const x2 = toRect.left + toRect.width / 2 - wRect.left;
        const y2 = toRect.top - wRect.top;

        // Curved path
        const midY = (y1 + y2) / 2;
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`);

        // Slightly different colours per level
        const levelColors = [
            'rgba(249, 115, 22, 0.3)',    // orange (from home)
            'rgba(59, 130, 246, 0.25)',    // blue (sections)
            'rgba(96, 165, 250, 0.25)',    // light blue (sub)
            'rgba(253, 186, 116, 0.3)',    // orange-light (action)
        ];

        let colorIdx = 0;
        if (conn.from === 'node-home') colorIdx = 0;
        else if (['node-menu', 'node-reservation', 'node-order', 'node-contact'].includes(conn.from)) colorIdx = 1;
        else colorIdx = 2;

        path.style.stroke = levelColors[colorIdx];
        path.style.strokeWidth = '2';
        path.style.strokeDasharray = '6 4';
        path.style.fill = 'none';
        path.style.animation = `dashFlow 1.8s linear infinite`;
        path.style.animationDelay = `${i * 0.1}s`;

        svg.appendChild(path);
    });
}

/* ---- Intersection Observer for scroll animation ---- */
function observeNodes() {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.style.animationPlayState = 'running';
                }
            });
        },
        { threshold: 0.15 }
    );

    document.querySelectorAll('.flow-node, .journey-card, .block-card').forEach((node) => {
        observer.observe(node);
    });
}

/* ---- Journey Flow Step Animation ---- */
function animateJourneyFlows() {
    const cards = document.querySelectorAll('.journey-card');
    if (!cards.length) return;

    let isAnimating = false;
    let animationFrameId = null;

    function resetCard(card) {
        card.classList.remove('journey-playing', 'journey-complete');
        card.style.setProperty('--progress', '0%');
        card.querySelectorAll('.journey-step').forEach(s => {
            s.classList.remove('step-active', 'step-visited');
        });
        card.querySelectorAll('.journey-arrow').forEach(a => {
            a.classList.remove('arrow-active', 'arrow-visited');
        });
    }

    function animateCard(card) {
        return new Promise(resolve => {
            const steps = card.querySelectorAll('.journey-step');
            const arrows = card.querySelectorAll('.journey-arrow');
            const totalSteps = steps.length;
            let currentStep = 0;

            resetCard(card);
            card.classList.add('journey-playing');

            function nextStep() {
                if (currentStep >= totalSteps) {
                    // All steps done — mark complete
                    card.classList.add('journey-complete');
                    card.classList.remove('journey-playing');
                    // Hold the completed state for 1.8s
                    setTimeout(() => {
                        resetCard(card);
                        resolve();
                    }, 1800);
                    return;
                }

                // Mark previous steps as visited
                if (currentStep > 0) {
                    steps[currentStep - 1].classList.remove('step-active');
                    steps[currentStep - 1].classList.add('step-visited');
                }

                // Activate current step
                steps[currentStep].classList.add('step-active');

                // Activate the arrow BEFORE this step (between previous and current)
                if (currentStep > 0 && arrows[currentStep - 1]) {
                    arrows[currentStep - 1].classList.remove('arrow-active');
                    arrows[currentStep - 1].classList.add('arrow-visited');
                }

                // Activate arrow AFTER this step (pointing to next)
                if (arrows[currentStep]) {
                    arrows[currentStep].classList.add('arrow-active');
                }

                // Update progress bar
                const progress = ((currentStep + 1) / totalSteps) * 100;
                card.style.setProperty('--progress', progress + '%');
                const afterEl = card.querySelector('::after');
                card.style.cssText += `--progress: ${progress}%`;

                currentStep++;
                setTimeout(nextStep, 850);
            }

            // Small initial delay before starting
            setTimeout(nextStep, 400);
        });
    }

    async function runLoop() {
        isAnimating = true;
        while (isAnimating) {
            for (const card of cards) {
                if (!isAnimating) break;
                await animateCard(card);
                // Small gap between cards
                await new Promise(r => setTimeout(r, 500));
            }
            // Pause before restarting the full loop
            await new Promise(r => setTimeout(r, 1200));
        }
    }

    // Use IntersectionObserver to start/stop the animation
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !isAnimating) {
                    runLoop();
                } else if (!entry.isIntersecting && isAnimating) {
                    isAnimating = false;
                    cards.forEach(resetCard);
                }
            });
        },
        { threshold: 0.2 }
    );

    // Observe the section
    const section = document.querySelector('.summary-section');
    if (section) observer.observe(section);
}

/* ---- Block Preview Modal ---- */
function initBlockPreviews() {
    const modal = document.getElementById('blockModal');
    const modalIcon = document.getElementById('modalIcon');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');
    const modalClose = document.getElementById('modalClose');

    if (!modal) return;

    // Block data — each has icon, title, and HTML mockup
    const blockData = {
        hero: {
            icon: '🖼️',
            title: 'Hero Section — Example',
            html: `
                <p class="modal-label">Live Preview</p>
                <div class="mockup-preview">
                    <div class="mock-navbar">
                        <div class="mock-navbar-logo">🍽️ Samudra Rasa</div>
                        <div class="mock-navbar-links">
                            <span>Home</span><span>Menu</span><span>Reservation</span><span>Contact</span>
                        </div>
                    </div>
                    <div class="mock-hero">
                        <h3>Experience the Taste of the Ocean</h3>
                        <p>Fresh seafood, crafted with love — reserve your table today</p>
                        <span class="mock-btn mock-btn-primary">Reserve a Table</span>
                        <span class="mock-btn mock-btn-secondary">View Menu</span>
                    </div>
                </div>
                <p style="margin-top:16px;font-size:0.82rem;color:#475569;line-height:1.6">
                    <strong>Key elements:</strong> Full-width background, bold headline text, subtitle description, and one or two call-to-action buttons. The hero is the first thing visitors see — it sets the tone for the entire website.
                </p>
            `
        },
        navbar: {
            icon: '🧭',
            title: 'Navigation Bar — Example',
            html: `
                <p class="modal-label">Style 1 — Dark Navbar</p>
                <div class="mockup-preview" style="margin-bottom:16px">
                    <div class="mock-navbar">
                        <div class="mock-navbar-logo">🍽️ Samudra Rasa</div>
                        <div class="mock-navbar-links">
                            <span>Home</span><span>Menu</span><span>About</span><span>Reservation</span><span>Contact</span>
                        </div>
                    </div>
                </div>
                <p class="modal-label">Style 2 — Light Navbar</p>
                <div class="mockup-preview">
                    <div class="mock-navbar" style="background:white;border-bottom:1px solid rgba(0,0,0,0.08)">
                        <div class="mock-navbar-logo" style="color:#ea580c">🍽️ Samudra Rasa</div>
                        <div class="mock-navbar-links">
                            <span style="color:#1e293b">Home</span>
                            <span style="color:#64748b">Menu</span>
                            <span style="color:#64748b">About</span>
                            <span style="color:#64748b">Reservation</span>
                            <span style="color:#64748b">Contact</span>
                        </div>
                    </div>
                </div>
                <p style="margin-top:16px;font-size:0.82rem;color:#475569;line-height:1.6">
                    <strong>Key elements:</strong> Logo/brand name on the left, navigation links on the right. It stays at the top of every page so users can always find their way around. Can be dark or light themed.
                </p>
            `
        },
        cards: {
            icon: '🃏',
            title: 'Cards — Example',
            html: `
                <p class="modal-label">Menu Dish Cards</p>
                <div class="mockup-preview">
                    <div class="mock-cards">
                        <div class="mock-card-item">
                            <div class="mock-card-img" style="background:linear-gradient(135deg,#fef3c7,#fde68a)">🍤</div>
                            <div class="mock-card-body">
                                <h4>Garlic Butter Shrimp</h4>
                                <p>Pan-seared with herbs</p>
                                <p class="mock-card-price">$18.99</p>
                            </div>
                        </div>
                        <div class="mock-card-item">
                            <div class="mock-card-img" style="background:linear-gradient(135deg,#dbeafe,#bfdbfe)">🐟</div>
                            <div class="mock-card-body">
                                <h4>Grilled Salmon</h4>
                                <p>With lemon dill sauce</p>
                                <p class="mock-card-price">$24.99</p>
                            </div>
                        </div>
                        <div class="mock-card-item">
                            <div class="mock-card-img" style="background:linear-gradient(135deg,#fce7f3,#fbcfe8)">🦞</div>
                            <div class="mock-card-body">
                                <h4>Lobster Thermidor</h4>
                                <p>Classic French style</p>
                                <p class="mock-card-price">$38.99</p>
                            </div>
                        </div>
                    </div>
                </div>
                <p style="margin-top:16px;font-size:0.82rem;color:#475569;line-height:1.6">
                    <strong>Key elements:</strong> Image/icon area at the top, title, short description, and price. Cards are reusable — the same layout works for menu items, team members, or testimonials. They're usually displayed in a grid.
                </p>
            `
        },
        forms: {
            icon: '📝',
            title: 'Forms — Example',
            html: `
                <p class="modal-label">Reservation Booking Form</p>
                <div class="mockup-preview">
                    <div class="mock-form">
                        <div class="mock-form-row">
                            <div class="mock-input">👤 Full Name</div>
                            <div class="mock-input">📧 Email Address</div>
                        </div>
                        <div class="mock-form-row">
                            <div class="mock-input">📅 Date</div>
                            <div class="mock-input">⏰ Time</div>
                        </div>
                        <div class="mock-form-row">
                            <div class="mock-input">👥 Number of Guests</div>
                            <div class="mock-input">📞 Phone Number</div>
                        </div>
                        <div class="mock-textarea">💬 Special Requests (allergies, seating preference...)</div>
                        <span class="mock-btn mock-btn-primary">Book My Table</span>
                    </div>
                </div>
                <p style="margin-top:16px;font-size:0.82rem;color:#475569;line-height:1.6">
                    <strong>Key elements:</strong> Input fields arranged in rows, labels/placeholders, a text area for longer messages, and a submit button. Forms collect user data — used for reservations, contact messages, and online orders.
                </p>
            `
        },
        buttons: {
            icon: '🔘',
            title: 'Buttons & CTAs — Example',
            html: `
                <p class="modal-label">Button Styles</p>
                <div class="mockup-preview">
                    <div class="mock-buttons-grid">
                        <span class="mock-btn mock-btn-primary">Reserve a Table</span>
                        <span class="mock-btn mock-btn-blue">View Menu</span>
                        <span class="mock-btn mock-btn-outline">Learn More</span>
                        <span class="mock-btn" style="background:#1e293b;color:white">Order Now</span>
                        <span class="mock-btn" style="background:#16a34a;color:white">Submit ✓</span>
                        <span class="mock-btn" style="background:transparent;border:2px solid #ea580c;color:#ea580c">Call Us</span>
                    </div>
                </div>
                <p style="margin-top:16px;font-size:0.82rem;color:#475569;line-height:1.6">
                    <strong>Key elements:</strong> Buttons come in different styles — <em>primary</em> (filled, stands out), <em>secondary</em> (outlined, less emphasis), and <em>text</em> buttons. CTA stands for "Call to Action" — it tells the user what to do next.
                </p>
            `
        },
        footer: {
            icon: '🏗️',
            title: 'Footer — Example',
            html: `
                <p class="modal-label">Restaurant Footer</p>
                <div class="mockup-preview">
                    <div class="mock-footer">
                        <div>
                            <h4>🍽️ Samudra Rasa</h4>
                            <p>Fresh seafood restaurant serving the finest ocean flavors since 2020. Located in the heart of the city.</p>
                        </div>
                        <div>
                            <h4>Opening Hours</h4>
                            <p>Mon–Fri: 11am – 10pm<br>Sat–Sun: 10am – 11pm</p>
                        </div>
                        <div>
                            <h4>Contact</h4>
                            <p>📍 123 Ocean Drive<br>📞 (021) 555-0123<br>📧 hello@samudra.com</p>
                        </div>
                        <div class="mock-footer-bottom">© 2026 Samudra Rasa. All rights reserved.</div>
                    </div>
                </div>
                <p style="margin-top:16px;font-size:0.82rem;color:#475569;line-height:1.6">
                    <strong>Key elements:</strong> Typically has 3-4 columns — brand info, opening hours, contact details, and social media links. The copyright line sits at the very bottom. The footer appears on every page.
                </p>
            `
        },
        testimonials: {
            icon: '⭐',
            title: 'Testimonials — Example',
            html: `
                <p class="modal-label">Customer Reviews</p>
                <div class="mockup-preview">
                    <div class="mock-testimonials">
                        <div class="mock-testimonial-item">
                            <div class="mock-stars">★★★★★</div>
                            <blockquote>"The best seafood I've ever had! The Garlic Butter Shrimp was absolutely divine. Will definitely come back!"</blockquote>
                            <cite>— Sarah M.</cite>
                        </div>
                        <div class="mock-testimonial-item">
                            <div class="mock-stars">★★★★★</div>
                            <blockquote>"Amazing atmosphere and incredible food. The staff was so friendly and the ocean view made it perfect."</blockquote>
                            <cite>— James K.</cite>
                        </div>
                        <div class="mock-testimonial-item">
                            <div class="mock-stars">★★★★☆</div>
                            <blockquote>"Great place for a date night! The lobster was fresh and the desserts were to die for."</blockquote>
                            <cite>— Anita R.</cite>
                        </div>
                        <div class="mock-testimonial-item">
                            <div class="mock-stars">★★★★★</div>
                            <blockquote>"We hosted our anniversary dinner here. Everything was perfect from start to finish!"</blockquote>
                            <cite>— David & Lisa</cite>
                        </div>
                    </div>
                </div>
                <p style="margin-top:16px;font-size:0.82rem;color:#475569;line-height:1.6">
                    <strong>Key elements:</strong> Star ratings, a customer quote in italics, and the person's name. Displayed in cards or a carousel. Testimonials build trust and show that real people love the restaurant.
                </p>
            `
        },
        map: {
            icon: '🗺️',
            title: 'Map & Location — Example',
            html: `
                <p class="modal-label">Location Section</p>
                <div class="mockup-preview">
                    <div class="mock-map">
                        <div class="mock-map-placeholder">📍</div>
                        <div class="mock-map-info">
                            <h4>Find Us</h4>
                            <p>📍 123 Ocean Drive, Seaside District, Jakarta 12345</p>
                            <p>📞 (021) 555-0123</p>
                            <p>📧 hello@samudra.com</p>
                            <p style="margin-top:10px"><span class="mock-btn mock-btn-blue" style="padding:6px 16px;font-size:0.75rem">Get Directions</span></p>
                        </div>
                    </div>
                </div>
                <p style="margin-top:16px;font-size:0.82rem;color:#475569;line-height:1.6">
                    <strong>Key elements:</strong> An embedded Google Map on one side, with address, phone, email, and a "Get Directions" button on the other. This helps customers find the restaurant easily.
                </p>
            `
        },
        gallery: {
            icon: '🖼️',
            title: 'Image Gallery — Example',
            html: `
                <p class="modal-label">Photo Gallery Grid</p>
                <div class="mockup-preview">
                    <div class="mock-gallery">
                        <div class="mock-gallery-item">🍣</div>
                        <div class="mock-gallery-item">🍷</div>
                        <div class="mock-gallery-item">🍝</div>
                        <div class="mock-gallery-item">🏖️</div>
                        <div class="mock-gallery-item">👨‍🍳</div>
                        <div class="mock-gallery-item">🍰</div>
                    </div>
                </div>
                <p style="margin-top:16px;font-size:0.82rem;color:#475569;line-height:1.6">
                    <strong>Key elements:</strong> A grid of images showing food, the restaurant interior, staff, and atmosphere. Images can open in a lightbox when clicked. A gallery lets visitors "experience" the restaurant before visiting.
                </p>
            `
        }
    };

    // Open modal on card click
    document.querySelectorAll('.block-card[data-block]').forEach(card => {
        card.addEventListener('click', () => {
            const blockId = card.getAttribute('data-block');
            const data = blockData[blockId];
            if (!data) return;

            modalIcon.textContent = data.icon;
            modalTitle.textContent = data.title;
            modalBody.innerHTML = data.html;
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    // Close modal
    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    modalClose.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
    });
}
