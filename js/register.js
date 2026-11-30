(function () {
    'use strict';
    var N = window.NW;
    N.renderNav();
    document.getElementById('form').addEventListener('submit', async function (e) {
        e.preventDefault();
        var f = e.target;
        if (f.password.value !== f.confirm.value) { N.notify('Las contraseñas no coinciden.', 'error'); return; }
        var r = await N.api('/api/auth/register', { method: 'POST', body: {
            email: f.email.value.trim(), password: f.password.value, companyName: f.companyName.value,
            contactName: f.contactName.value, address: f.address.value, city: f.city.value,
            country: f.country.value, phone: f.phone.value
        } });
        if (!r.ok) { N.notify(r.message, 'error'); return; }
        N.flash('Registro exitoso. Ya puedes iniciar sesión.', 'ok');
        location.href = 'login.html';
    });
})();
