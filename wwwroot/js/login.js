// Pantalla 1: iniciar sesión
const formulario = document.getElementById("loginForm");
const mensaje = document.getElementById("lMsg");

// Si ya hay sesión, no tiene caso volver a pedir login
if (obtenerToken()) {
    location.replace("inicio.html");
}

// Por si llegó desde otra pantalla con un aviso (ej. "Tu sesión venció")
mostrarMensajePendiente(mensaje);

formulario.addEventListener("submit", async (e) => {
    e.preventDefault();
    mensaje.hidden = true;

    const email = document.getElementById("lEmail").value.trim();
    const password = document.getElementById("lPass").value;
    if (!email || !password) {
        mostrar(mensaje, "Escribe tu correo y tu contraseña.", "error");
        return;
    }

    try {
        const respuesta = await fetch(API + "/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });
        const datos = await respuesta.json();

        if (!respuesta.ok) {
            mostrar(mensaje, textoDeError(datos, "No se pudo iniciar sesión."), "error");
            return;
        }
        if (datos.role !== "Admin") {
            mostrar(mensaje, "Solo un administrador puede registrar empleados.", "error");
            return;
        }

        guardarToken(datos.token);
        document.getElementById("lPass").value = "";
        location.href = "inicio.html";
    } catch {
        mostrar(mensaje, "No se pudo conectar con la API.", "error");
    }
});