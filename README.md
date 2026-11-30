# Northwind Front (HTML + CSS + JavaScript, sin frameworks)

Mismo estilo visual que el repositorio de referencia (petróleo + ámbar, tarjetas blancas, bloques `.caja`),
con **cada pantalla en su propio archivo**.

| Página | Quién | Contenido |
|---|---|---|
| `index.html` | Todos | Catálogo (los clientes pueden agregar al carrito) |
| `login.html`, `register.html` | Público | Acceso y registro de clientes |
| `cart.html`, `orders.html` | Cliente | Carrito con envío / mis pedidos |
| `admin.html` | Admin, Empleado | Panel de administración (pantalla de inicio) |
| `clientes.html`, `pedidos.html` | Admin, Empleado | Listas; baja lógica solo para Admin |
| `empleados.html`, `empleado-nuevo.html` | Solo Admin | Lista y alta de empleados |
| `denegado.html` | — | Acceso denegado |

## 1. Configurar
- `js/config.js` -> `apiUrl` con la URL de tu API (sin `/` al final).
- `staticwebapp.config.json` -> en la CSP, `connect-src` debe llevar el mismo dominio de la API.

## 2. CORS en la API (obligatorio)
En el App Service de la API -> Variables de entorno:
- `Cors__AllowedOrigins__0` = `https://TU-FRONT.azurestaticapps.net` (o tu dominio)
- `Cors__AllowedOrigins__1` = `http://localhost:5500` (pruebas locales)
Aplica y reinicia. Sin "/" al final del origen.

## 3. Probar en local
Desde esta carpeta: `python -m http.server 5500` y abre `http://localhost:5500`
(no abras los .html con doble clic: CORS no funciona con file://).

## 4. Publicar (Azure Static Web Apps, plan Free)
Con Git: sube la carpeta a tu repo; en el portal crea la *Static Web App*, elige el repo,
Build Presets "Custom", *App location* = la carpeta, sin *Api location* ni *Output location*.
Sin Git: `npx @azure/static-web-apps-cli deploy . --deployment-token TOKEN`.
Dominio propio y certificado: Static Web App -> Dominios personalizados.

## Seguridad aplicada
- XSS: todo dato entra con `createTextNode`/`textContent` (nunca `innerHTML`); CSP `script-src 'self'` y `style-src 'self'` (sin estilos ni scripts en linea).
- Clickjacking: `X-Frame-Options: DENY` + `frame-ancestors 'none'` (cabeceras del hosting) y respaldo en JS.
- JWT en `sessionStorage` (se borra al cerrar la pestana); expira a los 30 min.
- Acceso por URL: `requireRole` redirige a login o a `denegado.html`; la API vuelve a validar rol y dueno de los datos.
- Precios: el carrito solo envia `productId` y `quantity`; el precio sale de la BD.
- 3 intentos: se muestran tal cual los mensajes de la API (intentos restantes, bloqueo).

## 5. CAPTCHA de inicio de sesión (Cloudflare Turnstile)
1. Crea un widget Turnstile en Cloudflare y limita sus hostnames a los dominios del frontend.
2. Copia la Site Key pública en js/config.js (turnstileSiteKey).
3. En Azure App Service de la API, configura Turnstile__SecretKey con la Secret Key privada. No la pongas en el frontend ni en el repositorio.
4. Publica de nuevo el frontend y la API. La API valida el token con Cloudflare antes de comprobar las credenciales; si la validación falla o Cloudflare no responde, el acceso se rechaza.

Para desarrollo local, añade localhost a los hostnames del widget y usa las claves correspondientes a ese entorno.