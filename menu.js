// Main menu (index.html, dues.html): opens and closes the Events / About dropdowns and the ☰ phone menu.
// The menu itself is the <nav class="dd-nav"> in each page; its styles are at the end of styles.css.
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

    // Arriving from another page with a #section in the address (e.g. Pay Dues -> Events -> Calendar):
    // the browser puts the section at the very top, hidden under the sticky header. Leave room for the
    // header, and line it up again once the page has loaded (pictures above it change the page height).
    const header = document.querySelector('header');
    function headerRoom() {
        document.documentElement.style.scrollPaddingTop = header.offsetHeight + 'px';
    }
    headerRoom();
    window.addEventListener('resize', headerRoom);
    if (location.hash) {
        window.addEventListener('load', function () {
            const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
            if (!target) return;
            target.scrollIntoView();
            setTimeout(function () { target.scrollIntoView(); }, 600);
        });
    }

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
