(function () {
    'use strict';
    var N = window.NW;
    N.renderNav();

    var form = document.getElementById('form');
    var submit = form.querySelector('button[type="submit"]');
    var help = document.getElementById('captcha-help');
    var captchaToken = '';
    var widgetId = null;
    var sitekey = String(window.NW_CONFIG.turnstileSiteKey || '').trim();

    function showCaptchaError(message) {
        captchaToken = '';
        submit.disabled = true;
        N.notify(message, 'error');
    }

    function initTurnstile() {
        if (!sitekey) {
            submit.disabled = true;
            help.textContent = 'Falta configurar la clave pública de Turnstile en js/config.js.';
            return;
        }
        if (!window.turnstile) {
            showCaptchaError('No se pudo cargar la verificación de seguridad. Recarga la página e inténtalo de nuevo.');
            submit.disabled = true;
            return;
        }
        widgetId = window.turnstile.render('#turnstile-widget', {
            sitekey: sitekey,
            action: 'login',
            callback: function (token) {
                captchaToken = token;
                submit.disabled = !captchaToken;
            },
            'expired-callback': function () {
                showCaptchaError('La verificación expiró. Complétala de nuevo.');
            },
            'error-callback': function () {
                showCaptchaError('No se pudo completar la verificación. Inténtalo de nuevo.');
            }
        });
    }

    submit.disabled = true;
    var turnstileScript = document.getElementById('turnstile-api');
    if (window.turnstile) initTurnstile();
    else {
        turnstileScript.addEventListener('load', initTurnstile, { once: true });
        turnstileScript.addEventListener('error', function () {
            showCaptchaError('No se pudo cargar la verificación de seguridad. Recarga la página e inténtalo de nuevo.');
        }, { once: true });
    }

    form.addEventListener('submit', async function (e) {
        e.preventDefault();
        var f = e.target;
        if (!captchaToken) {
            N.notify('Completa la verificación CAPTCHA para continuar.', 'error');
            return;
        }

        submit.disabled = true;
        var token = captchaToken;
        captchaToken = '';
        try {
            var r = await N.api('/api/auth/login', {
                method: 'POST',
                body: {
                    email: f.email.value.trim(),
                    password: f.password.value,
                    turnstileToken: token
                }
            });
            f.password.value = '';
            if (widgetId !== null && window.turnstile) window.turnstile.reset(widgetId);

            if (!r.ok) { N.notify(r.message, 'error'); return; }
            N.Session.set(r.data.token);
            var next = new URLSearchParams(location.search).get('next');
            location.href = /^[a-z-]+\.html$/.test(next || '') ? next : (r.data.role === 'Customer' ? 'index.html' : 'admin.html');
        } finally {
            submit.disabled = !captchaToken;
        }
    });
})();