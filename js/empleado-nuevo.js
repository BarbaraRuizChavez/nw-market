(function () {
    'use strict';
    var N = window.NW;
    N.renderNav();
    if (!N.requireRole(['Admin'])) return;
    document.getElementById('form').addEventListener('submit', async function (e) {
        e.preventDefault();
        var f = e.target;
        var body = {
            firstName: f.firstName.value.trim(), lastName: f.lastName.value.trim(), title: f.title.value.trim() || null,
            email: f.email.value.trim(), password: f.password.value, role: f.role.value
        };
        if (!body.firstName || !body.lastName || !body.email || !body.password) {
            N.notify('Completa nombre, apellido, correo y contraseña.', 'error'); return;
        }
        var r = await N.api('/api/employees', { method: 'POST', body: body });
        if (!r.ok) { N.notify(r.message || 'No se pudo registrar al empleado.', 'error'); return; }
        N.flash(r.data && r.data.message ? r.data.message : 'Empleado registrado correctamente.', 'ok');
        location.href = 'empleados.html';
    });
})();
