/* =========================================================
   Lesson 19.5 — Array of Objects & Null Cells
   script.js — Complete & Stable
   ========================================================= */

(function () {
    "use strict";

    /* ── LOADER: guaranteed gone in max 1.5 s ── */
    function hideLoader() {
        var preloader = document.querySelector('.preloader');
        if (!preloader) return;
        preloader.style.transition = 'opacity 0.6s ease';
        preloader.style.opacity = '0';
        preloader.style.pointerEvents = 'none';
        setTimeout(function () {
            preloader.style.display = 'none';
        }, 650);
    }

    // Hide loader at 1.5 s no matter what
    var loaderTimer = setTimeout(hideLoader, 1500);

    /* ── RUN AFTER DOM IS READY ── */
    function init() {
        clearTimeout(loaderTimer);
        hideLoader();

        /* ── Custom cursor glow ── */
        var cursor = document.querySelector('.cursor-glow');
        if (cursor && window.matchMedia && window.matchMedia('(pointer:fine)').matches) {
            document.addEventListener('mousemove', function (e) {
                cursor.style.left = e.clientX + 'px';
                cursor.style.top  = e.clientY + 'px';
            });

            var hoverEls = document.querySelectorAll('a, button, .glass-card, .exercise-card');
            hoverEls.forEach(function (el) {
                el.addEventListener('mouseenter', function () {
                    cursor.style.transform  = 'translate(-50%, -50%) scale(1.8)';
                    cursor.style.background = 'radial-gradient(circle, rgba(0,180,216,0.2) 0%, rgba(0,0,0,0) 70%)';
                });
                el.addEventListener('mouseleave', function () {
                    cursor.style.transform  = 'translate(-50%, -50%) scale(1)';
                    cursor.style.background = 'radial-gradient(circle, rgba(157,78,221,0.15) 0%, rgba(0,0,0,0) 70%)';
                });
            });
        }

        /* ── Nav scroll class + progress bar ── */
        var nav         = document.querySelector('.glass-nav');
        var progressBar = document.getElementById('progressBar');

        function onScroll() {
            if (!nav) return;

            // Sticky nav style
            if (window.scrollY > 50) {
                nav.classList.add('scrolled');
            } else {
                nav.classList.remove('scrolled');
            }

            // Progress bar
            if (progressBar) {
                var winScroll = document.body.scrollTop || document.documentElement.scrollTop;
                var height    = document.documentElement.scrollHeight - document.documentElement.clientHeight;
                var pct       = height > 0 ? (winScroll / height) * 100 : 0;
                progressBar.style.width = pct + '%';
            }

            // Scroll-spy for nav + rail
            updateScrollSpy();
        }

        window.addEventListener('scroll', onScroll, { passive: true });

        /* ── Scroll-spy ── */
        var chapters = document.querySelectorAll('.content-section[id], .hero-section[id]');
        var navLinks  = document.querySelectorAll('.nav-chapters a, .chapter-rail a');

        function updateScrollSpy() {
            var current = '';
            chapters.forEach(function (ch) {
                if (window.scrollY >= ch.offsetTop - 350) {
                    current = ch.getAttribute('id') || '';
                }
            });
            navLinks.forEach(function (link) {
                link.classList.remove('active');
                if (link.getAttribute('href') === '#' + current) {
                    link.classList.add('active');
                }
            });
        }

        // Run once on page load
        updateScrollSpy();

        /* ── Smooth scroll for nav links ── */
        navLinks.forEach(function (link) {
            link.addEventListener('click', function (e) {
                var href = link.getAttribute('href');
                if (href && href.startsWith('#')) {
                    var target = document.querySelector(href);
                    if (target) {
                        e.preventDefault();
                        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                }
            });
        });

        /* ── Section reveal (CSS class approach — no GSAP dependency) ── */
        var sections = document.querySelectorAll('.content-section');

        if ('IntersectionObserver' in window) {
            var sectionObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('in-view');
                        sectionObserver.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.08, rootMargin: '0px 0px -60px 0px' });

            sections.forEach(function (sec) {
                sectionObserver.observe(sec);
            });
        } else {
            // Fallback: show all immediately
            sections.forEach(function (sec) {
                sec.classList.add('in-view');
            });
        }

        /* ── Memory box staggered reveal ── */
        var memBoxes = document.querySelectorAll('.memory-box');

        if ('IntersectionObserver' in window) {
            var boxObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        var el = entry.target;
                        el.style.transition = 'opacity 0.6s ease, transform 0.6s cubic-bezier(0.34,1.56,0.64,1)';
                        el.style.opacity = '1';
                        el.style.transform = 'translateY(0) scale(1)';
                        boxObserver.unobserve(el);
                    }
                });
            }, { threshold: 0.1 });

            memBoxes.forEach(function (box) {
                box.style.opacity  = '0';
                box.style.transform = 'translateY(30px) scale(0.95)';
                boxObserver.observe(box);
            });
        }

        /* ── GSAP extra polish (only if GSAP is loaded) ── */
        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
            try {
                gsap.registerPlugin(ScrollTrigger);

                // Hero content entrance
                gsap.from('.hero-content > *', {
                    y: 40,
                    opacity: 0,
                    duration: 0.9,
                    stagger: 0.18,
                    ease: 'power3.out',
                    delay: 0.3
                });

                // Chapter dividers
                gsap.utils.toArray('.chapter-divider').forEach(function (el) {
                    gsap.from(el, {
                        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
                        y: 30,
                        opacity: 0,
                        duration: 0.7,
                        ease: 'power2.out'
                    });
                });

                // Exercise cards stagger
                gsap.utils.toArray('.exercises-grid').forEach(function (grid) {
                    var cards = grid.querySelectorAll('.exercise-card');
                    gsap.from(cards, {
                        scrollTrigger: { trigger: grid, start: 'top 80%', once: true },
                        y: 25,
                        opacity: 0,
                        duration: 0.5,
                        stagger: 0.07,
                        ease: 'power2.out'
                    });
                });

            } catch (e) {
                // GSAP error — silently continue, CSS fallback already works
                console.warn('GSAP animation issue (non-critical):', e.message);
            }
        }
    }

    /* ── Kick off ── */
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        // DOM already ready (script loaded at bottom)
        init();
    }

}());
