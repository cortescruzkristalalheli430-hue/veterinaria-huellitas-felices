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

// 6. Gestión de citas (Registrar, Validar, Buscar, Estadísticas y Eliminar en Modo Recepción)
const STORAGE_KEY = "huellitas_felices_citas";
const formulario = document.getElementById("formulario");
const selectTipoAnimal = document.getElementById("tipoAnimal");
const campoOtroAnimal = document.getElementById("campoOtroAnimal");
const inputOtroAnimal = document.getElementById("otroAnimal");
const mensajeFormulario = document.getElementById("mensajeFormulario");
const listaCitas = document.getElementById("listaCitas");
const totalCitasSpan = document.getElementById("totalCitas");
const statTotal = document.getElementById("statTotal");
const statUrgencias = document.getElementById("statUrgencias");
const statEstetica = document.getElementById("statEstetica");
const buscarCitaInput = document.getElementById("buscarCita");
const btnLimpiarCitas = document.getElementById("btnLimpiarCitas");
const accionesAgenda = document.querySelector(".acciones-agenda");

let modoRecepcion = false;
let citas = cargarCitas();

if (selectTipoAnimal && campoOtroAnimal && inputOtroAnimal) {
    selectTipoAnimal.addEventListener("change", function () {
        if (selectTipoAnimal.value === "Otro") {
            campoOtroAnimal.style.display = "flex";
            inputOtroAnimal.focus();
        } else {
            campoOtroAnimal.style.display = "none";
            inputOtroAnimal.value = "";
        }
    });
}

if (btnLimpiarCitas) {
    btnLimpiarCitas.style.display = "none";
}

if (accionesAgenda) {
    const btnModoRecepcion = document.createElement("button");
    btnModoRecepcion.type = "button";
    btnModoRecepcion.className = "btn-neutro";
    btnModoRecepcion.style.fontSize = "0.85rem";
    btnModoRecepcion.style.padding = "8px 14px";
    btnModoRecepcion.innerText = "Modo Recepción";

    btnModoRecepcion.addEventListener("click", function () {
        if (!modoRecepcion) {
            const clave = prompt("Ingresa la clave de recepción para gestionar citas:");
            if (clave === "admin123") {
                modoRecepcion = true;
                btnModoRecepcion.innerText = "Salir de Recepción";
                if (btnLimpiarCitas) btnLimpiarCitas.style.display = "inline-block";
                renderizarCitas(buscarCitaInput.value);
            } else if (clave !== null) {
                alert("Clave incorrecta.");
            }
        } else {
            modoRecepcion = false;
            btnModoRecepcion.innerText = "Modo Recepción";
            if (btnLimpiarCitas) btnLimpiarCitas.style.display = "none";
            renderizarCitas(buscarCitaInput.value);
        }
    });

    accionesAgenda.prepend(btnModoRecepcion);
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
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(citas));
    } catch (error) {
        console.warn("No se pudieron guardar las citas en localStorage:", error);
    }
}

function actualizarEstadisticas() {
    const total = citas.length;
    const urgencias = citas.filter(function (c) {
        return c.servicio === "Urgencia";
    }).length;
    const estetica = citas.filter(function (c) {
        return c.servicio === "Baño y Estética";
    }).length;

    if (totalCitasSpan) totalCitasSpan.innerText = total;
    if (statTotal) statTotal.innerText = total;
    if (statUrgencias) statUrgencias.innerText = urgencias;
    if (statEstetica) statEstetica.innerText = estetica;
}

function eliminarCita(id) {
    if (!modoRecepcion) return;
    citas = citas.filter(function (cita) {
        return cita.id !== id;
    });
    guardarCitas();
    renderizarCitas(buscarCitaInput.value);
}

function renderizarCitas(filtro = "") {
    const termino = filtro.trim().toLowerCase();
    listaCitas.innerHTML = "";
    actualizarEstadisticas();

    const filtradas = citas.filter(function (cita) {
        const tipoTexto = (cita.tipoAnimal || "").toLowerCase();
        return (
            cita.nombre.toLowerCase().includes(termino) ||
            cita.servicio.toLowerCase().includes(termino) ||
            tipoTexto.includes(termino)
        );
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
        li.className = "cita-item";

        const info = document.createElement("div");
        info.className = "cita-info";

        const strong = document.createElement("strong");
        const especieParte = cita.tipoAnimal ? ` (${cita.tipoAnimal})` : "";
        strong.innerText = `${cita.nombre}${especieParte} — ${cita.servicio}`;

        const span = document.createElement("span");
        const telTexto = cita.telefono ? ` · Tel: ${cita.telefono}` : "";
        span.innerText = `Registrada: ${cita.fecha}${telTexto}`;

        info.appendChild(strong);
        info.appendChild(span);
        li.appendChild(info);

        if (modoRecepcion) {
            const btnEliminar = document.createElement("button");
            btnEliminar.type = "button";
            btnEliminar.className = "btn-eliminar";
            btnEliminar.innerText = "Eliminar";
            btnEliminar.addEventListener("click", function () {
                eliminarCita(cita.id);
            });
            li.appendChild(btnEliminar);
        }

        listaCitas.appendChild(li);
    });
}

formulario.addEventListener("submit", function (evento) {
    evento.preventDefault();

    const inputNombre = document.getElementById("nombre");
    const inputTelefono = document.getElementById("telefono");

    const nombre = inputNombre.value.trim();
    const seleccionAnimal = selectTipoAnimal ? selectTipoAnimal.value : "";
    const especificacionAnimal = inputOtroAnimal ? inputOtroAnimal.value.trim() : "";
    const tipoAnimal = seleccionAnimal === "Otro"
        ? (especificacionAnimal || "Otro")
        : seleccionAnimal;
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

    if (seleccionAnimal === "") {
        mensajeFormulario.innerText = "Selecciona el tipo de animal para continuar.";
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
        tipoAnimal: tipoAnimal,
        servicio: servicio,
        telefono: telefono !== "" ? soloDigitosTel : "",
        fecha: new Date().toLocaleString("es-MX", {
            dateStyle: "short",
            timeStyle: "short"
        })
    };

    citas.unshift(nuevaCita);
    guardarCitas();
    renderizarCitas(buscarCitaInput.value);
    actualizarContador(numero + 1);

    mensajeFormulario.innerText = `Cita registrada para ${nombre} (${tipoAnimal} · ${servicio}).`;
    mensajeFormulario.style.color = "#15803d";

    inputNombre.value = "";
    if (selectTipoAnimal) selectTipoAnimal.value = "";
    if (inputOtroAnimal) inputOtroAnimal.value = "";
    if (campoOtroAnimal) campoOtroAnimal.style.display = "none";
    selectServicio.value = "";
    inputTelefono.value = "";
});

buscarCitaInput.addEventListener("input", function () {
    renderizarCitas(buscarCitaInput.value);
});

if (btnLimpiarCitas) {
    btnLimpiarCitas.addEventListener("click", function () {
        if (!modoRecepcion || citas.length === 0) return;
        const confirmar = confirm("¿Deseas eliminar todas las citas registradas?");
        if (confirmar) {
            citas = [];
            guardarCitas();
            renderizarCitas("");
            buscarCitaInput.value = "";
            mensajeFormulario.innerText = "Se eliminaron todas las citas registradas.";
            mensajeFormulario.style.color = "#1e293b";
        }
    });
}

// 7. Galería de pacientes + subida de foto por clientes
const GALERIA_STORAGE_KEY = "huellitas_felices_fotos_clientes";
const btnImagen = document.getElementById("btnImagen");
const imagen = document.getElementById("imagen");
const pieFoto = document.getElementById("pieFoto");
const inputFotoMascota = document.getElementById("inputFotoMascota");
const nombreFotoMascota = document.getElementById("nombreFotoMascota");
const btnAgregarFoto = document.getElementById("btnAgregarFoto");
const mensajeFoto = document.getElementById("mensajeFoto");

const pacientesBase = [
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

function cargarFotosClientes() {
    try {
        const guardadas = localStorage.getItem(GALERIA_STORAGE_KEY);
        return guardadas ? JSON.parse(guardadas) : [];
    } catch (error) {
        return [];
    }
}

function guardarFotosClientes(fotos) {
    try {
        localStorage.setItem(GALERIA_STORAGE_KEY, JSON.stringify(fotos));
        return true;
    } catch (error) {
        return false;
    }
}

let fotosClientes = cargarFotosClientes();
let pacientes = [...pacientesBase, ...fotosClientes];
let indiceFoto = 0;

function mostrarPaciente(indice) {
    if (pacientes.length === 0) return;
    indiceFoto = ((indice % pacientes.length) + pacientes.length) % pacientes.length;
    imagen.src = pacientes[indiceFoto].src;
    imagen.alt = pacientes[indiceFoto].descripcion;
    pieFoto.innerText = pacientes[indiceFoto].descripcion;
}

function comprimirImagenArchivo(archivo, maxAncho = 640, calidad = 0.78) {
    return new Promise(function (resolve, reject) {
        const lector = new FileReader();
        lector.onload = function (evento) {
            const imgTemp = new Image();
            imgTemp.onload = function () {
                const escala = imgTemp.width > maxAncho ? maxAncho / imgTemp.width : 1;
                const lienzo = document.createElement("canvas");
                lienzo.width = Math.round(imgTemp.width * escala);
                lienzo.height = Math.round(imgTemp.height * escala);

                const ctx = lienzo.getContext("2d");
                ctx.drawImage(imgTemp, 0, 0, lienzo.width, lienzo.height);
                resolve(lienzo.toDataURL("image/jpeg", calidad));
            };
            imgTemp.onerror = reject;
            imgTemp.src = evento.target.result;
        };
        lector.onerror = reject;
        lector.readAsDataURL(archivo);
    });
}

if (btnAgregarFoto && inputFotoMascota) {
    btnAgregarFoto.addEventListener("click", async function () {
        const archivo = inputFotoMascota.files[0];
        if (!archivo) {
            mensajeFoto.innerText = "Selecciona primero una imagen de tu mascota.";
            mensajeFoto.style.color = "#b91c1c";
            return;
        }

        if (!archivo.type.startsWith("image/")) {
            mensajeFoto.innerText = "El archivo elegido debe ser una imagen.";
            mensajeFoto.style.color = "#b91c1c";
            return;
        }

        try {
            const dataUrlComprimido = await comprimirImagenArchivo(archivo);
            const etiquetaMascota = nombreFotoMascota && nombreFotoMascota.value.trim() !== ""
                ? nombreFotoMascota.value.trim()
                : `Mascota de cliente #${fotosClientes.length + 1}`;

            const nuevaFoto = {
                src: dataUrlComprimido,
                descripcion: `${etiquetaMascota} — Foto subida por cliente`
            };

            fotosClientes.push(nuevaFoto);
            const guardadoOk = guardarFotosClientes(fotosClientes);
            pacientes = [...pacientesBase, ...fotosClientes];
            mostrarPaciente(pacientes.length - 1);

            inputFotoMascota.value = "";
            if (nombreFotoMascota) nombreFotoMascota.value = "";

            mensajeFoto.innerText = guardadoOk
                ? "¡Foto agregada a la galería!"
                : "Foto agregada (sin guardar en almacenamiento local por espacio).";
            mensajeFoto.style.color = "#15803d";
        } catch (error) {
            mensajeFoto.innerText = "No se pudo procesar la imagen.";
            mensajeFoto.style.color = "#b91c1c";
        }
    });
}

btnImagen.addEventListener("click", function () {
    mostrarPaciente(indiceFoto + 1);
});

// 8. Calculadora de hidratación diaria
const formAgua = document.getElementById("formAgua");
const resultadoAgua = document.getElementById("resultadoAgua");

formAgua.addEventListener("submit", function (evento) {
    evento.preventDefault();
    const peso = parseFloat(document.getElementById("pesoMascota").value);

    if (isNaN(peso) || peso < 0.5 || peso > 120) {
        resultadoAgua.innerText = "Ingresa un peso válido entre 0.5 y 120 kg.";
        resultadoAgua.style.color = "#b91c1c";
        return;
    }

    const mlNecesarios = Math.round(peso * 50);
    const litros = (mlNecesarios / 1000).toFixed(2);
    resultadoAgua.innerText = `Estimación orientativa: ~${mlNecesarios} ml (${litros} L) al día.`;
    resultadoAgua.style.color = "#15803d";
});

// Render inicial
renderizarCitas();