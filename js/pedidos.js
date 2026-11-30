(function () {
    'use strict';
    var N = window.NW, h = N.h, SIZE = 20, page = 1;
    N.renderNav();
    if (!N.requireRole(['Admin', 'Employee'])) return;
    var list = document.getElementById('list'), pager = document.getElementById('pager');

    async function load() {
        var r = await N.api('/api/orders?page=' + page + '&pageSize=' + SIZE);
        if (!r.ok) { N.notify(r.message, 'error'); return; }
        if (r.data.length === 0) { list.replaceChildren(h('p', { 'class': 'vacio' }, 'No hay pedidos para mostrar.')); pager.replaceChildren(); return; }
        list.replaceChildren(N.table(['#', 'Cliente', 'Fecha', 'Estado', 'Total'], r.data.map(function (o) {
            return h('tr', {}, h('td', {}, o.orderId), h('td', {}, o.customerId || ''), h('td', {}, N.fmtDate(o.orderDate)),
                h('td', {}, o.shippedDate ? N.chip('Enviado', 'ok') : N.chip('Pendiente de envío', 'pend')),
                h('td', {}, N.money(o.total)));
        })));
        N.pager(pager, page, r.data.length, SIZE, function (p) { page = p; load(); });
    }
    load();
})();
