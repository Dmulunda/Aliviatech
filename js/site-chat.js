/* ===================================================
   ALIVIATECH — Page « Sites web et applications »
   Formulaire de contact et clavardage en direct.
   Les messages arrivent dans l'application de l'église
   (Site Admin → AliviaTech), via les fonctions Supabase
   submit_business_contact, start_business_chat,
   send_business_chat_message et get_business_chat_state.
   =================================================== */
(function () {
    var SB_URL = 'https://ezrwmplohjvttwosqvrn.supabase.co';
    var SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV6cndtcGxvaGp2dHR3b3NxdnJuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODY4MzkxMjksImV4cCI6MjEwMjQxNTEyOX0.YzGP5gfb0GhGNGRylK4g_lBH4-mERiOmClqCQ_UrO_M';
    var EMAIL = 'info@aliviatech.ca';
    var TOKEN_KEY = 'aliviatech-chat-token';
    var LAST_KEY = 'aliviatech-chat-last-id';

    var lang = document.documentElement.lang === 'en' ? 'en' : 'fr';
    var TXT = {
        fr: {
            sending: 'Envoi…', send: 'Envoyer ma demande',
            sent: 'Merci ! Votre demande est envoyée. Nous vous répondrons très bientôt, aussi dans le clavardage.',
            needName: 'Indiquez votre nom.', needContact: 'Indiquez un courriel ou un numéro de téléphone.',
            tooMany: 'Beaucoup de demandes en ce moment. Réessayez dans quelques minutes ou appelez-nous.',
            failed: 'L’envoi n’a pas fonctionné. Réessayez ou écrivez-nous à ' + EMAIL + '.',
            title: 'AliviaTech', status: 'Répond par clavardage',
            intro: 'Écrivez-nous ici. Nous répondons dans cette fenêtre, sans appel.',
            name: 'Votre nom', contact: 'Courriel ou téléphone (si vous devez partir)',
            first: 'Votre message…', start: 'Envoyer', placeholder: 'Écrivez un message…',
            waiting: 'Message envoyé. Nous répondrons ici dès que possible.',
            close: 'Fermer', newChat: 'Nouvelle discussion', edited: 'modifié'
        },
        en: {
            sending: 'Sending…', send: 'Send my request',
            sent: 'Thank you! Your request was sent. We will get back to you very soon, also in the chat.',
            needName: 'Please enter your name.', needContact: 'Please enter an email or a phone number.',
            tooMany: 'Many requests right now. Please try again in a few minutes or call us.',
            failed: 'Sending did not work. Please try again or email us at ' + EMAIL + '.',
            title: 'AliviaTech', status: 'Answers by chat',
            intro: 'Write to us here. We answer in this window, no call needed.',
            name: 'Your name', contact: 'Email or phone (in case you need to leave)',
            first: 'Your message…', start: 'Send', placeholder: 'Type a message…',
            waiting: 'Message sent. We will reply here as soon as possible.',
            close: 'Close', newChat: 'New conversation', edited: 'edited'
        }
    };
    var tx = function (k) { return TXT[lang][k]; };
    var MARK = '<svg class="av-mark" viewBox="0 0 64 64" aria-hidden="true"><path d="M32 6C17 6 6 16 6 29c0 7 3 13 9 17l-3 12 13-7c2 .5 4 .7 7 .7 15 0 26-10 26-22.7S47 6 32 6z" fill="#1F8A70"/><text x="32" y="40" font-size="26" font-family="Bricolage Grotesque, Arial" font-weight="800" text-anchor="middle" fill="#C9F27B">a</text></svg>';
    var esc = function (s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    };
    function store(key, value) {
        try {
            if (value === undefined) return localStorage.getItem(key);
            if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, value);
        } catch (e) { /* navigation privée */ }
        return null;
    }

    /* Appel d'une fonction Supabase (RPC) */
    function rpc(fn, args) {
        return fetch(SB_URL + '/rest/v1/rpc/' + fn, {
            method: 'POST',
            headers: { 'apikey': SB_KEY, 'Authorization': 'Bearer ' + SB_KEY, 'Content-Type': 'application/json' },
            body: JSON.stringify(args)
        }).then(function (r) {
            return r.text().then(function (t) {
                var data = t ? JSON.parse(t) : null;
                if (!r.ok) return { data: null, error: data || { message: 'HTTP ' + r.status } };
                return { data: data, error: null };
            });
        }).catch(function (e) { return { data: null, error: e }; });
    }

    function errorText(err) {
        var m = String((err && err.message) || err || '');
        if (m.indexOf('NAME_REQUIRED') > -1) return tx('needName');
        if (m.indexOf('CONTACT_REQUIRED') > -1) return tx('needContact');
        if (m.indexOf('TOO_MANY') > -1) return tx('tooMany');
        return tx('failed');
    }

    /* ----- Démonstration de discussion (téléphone) ----- */
    var demo = document.querySelector('[data-demo]');
    if (demo) {
        var lines = JSON.parse(demo.getAttribute('data-lines'));
        var bubble = function (l) { return '<div class="bub bub-' + (l[0] === 'us' ? 'us' : 'them') + ' pop">' + esc(l[1]) + '</div>'; };
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            demo.insertAdjacentHTML('beforeend', lines.map(bubble).join(''));
        } else {
            var t = 500;
            lines.forEach(function (l) {
                if (l[0] === 'us') {
                    setTimeout(function () { demo.insertAdjacentHTML('beforeend', '<div class="typing pop" data-typing><i></i><i></i><i></i></div>'); }, t);
                    t += 1100;
                    setTimeout(function () { var ty = demo.querySelector('[data-typing]'); if (ty) ty.remove(); demo.insertAdjacentHTML('beforeend', bubble(l)); }, t);
                } else {
                    setTimeout(function () { demo.insertAdjacentHTML('beforeend', bubble(l)); }, t);
                }
                t += 900;
            });
        }
    }

    /* ----- Clavardage ----- */
    var chatOpen = false;
    var token = store(TOKEN_KEY);
    var lastId = Number(store(LAST_KEY) || 0);
    var messages = [];
    var knownChangedAt = null;
    var panel = document.querySelector('[data-chat-panel]');
    var fab = document.querySelector('[data-fab]');
    var dot = document.querySelector('[data-chat-dot]');

    function openChat(prefill) {
        chatOpen = true;
        panel.hidden = false;
        if (fab) fab.hidden = window.innerWidth < 640;
        if (dot) dot.hidden = true;
        panel.innerHTML =
            '<div class="av-chat-head">' + MARK +
            '<div><div class="av-phone-name">' + esc(tx('title')) + '</div><div class="av-phone-status">' + esc(tx('status')) + '</div></div>' +
            '<button type="button" class="av-chat-close" aria-label="' + esc(tx('close')) + '">&times;</button></div>' +
            '<div class="av-chat-body" data-chat-body></div><div class="av-chat-foot" data-chat-foot></div>';
        panel.querySelector('.av-chat-close').addEventListener('click', closeChat);
        if (token) showConversation(prefill || ''); else showStartForm(prefill || '');
    }
    function closeChat() {
        chatOpen = false;
        panel.hidden = true;
        if (fab) fab.hidden = false;
    }

    function showStartForm(prefill) {
        panel.querySelector('[data-chat-body]').innerHTML = '<div class="av-chat-hint">' + esc(tx('intro')) + '</div>';
        var foot = panel.querySelector('[data-chat-foot]');
        foot.innerHTML =
            '<form class="av-chat-start" style="display:grid;gap:8px">' +
            '<input name="name" maxlength="120" autocomplete="name" placeholder="' + esc(tx('name')) + '" aria-label="' + esc(tx('name')) + '">' +
            '<input name="contact" maxlength="200" autocomplete="email" placeholder="' + esc(tx('contact')) + '" aria-label="' + esc(tx('contact')) + '">' +
            '<textarea name="body" rows="2" maxlength="2000" placeholder="' + esc(tx('first')) + '" aria-label="' + esc(tx('first')) + '">' + esc(prefill) + '</textarea>' +
            '<div class="av-hp" aria-hidden="true"><input type="text" name="website" tabindex="-1" autocomplete="off"></div>' +
            '<button type="submit" class="av-chat-start-btn">' + esc(tx('start')) + '</button>' +
            '<p class="av-note av-note--err chat-err" role="status" style="font-size:13px"></p></form>';
        var form = foot.querySelector('form');
        form.elements.name.focus({ preventScroll: true });
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var name = form.elements.name.value.trim();
            var contact = form.elements.contact.value.trim();
            var body = form.elements.body.value.trim();
            var err = foot.querySelector('.chat-err');
            if (!name) { err.textContent = tx('needName'); form.elements.name.focus(); return; }
            if (!body) { form.elements.body.focus(); return; }
            var isEmail = contact.indexOf('@') > -1;
            var btn = form.querySelector('button');
            btn.disabled = true;
            rpc('start_business_chat', {
                p_name: name, p_email: isEmail ? contact : null, p_phone: !isEmail && contact ? contact : null,
                p_body: body, p_lang: lang, p_website: form.elements.website.value
            }).then(function (res) {
                btn.disabled = false;
                if (res.error || !res.data) { err.textContent = errorText(res.error); return; }
                setToken(res.data);
                showConversation('');
            });
        });
    }

    function showConversation(prefill) {
        var foot = panel.querySelector('[data-chat-foot]');
        foot.innerHTML =
            '<form class="av-chat-send"><textarea name="body" rows="1" maxlength="2000" placeholder="' + esc(tx('placeholder')) + '" aria-label="' + esc(tx('placeholder')) + '">' + esc(prefill) + '</textarea>' +
            '<button type="submit" aria-label="' + esc(tx('start')) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 16-2.5-6.5z"/></svg></button></form>' +
            '<div class="av-chat-meta"><span class="av-note av-note--err chat-err" role="status" style="font-size:13px"></span><button type="button" data-new>' + esc(tx('newChat')) + '</button></div>';
        var form = foot.querySelector('form');
        var ta = form.querySelector('textarea');
        ta.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); }
        });
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var text = ta.value.trim();
            if (!text) return;
            var btn = form.querySelector('button');
            btn.disabled = true;
            rpc('send_business_chat_message', { p_token: token, p_body: text }).then(function (res) {
                btn.disabled = false;
                var err = foot.querySelector('.chat-err');
                if (res.error) {
                    if (String(res.error.message || '').indexOf('CHAT_NOT_FOUND') > -1) { resetChat(); return; }
                    err.textContent = errorText(res.error);
                    return;
                }
                err.textContent = '';
                ta.value = '';
                poll();
            });
        });
        foot.querySelector('[data-new]').addEventListener('click', resetChat);
        if (prefill) ta.focus({ preventScroll: true });
        draw();
        poll();
    }

    function setToken(t) {
        token = t;
        store(TOKEN_KEY, t);
        lastId = 0;
        messages = [];
        knownChangedAt = null;
    }
    function resetChat() {
        token = null;
        lastId = 0;
        messages = [];
        knownChangedAt = null;
        store(TOKEN_KEY, null);
        store(LAST_KEY, null);
        if (chatOpen) showStartForm('');
    }

    function draw() {
        var body = panel.querySelector('[data-chat-body]');
        if (!body || !token) return;
        var fmt = function (iso) {
            return new Date(iso).toLocaleTimeString(lang === 'fr' ? 'fr-CA' : 'en-CA', { hour: '2-digit', minute: '2-digit' });
        };
        body.innerHTML = messages.map(function (m) {
            return '<div class="av-bub ' + (m.from_owner ? 'av-bub--us' : 'av-bub--them') + '">' +
                (m.from_owner ? '<span class="av-bub-name">AliviaTech</span>' : '') + '<p>' + esc(m.body) + '</p>' +
                '<span class="av-bub-time">' + (m.edited_at ? esc(tx('edited')) + ', ' : '') + fmt(m.created_at) + '</span></div>';
        }).join('') + (messages.length && !messages.some(function (m) { return m.from_owner; })
            ? '<p class="av-chat-wait">' + esc(tx('waiting')) + '</p>' : '');
        body.scrollTop = body.scrollHeight;
    }

    function poll() {
        if (!token) return Promise.resolve();
        var after = messages.length ? messages[messages.length - 1].id : 0;
        return rpc('get_business_chat_state', { p_token: token, p_after_id: after }).then(function (res) {
            var data = res.data;
            if (res.error || !data) return;
            if (!data.found) { resetChat(); return; }
            var incoming = data.messages || [];
            if ((data.changed_at || null) !== knownChangedAt) {
                var firstLoad = knownChangedAt === null && !messages.length;
                knownChangedAt = data.changed_at || null;
                if (!firstLoad && after) {
                    return rpc('get_business_chat_state', { p_token: token, p_after_id: 0 }).then(function (full) {
                        messages = (full.data && full.data.messages) || [];
                        draw();
                    });
                }
            }
            if (!incoming.length) return;
            messages = messages.concat(incoming);
            var owner = incoming.filter(function (m) { return m.from_owner; }).pop();
            if (owner && owner.id > lastId) {
                lastId = owner.id;
                store(LAST_KEY, String(lastId));
                if (!chatOpen && dot) dot.hidden = false;
            }
            draw();
        });
    }

    document.querySelectorAll('[data-open-chat]').forEach(function (b) {
        b.addEventListener('click', function () { openChat(b.getAttribute('data-prefill') || ''); });
    });

    setInterval(function () {
        if (document.hidden || !token) return;
        if (chatOpen || Date.now() % 30000 < 4000) poll();
    }, 4000);
    if (token) poll();

    /* ----- Formulaire de demande ----- */
    var form = document.querySelector('[data-contact]');
    if (form) {
        var msg = form.querySelector('[data-contact-msg]');
        var note = function (text, ok) { msg.textContent = text; msg.className = 'av-note ' + (ok ? 'av-note--ok' : 'av-note--err'); };
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var name = form.elements.name.value.trim();
            var service = form.elements.service ? form.elements.service.value : '';
            var email = form.elements.email.value.trim();
            var phone = form.elements.phone.value.trim();
            if (!name) { note(tx('needName')); form.elements.name.focus(); return; }
            if (!email && !phone) { note(tx('needContact')); form.elements.email.focus(); return; }
            var btn = form.querySelector('button[type="submit"]');
            btn.disabled = true;
            btn.textContent = tx('sending');
            rpc('submit_business_contact', {
                p_name: name, p_email: email || null, p_phone: phone || null,
                p_message: [service ? (lang === 'fr' ? 'Service : ' : 'Service: ') + service : '', form.elements.message.value.trim()].filter(Boolean).join('\n') || null,
                p_lang: lang, p_website: form.elements.website.value
            }).then(function (res) {
                btn.disabled = false;
                btn.textContent = tx('send');
                if (res.error) { note(errorText(res.error)); return; }
                // La demande devient aussi une discussion : la réponse apparaîtra dans le clavardage.
                if (typeof res.data === 'string') { setToken(res.data); poll(); }
                form.reset();
                note(tx('sent'), true);
            });
        });
    }

    /* ----- Infolettre (pied de page) : arrive aussi dans la boîte de réception ----- */
    var signup = document.getElementById('signup-form');
    if (signup) {
        var smsg = document.querySelector('[data-signup-msg]');
        signup.addEventListener('submit', function (e) {
            e.preventDefault();
            var email = signup.elements.email.value.trim();
            if (!email) return;
            var btn = signup.querySelector('button');
            var label = btn.textContent;
            btn.disabled = true;
            btn.textContent = '…';
            rpc('submit_business_contact', {
                p_name: email, p_email: email, p_phone: null,
                p_message: lang === 'fr' ? 'Inscription à l’infolettre' : 'Newsletter sign-up',
                p_lang: lang, p_website: ''
            }).then(function (res) {
                btn.disabled = false;
                btn.textContent = label;
                smsg.textContent = res.error ? errorText(res.error) : (lang === 'fr' ? 'Merci ! Inscription réussie.' : 'Thank you! You are signed up.');
                smsg.className = 'av-note ' + (res.error ? 'av-note--err' : 'av-note--ok');
                if (!res.error) signup.reset();
            });
        });
    }
})();
