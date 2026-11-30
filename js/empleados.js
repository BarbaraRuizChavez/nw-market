(async function () {
    'use strict';
    var N = window.NW, h = N.h;
    N.renderNav();
    if (!N.requireRole(['Admin'])) return;
    var list = document.getElementById('list');
    var r = await N.api('/api/employees');
    if (!r.ok) { N.notify(r.message, 'error'); return; }
    list.replaceChildren(N.table(['Id', 'Nombre', 'Puesto'], r.data.map(function (e) {
        return h('tr', {}, h('td', {}, e.id), h('td', {}, e.firstName + ' ' + e.lastName), h('td', {}, e.title || ''));
    })));
})();
