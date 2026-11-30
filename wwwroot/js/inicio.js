// Pantalla 2: inicio
if (exigirSesion()) {
    // Muestra el aviso que dejó la pantalla anterior (ej. "Empleado registrado")
    mostrarMensajePendiente(document.getElementById("iMsg"));

    document.getElementById("btnNuevo").addEventListener("click", () => {
        location.href = "nuevo-empleado.html";
    });
}