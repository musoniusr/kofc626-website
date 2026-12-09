// TEST MENU for menu-test/index.html only: opens and closes the dropdowns and the ☰ phone menu.
document.addEventListener('DOMContentLoaded', function () {
    const nav = document.querySelector('.dd-nav');
    if (!nav) return;
    const toggle = nav.querySelector('.menu-toggle');
    const groups = nav.querySelectorAll('.has-sub');

    function closeGroups(except) {
        groups.forEach(function (li) {
            if (li === except) return;
            li.classList.remove('open');
            li.querySelector('.sub-toggle').setAttribute('aria-expanded', 'false');
        });
    }

    function closeAll() {
        closeGroups();
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
    }

    // ☰ button (phones)
    toggle.addEventListener('click', function () {
        const open = nav.classList.toggle('open');
        toggle.setAttribute('aria-expanded', String(open));
        if (!open) closeGroups();
    });

    // Events ▾ / Members ▾ (only one open at a time)
    groups.forEach(function (li) {
        const btn = li.querySelector('.sub-toggle');
        btn.addEventListener('click', function () {
            const open = !li.classList.contains('open');
            closeGroups(li);
            li.classList.toggle('open', open);
            btn.setAttribute('aria-expanded', String(open));
        });
    });

    // Picking a link closes the menu. This runs in the capture phase, i.e. BEFORE
    // script.js's smooth-scroll handler, so it measures the header once it is short again.
    nav.addEventListener('click', function (e) {
        if (e.target.closest('a')) {
            closeAll();
            nav.classList.add('no-hover');   // don't let the mouse, still over the box, hold it open
        }
    }, true);

    // Fix for a bug the live site has too: pictures load only as you scroll toward them, which
    // makes the page grow during the smooth scroll, so it stops short of the section (by ~650px
    // on a phone). When the scroll ends, check where we landed and finish the trip.
    let pending = null;
    nav.addEventListener('click', function (e) {
        const a = e.target.closest('a');
        const href = a && a.getAttribute('href');
        if (!href || !href.startsWith('#')) return;
        pending = href;
        if (!('onscrollend' in window)) setTimeout(settle, 1000);
    }, true);
    function settle() {
        if (!pending) return;
        const target = document.querySelector(pending);
        pending = null;
        if (!target) return;
        const off = target.getBoundingClientRect().top - document.querySelector('header').offsetHeight;
        if (Math.abs(off) > 5) window.scrollBy({ top: off, behavior: 'smooth' });
    }
    window.addEventListener('scrollend', settle);

    nav.addEventListener('mouseleave', function () {
        nav.classList.remove('no-hover');
    });

    // Click or tap elsewhere, or press Esc: close.
    document.addEventListener('click', function (e) {
        if (!nav.contains(e.target)) closeAll();
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeAll();
    });
});
