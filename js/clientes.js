(function () {
    'use strict';
    var N = window.NW, h = N.h, SIZE = 20, page = 1;
    N.renderNav();
    var user = N.requireRole(['Admin', 'Employee']);
    if (!user) return;
    var isAdmin = user.role === 'Admin';
    var list = document.getElementById('list'), pager = document.getElementById('pager');
    var chk = document.getElementById('inactive');
    if (isAdmin) {
        document.getElementById('inactive-row').hidden = false;
        chk.addEventListener('change', function () { page = 1; load(); });
    }

    async function change(method, path, confirmMsg) {
        if (confirmMsg && !window.confirm(confirmMsg)) return;
        var r = await N.api(path, { method: method });
        N.notify(r.message || (r.ok ? 'Operación realizada.' : 'No se pudo completar.'), r.ok ? 'ok' : 'error');
        load();
    }

    async function load() {
        var inc = isAdmin && chk.checked;
        var r = await N.api('/api/customers?page=' + page + '&pageSize=' + SIZE + '&includeInactive=' + inc);
        if (!r.ok) { N.notify(r.message, 'error'); return; }
        if (r.data.length === 0) { list.replaceChildren(h('p', { 'class': 'vacio' }, 'No hay clientes para mostrar.')); pager.replaceChildren(); return; }
        list.replaceChildren(N.table(['Id', 'Cliente', 'Contacto', 'Ciudad', 'País', 'Estado', ''], r.data.map(function (c) {
            var act = null, id = encodeURIComponent(c.id);
            if (isAdmin) act = c.isActive
                ? h('button', { 'class': 'boton-enlace peligro', on: { click: function () { change('DELETE', '/api/customers/' + id, '¿Dar de baja a este cliente?'); } } }, 'Dar de baja')
                : h('button', { 'class': 'boton-enlace', on: { click: function () { change('POST', '/api/customers/' + id + '/reactivate'); } } }, 'Reactivar');
            return h('tr', {}, h('td', {}, c.id), h('td', {}, c.companyName), h('td', {}, c.contactName || ''),
                h('td', {}, c.city || ''), h('td', {}, c.country || ''),
                h('td', {}, c.isActive ? N.chip('Activo', 'ok') : N.chip('Baja', 'baja')), h('td', {}, act));
        })));
        N.pager(pager, page, r.data.length, SIZE, function (p) { page = p; load(); });
    }
    load();
})();
