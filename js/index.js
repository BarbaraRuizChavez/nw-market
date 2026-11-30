(function () {
    'use strict';
    var N = window.NW, h = N.h, SIZE = 12, page = 1;
    N.renderNav();
    var user = N.Session.user();
    var grid = document.getElementById('grid'), pager = document.getElementById('pager');

    function addToCart(p, qty) {
        qty = parseInt(qty, 10);
        if (!Number.isInteger(qty) || qty < 1 || qty > 100) { N.notify('La cantidad debe estar entre 1 y 100.', 'error'); return; }
        var cart = N.Cart.load();
        var line = cart.find(function (i) { return i.productId === p.id; });
        if (line) { line.quantity = Math.min(100, line.quantity + qty); line.price = p.price; }
        else cart.push({ productId: p.id, name: p.name, price: p.price, quantity: qty });
        N.Cart.save(cart);
        N.notify("'" + p.name + "' agregado al carrito.", 'ok');
    }

    function card(p) {
        var qty = h('input', { type: 'number', value: '1', min: '1', max: '100', 'aria-label': 'Cantidad' });
        var action = null;
        if (!p.inStock) action = h('p', { 'class': 'ayuda' }, 'Agotado');
        else if (user && user.role === 'Customer')
            action = h('div', { 'class': 'agregar' }, qty,
                h('button', { 'class': 'boton chico', on: { click: function () { addToCart(p, qty.value); } } }, 'Agregar'));
        return h('article', { 'class': 'producto' },
            h('h3', {}, p.name), h('p', { 'class': 'ayuda' }, p.quantityPerUnit || ''),
            h('p', { 'class': 'precio' }, N.money(p.price)), action);
    }

    async function load() {
        var r = await N.api('/api/products?page=' + page + '&pageSize=' + SIZE);
        if (!r.ok) { N.notify(r.message, 'error'); return; }
        grid.replaceChildren.apply(grid, r.data.map(card));
        N.pager(pager, page, r.data.length, SIZE, function (p) { page = p; load(); window.scrollTo(0, 0); });
    }
    load();
})();
