// Pantalla 3: nuevo empleado
if (exigirSesion()) {
    const formulario = document.getElementById("empForm");
    const mensaje = document.getElementById("fMsg");

    // Cancelar: vuelve al inicio
    document.getElementById("btnCancelar").addEventListener("click", () => {
        location.href = "inicio.html";
    });

    // Registrar empleado
    formulario.addEventListener("submit", async (e) => {
        e.preventDefault();
        mensaje.hidden = true;

        const cuerpo = {
            firstName: document.getElementById("fName").value.trim(),
            lastName: document.getElementById("fLast").value.trim(),
            title: document.getElementById("fTitle").value.trim(),
            email: document.getElementById("fEmail").value.trim(),
            password: document.getElementById("fPass").value,
            role: document.getElementById("fRole").value
        };

        if (!cuerpo.firstName || !cuerpo.lastName || !cuerpo.email || !cuerpo.password) {
            mostrar(mensaje, "Completa nombre, apellido, correo y contraseña.", "error");
            return;
        }

        try {
            const respuesta = await fetch(API + "/api/employees", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + obtenerToken()
                },
                body: JSON.stringify(cuerpo)
            });
            const datos = await respuesta.json();

            if (respuesta.status === 401) {
                cerrarSesion();
                dejarMensaje("Tu sesión venció. Inicia sesión de nuevo.", "error");
                location.href = "login.html";
                return;
            }
            if (!respuesta.ok) {
                mostrar(mensaje, textoDeError(datos, "No se pudo registrar al empleado."), "error");
                return;
            }

            dejarMensaje(datos.message, "ok");
            location.href = "inicio.html";
        } catch {
            mostrar(mensaje, "No se pudo conectar con la API.", "error");
        }
    });
}