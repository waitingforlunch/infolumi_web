// ============================================================
// INFOLUMI — shared interactions (header / reveal / count / parallax)
// ============================================================
(function () {
    // header scroll state
    const header = document.getElementById('header');
    if (header) {
        const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
    }

    // reveal on scroll
    const revealEls = [...document.querySelectorAll('[data-reveal]')];
    const io = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(el => io.observe(el));
    const revealInView = () => {
        const h = window.innerHeight || document.documentElement.clientHeight;
        revealEls.forEach(el => {
            const r = el.getBoundingClientRect();
            if (r.top < h * 0.94 && r.bottom > 0) { el.classList.add('in'); io.unobserve(el); }
        });
    };
    requestAnimationFrame(revealInView);
    window.addEventListener('load', revealInView);

    // count-up metrics
    const countIO = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (!e.isIntersecting) return;
            const el = e.target;
            countIO.unobserve(el);
            const to = parseInt(el.dataset.to, 10);
            if (el.hasAttribute('data-plain')) { el.textContent = to; return; }
            const dur = 1400, t0 = performance.now();
            const tick = (now) => {
                const p = Math.min((now - t0) / dur, 1);
                const eased = 1 - Math.pow(1 - p, 3);
                el.textContent = Math.round(to * eased);
                if (p < 1) requestAnimationFrame(tick);
                else el.textContent = to;
            };
            requestAnimationFrame(tick);
        });
    }, { threshold: 0.6 });
    document.querySelectorAll('.count').forEach(el => countIO.observe(el));

    // subtle parallax
    const parallax = document.querySelectorAll('[data-parallax]');
    const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!mqReduce && parallax.length) {
        let ticking = false;
        window.addEventListener('scroll', () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
                parallax.forEach(img => {
                    const r = img.getBoundingClientRect();
                    const off = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
                    img.style.transform = `scale(1.12) translateY(${(-off * 26).toFixed(2)}px)`;
                });
                ticking = false;
            });
        }, { passive: true });
    }

    // directory scrollspy + smooth scroll (journal page)
    const dirLinks = [...document.querySelectorAll('[data-dir-link]')];
    if (dirLinks.length) {
        const cats = dirLinks.map(a => document.getElementById(a.dataset.dirLink)).filter(Boolean);
        dirLinks.forEach(a => a.addEventListener('click', (e) => {
            const t = document.getElementById(a.dataset.dirLink);
            if (!t) return;
            e.preventDefault();
            const y = t.getBoundingClientRect().top + window.scrollY - 150;
            window.scrollTo({ top: y, behavior: 'smooth' });
        }));
        const navTrack = document.querySelector('.dir-nav-track');
        const spy = () => {
            const mid = window.scrollY + 170;
            let cur = cats[0];
            for (const c of cats) { if (c.offsetTop <= mid) cur = c; }
            dirLinks.forEach(a => {
                const on = cur && a.dataset.dirLink === cur.id;
                a.classList.toggle('active', on);
                if (on && navTrack) {
                    const want = a.offsetLeft - (navTrack.clientWidth - a.offsetWidth) / 2;
                    navTrack.scrollTo({ left: Math.max(0, want), behavior: 'smooth' });
                }
            });
        };
        spy();
        window.addEventListener('scroll', spy, { passive: true });
    }
    // approach rows — tap to expand on touch / no-hover devices
    const approachRows = [...document.querySelectorAll('.approach-row')];
    if (approachRows.length && !window.matchMedia('(hover: hover)').matches) {
        approachRows.forEach(row => {
            row.addEventListener('click', () => {
                const wasOpen = row.classList.contains('open');
                approachRows.forEach(r => r.classList.remove('open'));
                if (!wasOpen) row.classList.add('open');
            });
        });
    }
})();
