(() => {
    const root = document.documentElement;
    const header = document.getElementById('header');
    const navbar = document.getElementById('navbar');
    const menuToggle = document.getElementById('menu-toggle');
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    const toast = document.getElementById('toast');

    // 1. Theme Persistence (Dark Obsidian <-> Clean Light)
    const savedTheme = localStorage.getItem('mfk_theme') || 'dark';
    applyTheme(savedTheme);

    function applyTheme(theme) {
        root.setAttribute('data-theme', theme);
        localStorage.setItem('mfk_theme', theme);
        if (themeIcon) {
            themeIcon.className = theme === 'dark' ? 'bx bx-sun' : 'bx bx-moon';
        }
    }

    themeToggle?.addEventListener('click', () => {
        const nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme);
    });

    // 2. Mobile Navigation Drawer
    menuToggle?.addEventListener('click', () => {
        const isOpen = navbar.classList.toggle('open');
        menuToggle.setAttribute('aria-expanded', String(isOpen));
        const icon = menuToggle.querySelector('i');
        if (icon) icon.className = isOpen ? 'bx bx-x' : 'bx bx-menu';
    });

    document.querySelectorAll('.nav-link').forEach((link) => {
        link.addEventListener('click', () => {
            navbar.classList.remove('open');
            menuToggle?.setAttribute('aria-expanded', 'false');
            const icon = menuToggle?.querySelector('i');
            if (icon) icon.className = 'bx bx-menu';
        });
    });

    // 3. Sticky Header & Active Section Scrollspy
    const sections = document.querySelectorAll('main section[id]');
    const navLinks = document.querySelectorAll('.navbar .nav-link');

    function handleScroll() {
        const scrollY = window.scrollY;
        header?.classList.toggle('scrolled', scrollY > 30);

        let currentId = 'home';
        sections.forEach((sec) => {
            const top = sec.offsetTop - 130;
            if (scrollY >= top) {
                currentId = sec.getAttribute('id') || 'home';
            }
        });

        navLinks.forEach((link) => {
            const href = link.getAttribute('href');
            link.classList.toggle('active', href === `#${currentId}`);
        });
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // 4. Hero Focus Rotator
    const rotatorEl = document.getElementById('rotator-text');
    const focuses = [
        '18-Service AI Agent Orchestration',
        '.NET Core (C#) & gRPC Microservices',
        'Angular, React & Next.js 14 Portals',
        'Cloud-Native AKS & Istio Deployments'
    ];
    let focusIndex = 0;

    if (rotatorEl) {
        setInterval(() => {
            rotatorEl.style.opacity = '0';
            setTimeout(() => {
                focusIndex = (focusIndex + 1) % focuses.length;
                rotatorEl.textContent = focuses[focusIndex];
                rotatorEl.style.opacity = '1';
            }, 240);
        }, 3200);
    }

    // 5. Architecture Blueprint Tabs
    const archTabs = document.querySelectorAll('.arch-tab');
    const archPanels = document.querySelectorAll('.arch-panel');

    archTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.arch;
            archTabs.forEach((t) => {
                const active = t === tab;
                t.classList.toggle('active', active);
                t.setAttribute('aria-selected', String(active));
            });
            archPanels.forEach((panel) => {
                panel.classList.toggle('active', panel.id === `arch-${target}`);
            });
        });
    });

    // 6. Project Category Filters
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;
            filterButtons.forEach((b) => b.classList.toggle('active', b === btn));

            projectCards.forEach((card) => {
                const categories = (card.dataset.category || '').split(' ');
                const show = filter === 'all' || categories.includes(filter);
                card.classList.toggle('hidden', !show);
            });
        });
    });

    // 7. Scroll Reveal Animation
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('revealed');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1 }
        );
        revealEls.forEach((el) => observer.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add('revealed'));
    }

    // 8. Toast Helper & Copy-to-Clipboard
    let toastTimer;
    function showToast(message) {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
    }

    document.querySelectorAll('.copy-btn[data-copy]').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const value = btn.dataset.copy || '';
            try {
                await navigator.clipboard.writeText(value);
                showToast(`Copied "${value}" to clipboard`);
            } catch {
                showToast(`Copy: ${value}`);
            }
        });
    });

    // 9. Contact Form -> Mailto Composer
    const contactForm = document.getElementById('contact-form');
    contactForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('sender-name')?.value.trim() || '';
        const email = document.getElementById('sender-email')?.value.trim() || '';
        const subject = document.getElementById('message-subject')?.value.trim() || 'Portfolio Inquiry';
        const message = document.getElementById('message-body')?.value.trim() || '';

        const body = `Hi Mohamed Farhan,\n\n${message}\n\nBest regards,\n${name} (${email})`;
        const mailtoUrl = `mailto:farhanamfk@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.location.href = mailtoUrl;
        showToast('Opening your email client...');
    });

    // 10. Footer Year
    const footerYear = document.getElementById('footer-year');
    if (footerYear) {
        footerYear.textContent = String(new Date().getFullYear());
    }

    // 11. Progressive Live GitHub Sync (Non-blocking, falls back cleanly to verified snapshot)
    async function hydrateGitHubStats() {
        const repoCountEl = document.getElementById('gh-repo-count');
        const metricReposEl = document.getElementById('metric-repos');
        const syncStatusEl = document.getElementById('gh-sync-status');

        try {
            const res = await fetch('https://api.github.com/users/farhan629');
            if (!res.ok) return;
            const user = await res.json();
            if (typeof user.public_repos === 'number') {
                if (repoCountEl) repoCountEl.textContent = String(user.public_repos);
                if (metricReposEl) metricReposEl.textContent = String(user.public_repos);
                if (syncStatusEl) syncStatusEl.textContent = 'Live GitHub Sync';
            }
        } catch {
            // Keep verified snapshot if offline or rate-limited
        }
    }

    hydrateGitHubStats();
})();
