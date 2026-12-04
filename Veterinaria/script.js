// Notificaciones emergentes (Toast)
function mostrarNotificacion(mensaje, tipo = "info") {
    const contenedor = document.getElementById("toastContainer");
    if (!contenedor) return;

    const toast = document.createElement("div");
    toast.className = `toast ${tipo}`;
    toast.innerText = mensaje;
    contenedor.appendChild(toast);

    setTimeout(function () {
        toast.remove();
    }, 3200);
}

// 1. Cambio automático entre nombre y promoción con control de pausa/reanudación
const botonTitulo = document.getElementById("botonTitulo");
const titulo = document.getElementById("titulo");

const mensajesEncabezado = [
    "Veterinaria Huellitas Felices",
    "¡20% de descuento en Vacunas y Baños hoy!"
];

let indiceEncabezado = 0;
let rotacionActiva = true;

function alternarEncabezado() {
    indiceEncabezado = (indiceEncabezado + 1) % mensajesEncabezado.length;
    titulo.innerText = mensajesEncabezado[indiceEncabezado];
}

let intervaloEncabezado = setInterval(alternarEncabezado, 4000);

function actualizarTextoBoton() {
    botonTitulo.innerText = rotacionActiva ? "Pausar Rotación" : "Reanudar Rotación";
}

actualizarTextoBoton();

botonTitulo.addEventListener("click", function () {
    if (rotacionActiva) {
        clearInterval(intervaloEncabezado);
        intervaloEncabezado = null;
        rotacionActiva = false;
    } else {
        alternarEncabezado();
        intervaloEncabezado = setInterval(alternarEncabezado, 4000);
        rotacionActiva = true;
    }
    actualizarTextoBoton();
});

// 2. Cambio de tema de fondo
const btnColor = document.getElementById("btnColor");
const colores = ["#f3f7fa", "#e9f5f2", "#fdf8e7", "#f4effa", "#fceee8"];
let indiceColor = 0;

btnColor.addEventListener("click", function () {
    indiceColor = (indiceColor + 1) % colores.length;
    document.body.style.backgroundColor = colores[indiceColor];
});

// 3. Selección rápida desde el catálogo de servicios
const selectServicio = document.getElementById("servicio");
const botonesServicio = document.querySelectorAll(".btn-seleccionar-servicio");

botonesServicio.forEach(function (boton) {
    boton.addEventListener("click", function () {
        const servicioElegido = boton.getAttribute("data-servicio");
        if (selectServicio) {
            selectServicio.value = servicioElegido;
        }
        const seccionAgenda = document.getElementById("agenda");
        if (seccionAgenda) {
            seccionAgenda.scrollIntoView({ behavior: "smooth" });
        }
        const inputNombre = document.getElementById("nombre");
        if (inputNombre) {
            setTimeout(function () {
                inputNombre.focus();
            }, 350);
        }
        mostrarNotificacion(`Servicio seleccionado: ${servicioElegido}`);
    });
});

// 4. Mostrar u ocultar horario de atención
const btnOcultar = document.getElementById("btnOcultar");
const texto = document.getElementById("texto");

btnOcultar.addEventListener("click", function () {
    if (texto.style.display === "none") {
        texto.style.display = "block";
        btnOcultar.innerText = "Ocultar Horario";
    } else {
        texto.style.display = "none";
        btnOcultar.innerText = "Mostrar Horario";
    }
});

// 5. Turnos en sala
let numero = 0;
const contador = document.getElementById("contador");
const btnSumar = document.getElementById("sumar");
const btnRestar = document.getElementById("restar");

function actualizarContador(nuevoValor) {
    numero = Math.max(0, nuevoValor);
    contador.innerText = numero;
}

btnSumar.addEventListener("click", function () {
    actualizarContador(numero + 1);
});

btnRestar.addEventListener("click", function () {
    actualizarContador(numero - 1);
});

// 6. Gestión de citas (Registrar, Validar, Filtrar, Atender, Exportar y Eliminar en Modo Recepción)
const STORAGE_KEY = "huellitas_felices_citas";
const formulario = document.getElementById("formulario");
const mensajeFormulario = document.getElementById("mensajeFormulario");
const listaCitas = document.getElementById("listaCitas");
const totalCitasSpan = document.getElementById("totalCitas");
const statTotal = document.getElementById("statTotal");
const statPendientes = document.getElementById("statPendientes");
const statUrgencias = document.getElementById("statUrgencias");
const statEstetica = document.getElementById("statEstetica");
const buscarCitaInput = document.getElementById("buscarCita");
const filtroEstadoSelect = document.getElementById("filtroEstado");
const btnLimpiarCitas = document.getElementById("btnLimpiarCitas");
const btnModoRecepcion = document.getElementById("btnModoRecepcion");
const btnExportar = document.getElementById("btnExportar");
const inputFechaCita = document.getElementById("fechaCita");

if (inputFechaCita) {
    const hoy = new Date().toISOString().split("T")[0];
    inputFechaCita.min = hoy;
    inputFechaCita.value = hoy;
}

let modoRecepcion = false;
let citas = cargarCitas();

if (btnLimpiarCitas) {
    btnLimpiarCitas.style.display = "none";
}

if (btnModoRecepcion) {
    btnModoRecepcion.addEventListener("click", function () {
        if (!modoRecepcion) {
            const clave = prompt("Ingresa la clave de recepción para gestionar citas:");
            if (clave === "admin123") {
                modoRecepcion = true;
                btnModoRecepcion.innerText = "Salir de Recepción";
                if (btnLimpiarCitas) btnLimpiarCitas.style.display = "inline-block";
                renderizarCitas();
                mostrarNotificacion("Modo Recepción activado", "exito");
            } else if (clave !== null) {
                mostrarNotificacion("Clave incorrecta.", "alerta");
            }
        } else {
            modoRecepcion = false;
            btnModoRecepcion.innerText = "Modo Recepción";
            if (btnLimpiarCitas) btnLimpiarCitas.style.display = "none";
            renderizarCitas();
            mostrarNotificacion("Saliste de Modo Recepción");
        }
    });
}

function cargarCitas() {
    try {
        const guardadas = localStorage.getItem(STORAGE_KEY);
        return guardadas ? JSON.parse(guardadas) : [];
    } catch (error) {
        return [];
    }
}

function guardarCitas() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(citas));
}

function actualizarEstadisticas() {
    const total = citas.length;
    const pendientes = citas.filter(function (c) {
        return !c.atendida;
    }).length;
    const urgencias = citas.filter(function (c) {
        return c.servicio === "Urgencia";
    }).length;
    const estetica = citas.filter(function (c) {
        return c.servicio === "Baño y Estética";
    }).length;

    if (totalCitasSpan) totalCitasSpan.innerText = total;
    if (statTotal) statTotal.innerText = total;
    if (statPendientes) statPendientes.innerText = pendientes;
    if (statUrgencias) statUrgencias.innerText = urgencias;
    if (statEstetica) statEstetica.innerText = estetica;
}

function alternarEstadoCita(id) {
    if (!modoRecepcion) return;
    citas = citas.map(function (cita) {
        if (cita.id === id) {
            return { ...cita, atendida: !cita.atendida };
        }
        return cita;
    });
    guardarCitas();
    renderizarCitas();
    mostrarNotificacion("Estado de la cita actualizado", "exito");
}

function eliminarCita(id) {
    if (!modoRecepcion) return;
    citas = citas.filter(function (cita) {
        return cita.id !== id;
    });
    guardarCitas();
    renderizarCitas();
    mostrarNotificacion("Cita eliminada", "alerta");
}

function renderizarCitas() {
    const termino = buscarCitaInput ? buscarCitaInput.value.trim().toLowerCase() : "";
    const estadoFiltro = filtroEstadoSelect ? filtroEstadoSelect.value : "todas";

    listaCitas.innerHTML = "";
    actualizarEstadisticas();

    const filtradas = citas.filter(function (cita) {
        const coincideTexto =
            cita.nombre.toLowerCase().includes(termino) ||
            cita.servicio.toLowerCase().includes(termino) ||
            (cita.especie && cita.especie.toLowerCase().includes(termino));

        const coincideEstado =
            estadoFiltro === "todas" ||
            (estadoFiltro === "pendiente" && !cita.atendida) ||
            (estadoFiltro === "atendida" && cita.atendida);

        return coincideTexto && coincideEstado;
    });

    if (filtradas.length === 0) {
        const liVacio = document.createElement("li");
        liVacio.className = "cita-vacia";
        liVacio.innerText = citas.length === 0
            ? "Aún no hay citas registradas."
            : "No se encontraron citas con ese criterio.";
        listaCitas.appendChild(liVacio);
        return;
    }

    filtradas.forEach(function (cita) {
        const li = document.createElement("li");
        li.className = cita.atendida ? "cita-item atendida" : "cita-item";

        const info = document.createElement("div");
        info.className = "cita-info";

        const strong = document.createElement("strong");
        const especieTexto = cita.especie ? ` (${cita.especie})` : "";
        strong.innerText = `${cita.nombre}${especieTexto} — ${cita.servicio}`;

        const badge = document.createElement("span");
        badge.className = cita.atendida ? "badge-estado badge-atendida" : "badge-estado badge-pendiente";
        badge.innerText = cita.atendida ? "Atendida" : "Pendiente";
        strong.appendChild(badge);

        const span = document.createElement("span");
        const telTexto = cita.telefono ? ` · Tel: ${cita.telefono}` : "";
        const fechaProg = cita.fechaCita ? ` · Fecha cita: ${cita.fechaCita}` : "";
        span.innerText = `Registrada: ${cita.fecha}${fechaProg}${telTexto}`;

        info.appendChild(strong);
        info.appendChild(span);
        li.appendChild(info);

        if (modoRecepcion) {
            const divAcciones = document.createElement("div");
            divAcciones.className = "cita-acciones";

            const btnAtender = document.createElement("button");
            btnAtender.type = "button";
            btnAtender.className = "btn-atender";
            btnAtender.innerText = cita.atendida ? "Reabrir" : "Atender";
            btnAtender.addEventListener("click", function () {
                alternarEstadoCita(cita.id);
            });

            const btnEliminar = document.createElement("button");
            btnEliminar.type = "button";
            btnEliminar.className = "btn-eliminar";
            btnEliminar.innerText = "Eliminar";
            btnEliminar.addEventListener("click", function () {
                eliminarCita(cita.id);
            });

            divAcciones.appendChild(btnAtender);
            divAcciones.appendChild(btnEliminar);
            li.appendChild(divAcciones);
        }

        listaCitas.appendChild(li);
    });
}

formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();

    const inputNombre = document.getElementById("nombre");
    const selectEspecie = document.getElementById("especie");
    const inputTelefono = document.getElementById("telefono");

    const nombre = inputNombre.value.trim();
    const especie = selectEspecie ? selectEspecie.value : "Mascota";
    const fechaCita = inputFechaCita ? inputFechaCita.value : "";
    const servicio = selectServicio.value;
    const telefono = inputTelefono.value.trim();
    const soloDigitosTel = telefono.replace(/\D/g, "");

    if (nombre === "") {
        mensajeFormulario.innerText = "El campo de nombre es obligatorio.";
        mensajeFormulario.style.color = "#b91c1c";
        return;
    }

    if (nombre.length < 3) {
        mensajeFormulario.innerText = "El nombre debe tener al menos 3 caracteres.";
        mensajeFormulario.style.color = "#bd5732";
        return;
    }

    if (fechaCita === "") {
        mensajeFormulario.innerText = "Selecciona una fecha para la cita.";
        mensajeFormulario.style.color = "#bd5732";
        return;
    }

    if (servicio === "") {
        mensajeFormulario.innerText = "Selecciona un servicio para continuar.";
        mensajeFormulario.style.color = "#bd5732";
        return;
    }

    if (telefono !== "" && soloDigitosTel.length !== 10) {
        mensajeFormulario.innerText = "El teléfono debe contener exactamente 10 dígitos.";
        mensajeFormulario.style.color = "#bd5732";
        return;
    }

    const nuevaCita = {
        id: Date.now(),
        nombre: nombre,
        especie: especie,
        fechaCita: fechaCita,
        servicio: servicio,
        telefono: telefono !== "" ? soloDigitosTel : "",
        atendida: false,
        fecha: new Date().toLocaleString("es-MX", {
            dateStyle: "short",
            timeStyle: "short"
        })
    };

    citas.unshift(nuevaCita);
    guardarCitas();
    renderizarCitas();
    actualizarContador(numero + 1);

    mensajeFormulario.innerText = `Cita registrada para ${nombre} (${servicio}).`;
    mensajeFormulario.style.color = "#15803d";
    mostrarNotificacion(`Cita registrada para ${nombre} (${servicio})`, "exito");

    inputNombre.value = "";
    selectServicio.value = "";
    inputTelefono.value = "";
});

if (buscarCitaInput) {
    buscarCitaInput.addEventListener("input", renderizarCitas);
}

if (filtroEstadoSelect) {
    filtroEstadoSelect.addEventListener("change", renderizarCitas);
}

if (btnLimpiarCitas) {
    btnLimpiarCitas.addEventListener("click", function () {
        if (!modoRecepcion || citas.length === 0) return;
        const confirmar = confirm("¿Deseas eliminar todas las citas registradas?");
        if (confirmar) {
            citas = [];
            guardarCitas();
            renderizarCitas();
            if (buscarCitaInput) buscarCitaInput.value = "";
            mensajeFormulario.innerText = "Se eliminaron todas las citas registradas.";
            mensajeFormulario.style.color = "#1e293b";
            mostrarNotificacion("Todas las citas fueron eliminadas", "alerta");
        }
    });
}

// Exportar reporte de citas
if (btnExportar) {
    btnExportar.addEventListener("click", function () {
        if (citas.length === 0) {
            mostrarNotificacion("No hay citas para exportar.", "alerta");
            return;
        }

        let contenido = "REPORTE DE CITAS - VETERINARIA HUELLITAS FELICES\n";
        contenido += "=================================================\n\n";

        citas.forEach(function (c, i) {
            const estado = c.atendida ? "ATENDIDA" : "PENDIENTE";
            contenido += `${i + 1}. ${c.nombre} (${c.especie || "Mascota"}) | Servicio: ${c.servicio} | Fecha cita: ${c.fechaCita || "N/A"} | Tel: ${c.telefono || "N/A"} | Estado: ${estado}\n`;
        });

        const blob = new Blob([contenido], { type: "text/plain;charset=utf-8" });
        const enlace = document.createElement("a");
        enlace.href = URL.createObjectURL(blob);
        enlace.download = "reporte_citas_huellitas.txt";
        enlace.click();
        mostrarNotificacion("Reporte descargado", "exito");
    });
}

// 7. Galería de pacientes
const btnImagen = document.getElementById("btnImagen");
const imagen = document.getElementById("imagen");
const pieFoto = document.getElementById("pieFoto");

const pacientes = [
    {
        src: "https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=400",
        descripcion: "Paciente #1 — Consulta y revisión general"
    },
    {
        src: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400",
        descripcion: "Paciente #2 — Control felino y vacunación"
    },
    {
        src: "https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=400",
        descripcion: "Paciente #3 — Baño, cepillado y revisión"
    },
    {
        src: "https://images.unsplash.com/photo-1561731216-c3a4d99437d5?w=400",
        descripcion: "Paciente #4 — Chequeo preventivo"
    },
    {
        src: "https://images.unsplash.com/photo-1568430462989-44163eb1752f?w=400",
        descripcion: "Paciente #5 — Visita especial de fauna"
    },
    {
        src: "https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?w=400",
        descripcion: "Paciente #6 — Revisión de dieta y hábitat"
    },
    {
        src: "https://images.unsplash.com/photo-1531386151447-fd76ad50012f?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
        descripcion: "Paciente #7 — Control de salud"
    },
    {
        src: "https://images.unsplash.com/photo-1484557985045-edf25e08da73?q=80&w=1073&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
        descripcion: "Paciente #8 — Revisión general"
    },
    {
        src: "https://images.unsplash.com/photo-1516467508483-a7212febe31a?q=80&w=1173&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
        descripcion: "Paciente #9 — Cuidado y bienestar"
    }
];
let indiceFoto = 0;

btnImagen.addEventListener("click", function () {
    indiceFoto = (indiceFoto + 1) % pacientes.length;
    imagen.src = pacientes[indiceFoto].src;
    pieFoto.innerText = pacientes[indiceFoto].descripcion;
});

// 8. Calculadora de hidratación diaria
const formAgua = document.getElementById("formAgua");
const resultadoAgua = document.getElementById("resultadoAgua");

formAgua.addEventListener("submit", function (evento) {
    evento.preventDefault();
    const peso = parseFloat(document.getElementById("pesoMascota").value);

    if (isNaN(peso) || peso <= 0 || peso > 120) {
        resultadoAgua.innerText = "Ingresa un peso válido entre 0.5 y 120 kg.";
        resultadoAgua.style.color = "#b91c1c";
        return;
    }

    const mlNecesarios = Math.round(peso * 50);
    const litros = (mlNecesarios / 1000).toFixed(2);
    resultadoAgua.innerText = `Estimación orientativa: ~${mlNecesarios} ml (${litros} L) al día.`;
    resultadoAgua.style.color = "#15803d";
    mostrarNotificacion(`Hidratación calculada: ${mlNecesarios} ml/día`, "exito");
});

// Render inicial
renderizarCitas();