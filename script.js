/* ===================================================
   ALIVIATECH — Script principal
   =================================================== */

(function () {
    var isEN = document.documentElement.lang === 'en';

    /* ----- Menu mobile ----- */
    var toggle = document.querySelector('.menu-toggle');
    var nav = document.getElementById('main-nav');
    if (toggle && nav) {
        toggle.addEventListener('click', function () {
            var open = nav.classList.toggle('open');
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
        document.addEventListener('click', function (e) {
            if (nav.classList.contains('open') && !nav.contains(e.target) && !toggle.contains(e.target)) {
                nav.classList.remove('open');
                toggle.setAttribute('aria-expanded', 'false');
            }
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && nav.classList.contains('open')) {
                nav.classList.remove('open');
                toggle.setAttribute('aria-expanded', 'false');
                toggle.focus();
            }
        });
    }

    /* ----- Inscription infolettre (Formspree) ----- */
    var form = document.getElementById('signup-form');
    if (form) {
        var msg = form.parentNode.querySelector('.form-message');
        var btn = form.querySelector('button');
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var label = btn.textContent;
            btn.disabled = true;
            btn.textContent = '…';
            fetch('https://formspree.io/f/mqegqdwo', {
                method: 'POST',
                body: new FormData(form),
                headers: { 'Accept': 'application/json' }
            }).then(function (r) {
                if (!r.ok) throw new Error('err');
                msg.textContent = isEN ? 'Thank you! You are signed up.' : 'Merci ! Inscription réussie.';
                msg.className = 'form-message ok';
                form.reset();
            }).catch(function () {
                msg.textContent = isEN ? 'Error. Please try again.' : 'Erreur. Veuillez réessayer.';
                msg.className = 'form-message err';
            }).finally(function () {
                btn.disabled = false;
                btn.textContent = label;
            });
        });
    }

    /* ----- Année du pied de page ----- */
    var year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();
})();

/* ----- Google Analytics ----- */
(function () {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=G-GJD7D0XFX9';
    document.head.appendChild(s);
})();
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
gtag('js', new Date());
gtag('config', 'G-GJD7D0XFX9');

/* ----- Clavardage en direct (Tawk.to) ----- */
/* (pas sur la page « Sites web », qui a son propre clavardage) */
var Tawk_API = Tawk_API || {}, Tawk_LoadStart = new Date();
(function () {
    if (document.body && document.body.hasAttribute('data-no-tawk')) return;
    var s1 = document.createElement('script'), s0 = document.getElementsByTagName('script')[0];
    s1.async = true;
    s1.src = 'https://embed.tawk.to/69cc03d47a2adf1c390a9d29/1jl2ettps';
    s1.charset = 'UTF-8';
    s1.setAttribute('crossorigin', '*');
    s0.parentNode.insertBefore(s1, s0);
})();
