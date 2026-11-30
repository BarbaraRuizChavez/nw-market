// Código compartido por las tres pantallas.
// La página y la API están en el mismo servidor, por eso va vacío
const API = "";

// ---------- Sesión (se guarda en sessionStorage para que sobreviva al cambiar de página) ----------
function obtenerToken() {
    return sessionStorage.getItem("token");
}

function guardarToken(token) {
    sessionStorage.setItem("token", token);
}

function cerrarSesion() {
    sessionStorage.removeItem("token");
}

// Si no hay sesión, manda al login. Devuelve true si hay sesión.
function exigirSesion() {
    if (!obtenerToken()) {
        location.replace("login.html");
        return false;
    }
    return true;
}

// ---------- Mensaje que se muestra en la pantalla siguiente ----------
function dejarMensaje(texto, tipo) {
    sessionStorage.setItem("flash", JSON.stringify({ texto, tipo }));
}

function mostrarMensajePendiente(elemento) {
    const guardado = sessionStorage.getItem("flash");
    if (!guardado) return;
    sessionStorage.removeItem("flash");
    const { texto, tipo } = JSON.parse(guardado);
    mostrar(elemento, texto, tipo);
}

// ---------- Utilidades ----------
function mostrar(elemento, texto, tipo) {
    elemento.textContent = texto;
    elemento.className = "mensaje " + tipo;
    elemento.hidden = false;
}

function textoDeError(datos, porDefecto) {
    let texto = (datos && datos.message) || porDefecto;
    if (datos && datos.errors) {
        texto += " " + Object.values(datos.errors).flat().join(" ");
    }
    return texto;
}