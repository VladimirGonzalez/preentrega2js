// ================= datos que no cambian ===================
// % extra si toca laburar de noche
const RECARGO_NOCTURNO = 0.25;

// acá guardo cada servicio con su precio por metro cuadrado
const servicios = [
  { id: 1, nombre: "CORTE DE PASTO", precioM2: 150 },
  { id: 2, nombre: "PODA DE ARBOLES", precioM2: 300 },
  { id: 3, nombre: "LIMPIEZA DE TERRENO", precioM2: 120 }
];

// ================== arranque de la app ====================
// apenas carga el html, armo todo y engancho eventos (sin prompt)
document.addEventListener("DOMContentLoaded", function () {
  llenarComboServicios();
  cargarHistorial();
  engancharEventos();
});

// ================= funciones de ui ========================

// lleno el combo con los servicios
function llenarComboServicios() {
  let sel = document.getElementById("servicio");
  sel.innerHTML = "";
  for (let i = 0; i < servicios.length; i++) {
    let s = servicios[i];
    let opt = document.createElement("option");
    opt.value = String(s.id);
    opt.textContent = "[" + s.id + "] " + s.nombre + " — $" + s.precioM2 + "/m²";
    sel.appendChild(opt);
  }
}

// conecto los eventos del formulario y botones
function engancharEventos() {
  document.getElementById("formCotizar").addEventListener("submit", cuandoMandoFormulario);
  document.getElementById("btnLimpiar").addEventListener("click", limpiarForm);
  document.getElementById("vaciarHistorial").addEventListener("click", vaciarHistorial);
}

// ================= lógica / proceso =======================

// manejador del submit del form
function cuandoMandoFormulario(evt) {
  evt.preventDefault();
  sacarMsg();

  let servicioId = parseInt(document.getElementById("servicio").value, 10);
  let metrosTxt = document.getElementById("metros").value;
  let metros = parseFloat(String(metrosTxt).replace(",", "."));
  let nocturno = document.getElementById("nocturno").checked;

  let servicio = buscarServicioPorId(servicioId);

  // validaciones basicas para no romper nada
  if (!servicio) {
    return ponerMsg("err", "tenés que elegir un servicio válido.");
  }
  if (isNaN(metros) || metros <= 0) {
    return ponerMsg("err", "ingresá los m² (número mayor a 0).");
  }

  let datos = { servicio: servicio, metros: metros, nocturno: nocturno };
  let total = sacarCosto(datos);

  mostrarPresu(total, datos);
  guardarPresu(servicio, metros, nocturno, total);
  pintarHistorial();
  ponerMsg("ok", "presupuesto calculado y guardado en historial.");
}

// busco el servicio por id en el array
function buscarServicioPorId(id) {
  for (let i = 0; i < servicios.length; i++) {
    if (servicios[i].id === id) return servicios[i];
  }
  return null;
}

// saco la cuenta final (con recargo si corresponde)
function sacarCosto(datos) {
  let total = datos.servicio.precioM2 * datos.metros;
  if (datos.nocturno) total = total + total * RECARGO_NOCTURNO;
  return total;
}

// muestro el resultado en el dom
function mostrarPresu(total, datos) {
  let html = ""
    + "<h3>Resultado</h3>"
    + "<p><strong>Servicio:</strong> " + datos.servicio.nombre + "</p>"
    + "<p><strong>Metros cuadrados:</strong> " + datos.metros + "</p>"
    + "<p><strong>Trabajo nocturno:</strong> " + (datos.nocturno ? "sí" : "no") + "</p>"
    + "<p class='Total'><strong>total:</strong> $" + total.toFixed(2) + "</p>";

  document.getElementById("resultado").innerHTML = html;
}

// =================== storage ===============================

// traigo la lista de presupuestos del storage
function traerPresupuestos() {
  let raw = localStorage.getItem("presupuestos");
  if (!raw) return [];
  try { return JSON.parse(raw); } catch (e) { return []; }
}

// guardo la lista completa al storage
function guardarPresupuestos(arr) {
  localStorage.setItem("presupuestos", JSON.stringify(arr));
}

// traigo el ultimo id usado para que no se repita
function traerUltimoId() {
  let raw = localStorage.getItem("ultimoId");
  let n = raw ? parseInt(raw, 10) : 0;
  if (isNaN(n)) n = 0;
  return n;
}

// guardo el ultimo id usado
function guardarUltimoId(n) {
  localStorage.setItem("ultimoId", String(n));
}

// guardo un presupuesto nuevo
function guardarPresu(servicio, metros, nocturno, total) {
  let lista = traerPresupuestos();
  let nuevoId = traerUltimoId() + 1;

  let registro = {
    id: nuevoId,
    servicioId: servicio.id,
    servicioNombre: servicio.nombre,
    metros: metros,
    nocturno: nocturno,
    total: total,
    fecha: new Date().toLocaleString("es-AR")
  };

  lista.push(registro);
  guardarPresupuestos(lista);
  guardarUltimoId(nuevoId);
}

// cargo historial al inicio
function cargarHistorial() {
  pintarHistorial();
}

// pinto la tabla con lo que haya guardado
function pintarHistorial() {
  let lista = traerPresupuestos();
  let tbody = document.getElementById("tbodyHistorial");
  tbody.innerHTML = "";

  if (lista.length === 0) {
    let tr = document.createElement("tr");
    let td = document.createElement("td");
    td.colSpan = 6;
    td.textContent = "no hay presupuestos todavía.";
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  for (let i = 0; i < lista.length; i++) {
    let r = lista[i];
    let tr2 = document.createElement("tr");

    meterCelda(tr2, r.id);
    meterCelda(tr2, r.servicioNombre);
    meterCelda(tr2, r.metros);
    meterCelda(tr2, r.nocturno ? "sí" : "no");
    meterCelda(tr2, "$" + Number(r.total).toFixed(2));
    meterCelda(tr2, r.fecha);

    tbody.appendChild(tr2);
  }
}

// helper para no repetir código al armar filas
function meterCelda(tr, contenido) {
  let td = document.createElement("td");
  td.textContent = contenido;
  tr.appendChild(td);
}

// borro todo el historial
function vaciarHistorial() {
  guardarPresupuestos([]);
  guardarUltimoId(0);
  pintarHistorial();
  ponerMsg("ok", "historial vaciado.");
}

// ================= utilidades ==============================

// limpio los campos del form
function limpiarForm() {
  document.getElementById("metros").value = "";
  document.getElementById("nocturno").checked = false;
  sacarMsg();
  document.getElementById("resultado").innerHTML = "";
}

// muestro mensajitos arriba del resultado
function ponerMsg(tipo, texto) {
  let el = document.getElementById("msg");
  el.className = "msg " + tipo;
  el.textContent = texto;
}

// saco el mensaje para que no moleste
function sacarMsg() {
  let el = document.getElementById("msg");
  el.className = "msg";
  el.textContent = "";
}
