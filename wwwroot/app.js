// La página y la API están en el mismo servidor, por eso va vacío
const API = "";
let token = null;

const pantallas = {
    login: document.getElementById("loginForm"),
    inicio: document.getElementById("inicio"),
    nuevo: document.getElementById("empForm")
};

function ir(nombre) {
    Object.entries(pantallas).forEach(([clave, elemento]) => {
        elemento.hidden = clave !== nombre;
    });
}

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

// ---------- Iniciar sesión ----------
pantallas.login.addEventListener("submit", async (e) => {
    e.preventDefault();
    const mensaje = document.getElementById("lMsg");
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

        token = datos.token;
        document.getElementById("lPass").value = "";
        ir("inicio");
    } catch {
        mostrar(mensaje, "No se pudo conectar con la API.", "error");
    }
});

// ---------- Botón "Nuevo empleado": abre el formulario ----------
document.getElementById("btnNuevo").addEventListener("click", () => {
    document.getElementById("iMsg").hidden = true;
    document.getElementById("fMsg").hidden = true;
    pantallas.nuevo.reset();
    ir("nuevo");
});

// ---------- Cancelar: vuelve al inicio ----------
document.getElementById("btnCancelar").addEventListener("click", () => {
    ir("inicio");
});

// ---------- Registrar empleado ----------
pantallas.nuevo.addEventListener("submit", async (e) => {
    e.preventDefault();
    const mensaje = document.getElementById("fMsg");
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
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify(cuerpo)
        });
        const datos = await respuesta.json();

        if (respuesta.status === 401) {
            token = null;
            ir("login");
            mostrar(document.getElementById("lMsg"), "Tu sesión venció. Inicia sesión de nuevo.", "error");
            return;
        }
        if (!respuesta.ok) {
            mostrar(mensaje, textoDeError(datos, "No se pudo registrar al empleado."), "error");
            return;
        }

        pantallas.nuevo.reset();
        ir("inicio");
        mostrar(document.getElementById("iMsg"), datos.message, "ok");
    } catch {
        mostrar(mensaje, "No se pudo conectar con la API.", "error");
    }
});

ir("login");