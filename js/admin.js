(function () {
    'use strict';
    var N = window.NW;
    N.renderNav();
    var u = N.requireRole(['Admin', 'Employee']);
    if (!u) return;
    document.getElementById('sesion').textContent = 'Sesión de ' + N.roleName(u.role).toLowerCase() + ': ' + u.email;
    if (u.role === 'Admin') document.querySelectorAll('[data-admin]').forEach(function (el) { el.hidden = false; });
})();
