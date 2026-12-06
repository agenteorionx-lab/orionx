// OrionX Interactive & Analytics Engine
(function () {
    'use strict';

    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Unified event tracking (dataLayer + GA4 + Meta Pixel)
    function trackEvent(eventName, params) {
        const payload = Object.assign({ page_path: window.location.pathname }, params || {});
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push(Object.assign({ event: eventName }, payload));

        if (typeof window.gtag === 'function') {
            window.gtag('event', eventName, payload);
        }

        if (typeof window.fbq === 'function' && eventName === 'whatsapp_clicked') {
            window.fbq('track', 'Contact', { content_name: payload.cta_location || 'whatsapp' });
        }
    }

    // Track clicks on elements with data-track attributes and WhatsApp links
    function initAnalyticsTracking() {
        document.addEventListener('click', function (e) {
            const target = e.target.closest('a, button');
            if (!target) return;

            const trackType = target.getAttribute('data-track');
            const location = target.getAttribute('data-location') || 'page';
            const label = target.getAttribute('data-label') || (target.textContent || '').trim().slice(0, 60);
            const href = target.getAttribute('href') || '';

            if (href.includes('wa.me/')) {
                trackEvent('whatsapp_clicked', {
                    cta_text: label,
                    cta_location: location
                });
                return;
            }

            if (trackType) {
                trackEvent(trackType, {
                    cta_text: label,
                    cta_location: location,
                    destination_url: href || undefined
                });
            }
        });
    }

    // Hero X subtle parallax/drag interactivity (desktop only, respects reduced-motion)
    function initHeroInteractivity() {
        if (prefersReducedMotion || window.innerWidth < 768) return;
        const heroXImg = document.getElementById('hero-x-img');
        if (!heroXImg) return;

        let isDragging = false;
        let previousX = 0;
        let previousY = 0;
        let rotX = 0;
        let rotY = 0;

        heroXImg.addEventListener('dragstart', function (e) { e.preventDefault(); });
        heroXImg.style.cursor = 'grab';

        heroXImg.addEventListener('mousemove', function (e) {
            if (isDragging) return;
            const rect = heroXImg.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            const percentX = (e.clientX - centerX) / (rect.width / 2);
            const percentY = (e.clientY - centerY) / (rect.height / 2);
            heroXImg.style.transition = 'transform 0.15s ease-out';
            heroXImg.style.transform = `rotateX(${percentY * -16}deg) rotateY(${percentX * 16}deg)`;
        });

        heroXImg.addEventListener('mouseleave', function () {
            if (isDragging) return;
            heroXImg.style.transition = 'transform 0.5s ease-out';
            heroXImg.style.transform = 'rotateX(0deg) rotateY(0deg)';
        });

        heroXImg.addEventListener('mousedown', function (e) {
            isDragging = true;
            heroXImg.style.transition = 'none';
            heroXImg.style.cursor = 'grabbing';
            previousX = e.clientX;
            previousY = e.clientY;
        });

        window.addEventListener('mousemove', function (e) {
            if (!isDragging) return;
            const deltaX = e.clientX - previousX;
            const deltaY = e.clientY - previousY;
            rotY += deltaX * 0.45;
            rotX -= deltaY * 0.45;
            heroXImg.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
            previousX = e.clientX;
            previousY = e.clientY;
        });

        window.addEventListener('mouseup', function () {
            if (!isDragging) return;
            isDragging = false;
            heroXImg.style.cursor = 'grab';
            heroXImg.style.transition = 'transform 0.7s ease-out';
            rotX = 0;
            rotY = 0;
            heroXImg.style.transform = 'rotateX(0deg) rotateY(0deg)';
        });
    }

    // Mobile menu accessibility (Escape key & outside click)
    function initMobileMenuA11y() {
        document.addEventListener('keydown', function (e) {
            if (e.key !== 'Escape') return;
            const menu = document.getElementById('mobile-menu');
            const btn = document.getElementById('mobile-menu-btn');
            if (menu && !menu.classList.contains('hidden')) {
                menu.classList.add('hidden');
                if (btn) {
                    btn.setAttribute('aria-expanded', 'false');
                    btn.focus();
                }
            }
        });
    }

    window.addEventListener('DOMContentLoaded', function () {
        initAnalyticsTracking();
        initMobileMenuA11y();
    });

    window.addEventListener('load', function () {
        setTimeout(initHeroInteractivity, 120);
    });
})();
