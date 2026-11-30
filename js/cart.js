(function () {
    'use strict';
    var N = window.NW, h = N.h;
    N.renderNav();
    if (!N.requireRole(['Customer'])) return;
    var box = document.getElementById('content');

    function field(label, id, attrs) {
        return h('div', {}, h('label', { 'for': id }, label), h('input', Object.assign({ id: id, name: id }, attrs || {})));
    }

    async function render() {
        var cart = N.Cart.load();
        if (cart.length === 0) {
            box.replaceChildren(h('section', { 'class': 'tarjeta centro' },
                h('h2', {}, 'Tu carrito está vacío'),
                h('p', { 'class': 'subtitulo' }, 'Agrega productos desde el catálogo.'),
                h('a', { 'class': 'boton grande', href: 'index.html' }, 'Ver catálogo')));
            return;
        }
        var sh = await N.api('/api/shippers');
        var shippers = sh.ok ? sh.data : [];
        var total = cart.reduce(function (s, i) { return s + i.price * i.quantity; }, 0);

        var rows = cart.map(function (i) {
            return h('tr', {}, h('td', {}, i.name), h('td', {}, N.money(i.price)), h('td', {}, i.quantity),
                h('td', {}, N.money(i.price * i.quantity)),
                h('td', {}, h('button', { 'class': 'boton-enlace peligro', on: { click: function () {
                    N.Cart.save(N.Cart.load().filter(function (c) { return c.productId !== i.productId; })); render();
                } } }, 'Quitar')));
        });
        rows.push(h('tr', {}, h('td', { colspan: '3' }, h('b', {}, 'Total estimado')), h('td', { colspan: '2' }, h('b', {}, N.money(total)))));

        var form = h('form', { autocomplete: 'off' },
            h('div', { 'class': 'caja' },
                h('h3', {}, 'Datos de envío'),
                h('label', { 'for': 'shipVia' }, 'Paquetería'),
                h('select', { id: 'shipVia', name: 'shipVia' }, shippers.map(function (s) { return h('option', { value: String(s.id) }, s.name); })),
                h('label', { 'for': 'shipAddress' }, 'Dirección (opcional)'),
                h('input', { id: 'shipAddress', name: 'shipAddress', maxlength: '60' }),
                h('div', { 'class': 'fila' }, field('Ciudad (opcional)', 'shipCity', { maxlength: '15' }), field('País (opcional)', 'shipCountry', { maxlength: '15' }))),
            h('button', { 'class': 'boton grande', type: 'submit' }, 'Confirmar compra'));

        form.addEventListener('submit', async function (e) {
            e.preventDefault();
            var f = e.target;
            // Solo viajan ids y cantidades. NUNCA precios: la API los toma de la base de datos.
            var r = await N.api('/api/orders', { method: 'POST', body: {
                shipVia: parseInt(f.shipVia.value, 10),
                shipAddress: f.shipAddress.value || null, shipCity: f.shipCity.value || null, shipCountry: f.shipCountry.value || null,
                items: N.Cart.load().map(function (i) { return { productId: i.productId, quantity: i.quantity }; })
            } });
            if (!r.ok) { N.notify(r.message, 'error'); return; }   // descontinuado, sin stock, etc.
            N.Cart.clear();
            N.flash('Compra registrada correctamente.', 'ok');
            location.href = 'orders.html';
        });

        box.replaceChildren(h('section', { 'class': 'tarjeta completa' },
            h('h2', {}, 'Resumen del pedido'),
            N.table(['Producto', 'Precio', 'Cantidad', 'Subtotal', ''], rows),
            h('p', { 'class': 'ayuda' }, 'El importe final lo calcula el servidor con los precios vigentes.'),
            form));
    }
    render();
})();
