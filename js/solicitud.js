// =====================================================
// GESTION DE SOLICITUDES - HAMPCODE
// JavaScript centralizado - Simple y ordenado
// =====================================================

// =====================================================
// 1. MENSAJES
// =====================================================

// Mensaje de exito debajo del formulario
const mostrarExito = (mensaje) => {
  const form = document.querySelector('form');
  if (!form) return;

  let container = document.getElementById('mensaje-exito');
  if (!container) {
    container = document.createElement('p');
    container.id = 'mensaje-exito';
    container.style.cssText = 'padding:10px;background:#d4edda;color:#155724;border:1px solid #c3e6cb;border-radius:4px;margin-top:15px;';
    form.parentNode.insertBefore(container, form.nextSibling);
  }

  container.textContent = mensaje;
  container.style.display = 'block';

  setTimeout(() => container.style.display = 'none', 4000);
};

// Mensaje de error debajo de un input especifico
const mostrarError = (inputId, mensaje) => {
  const input = document.getElementById(inputId);
  if (!input) return;

  // Limpiar error anterior
  const errorAnterior = input.parentNode.querySelector('.error-mensaje');
  if (errorAnterior) errorAnterior.remove();

  // Crear nuevo mensaje de error
  const error = document.createElement('span');
  error.className = 'error-mensaje';
  error.style.cssText = 'color:red;font-size:12px;display:block;margin-top:5px;';
  error.textContent = mensaje;

  input.parentNode.appendChild(error);
};

// Limpiar errores de validacion
const limpiarErrores = () => {
  document.querySelectorAll('.error-mensaje').forEach(e => e.remove());
};

// =====================================================
// 2. OPERACIONES BASICAS (CRUD)
// =====================================================

// Obtener todas las solicitudes
const obtenerSolicitudes = () => {
  const data = localStorage.getItem('solicitudes');
  return data ? JSON.parse(data) : [];
};

// Obtener una solicitud
const obtenerSolicitud = (index) => {
  const lista = obtenerSolicitudes();
  return lista[index] || null;
};

// Guardar solicitud
const guardarSolicitud = (datos) => {
  const lista = obtenerSolicitudes();
  lista.push(datos);
  localStorage.setItem('solicitudes', JSON.stringify(lista));
};

// Eliminar solicitud
const eliminarSolicitud = (index) => {
  const lista = obtenerSolicitudes();
  lista.splice(index, 1);
  localStorage.setItem('solicitudes', JSON.stringify(lista));
};

// Limpiar todas
const limpiarTodasSolicitudes = () => {
  localStorage.removeItem('solicitudes');
};

// =====================================================
// 3. CONVERSORES DE TEXTO
// =====================================================

// Convertir tipo de proyecto
const obtenerTextoTipo = (tipo) => {
  const tipos = { frontend: 'Frontend (Angular)', backend: 'Backend (Spring Boot)', fullstack: 'Full Stack Completa', api: 'API REST / Microservicios', otro: 'Otro' };
  return tipos[tipo] || tipo;
};

// Convertir presupuesto
const obtenerTextoPresupuesto = (presupuesto) => {
  const presupuestos = { '500-2000': 'S/ 500 - S/ 2,000', '2000-5000': 'S/ 2,000 - S/ 5,000', '5000-10000': 'S/ 5,000 - S/ 10,000', '10000-20000': 'S/ 10,000 - S/ 20,000', '20000+': 'S/ 20,000+', 'flexible': 'Flexible / Por definir' };
  return presupuestos[presupuesto] || presupuesto;
};

// Convertir timeline
const obtenerTextoTimeline = (timeline) => {
  const timelines = { urgente: 'Urgente (1-2 semanas)', '1mes': '1 mes', '2-3meses': '2-3 meses', '3+meses': 'Mas de 3 meses', flexible: 'Flexible' };
  return timelines[timeline] || timeline;
};

// =====================================================
// 4. FORMULARIO
// =====================================================

// Inicializar formulario
const inicializarFormulario = () => {
  const form = document.getElementById('solicitudForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    limpiarErrores();

    // Validar campos
    if (!form.nombre.value.trim()) {
      mostrarError('nombre', 'El nombre es obligatorio');
      return;
    }

    if (!form.email.value.trim()) {
      mostrarError('email', 'El email es obligatorio');
      return;
    }

    if (!form['tipo-proyecto'].value) {
      mostrarError('tipo-proyecto', 'Selecciona un tipo de proyecto');
      return;
    }

    if (!form.terminos.checked) {
      mostrarError('terminos', 'Debes aceptar los terminos');
      return;
    }

    const datos = {
      nombre: form.nombre.value,
      email: form.email.value,
      empresa: form.empresa.value,
      telefono: form.telefono.value,
      tipoProyecto: form['tipo-proyecto'].value,
      presupuesto: form.presupuesto.value,
      timeline: form.timeline.value,
      descripcion: form.descripcion.value,
      terminos: form.terminos.checked,
      fecha: new Date().toLocaleString('es-PE')
    };
    guardarSolicitud(datos);
    mostrarExito('Solicitud enviada con exito');
    form.reset();
  });
};

// =====================================================
// 5. TABLA
// =====================================================

// Inicializar tabla
const inicializarTabla = () => {
  const tbody = document.getElementById('tablaSolicitudes');
  if (!tbody) return;
  cargarTabla();
  configurarFiltros();
  configurarBotones();
};

// Cargar tabla
const cargarTabla = (filtradas = null) => {
  const tbody = document.getElementById('tablaSolicitudes');
  const lista = filtradas || obtenerSolicitudes();

  tbody.innerHTML = '';

  if (lista.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:2rem;">No hay solicitudes</td></tr>';
    return;
  }

  lista.forEach((solicitud, index) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${solicitud.nombre}</td>
      <td>${solicitud.email}</td>
      <td>${obtenerTextoTipo(solicitud.tipoProyecto)}</td>
      <td>${solicitud.fecha}</td>
      <td>
        <a href="solicitud-detalle.html?id=${index}" class="btn-ver">Ver</a>
        <button onclick="confirmarEliminar(${index})" class="btn-eliminar">Eliminar</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  const contador = document.getElementById('totalSolicitudes');
  if (contador) contador.textContent = lista.length;
};

// =====================================================
// 6. FILTROS
// =====================================================

// Configurar filtros
const configurarFiltros = () => {
  const buscar = document.getElementById('filtroBuscar');
  const tipo = document.getElementById('filtroTipo');
  if (buscar) buscar.addEventListener('input', aplicarFiltros);
  if (tipo) tipo.addEventListener('change', aplicarFiltros);
};

// Aplicar filtros
const aplicarFiltros = () => {
  const buscar = document.getElementById('filtroBuscar').value.toLowerCase();
  const tipo = document.getElementById('filtroTipo').value;
  const lista = obtenerSolicitudes();

  const filtradas = lista.filter(s => {
    const matchBuscar = !buscar || s.nombre.toLowerCase().includes(buscar) || s.email.toLowerCase().includes(buscar);
    const matchTipo = !tipo || s.tipoProyecto === tipo;
    return matchBuscar && matchTipo;
  });

  cargarTabla(filtradas);
};

// =====================================================
// 7. DETALLE
// =====================================================

// Cargar detalle
const cargarDetalle = () => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  if (!id) {
    window.location.href = 'solicitud-list.html';
    return;
  }

  const solicitud = obtenerSolicitud(parseInt(id));
  if (!solicitud) {
    alert('Solicitud no encontrada');
    window.location.href = 'solicitud-list.html';
    return;
  }

  document.getElementById('detNombre').textContent = solicitud.nombre;
  document.getElementById('detEmail').textContent = solicitud.email;
  document.getElementById('detEmpresa').textContent = solicitud.empresa || 'No especificada';
  document.getElementById('detTelefono').textContent = solicitud.telefono || 'No especificado';
  document.getElementById('detTipo').textContent = obtenerTextoTipo(solicitud.tipoProyecto);
  document.getElementById('detPresupuesto').textContent = obtenerTextoPresupuesto(solicitud.presupuesto);
  document.getElementById('detTimeline').textContent = obtenerTextoTimeline(solicitud.timeline);
  document.getElementById('detDescripcion').textContent = solicitud.descripcion;
  document.getElementById('detFecha').textContent = solicitud.fecha;
};

// =====================================================
// 8. ACCIONES
// =====================================================

// Configurar botones
const configurarBotones = () => {
  const btnLimpiar = document.getElementById('btnLimpiarTodas');
  const btnCerrarSesion = document.getElementById('btnCerrarSesion');
  if (btnLimpiar) btnLimpiar.addEventListener('click', confirmarLimpiarTodas);
  if (btnCerrarSesion) btnCerrarSesion.addEventListener('click', cerrarSesion);
};

// Eliminar solicitud
const confirmarEliminar = (index) => {
  eliminarSolicitud(index);
  cargarTabla();
  mostrarExito('Solicitud eliminada');
};

// Limpiar todas
const confirmarLimpiarTodas = () => {
  limpiarTodasSolicitudes();
  cargarTabla();
  mostrarExito('Todas las solicitudes eliminadas');
};

// Cerrar sesion
const cerrarSesion = () => {
  localStorage.removeItem('usuarioActual');
  window.location.href = '../../index.html';
};

// =====================================================
// 9. INICIALIZACION
// =====================================================

document.addEventListener('DOMContentLoaded', () => {
  inicializarFormulario();
  inicializarTabla();
  const btnCerrarSesion = document.getElementById('btnCerrarSesion');
  if (btnCerrarSesion) btnCerrarSesion.addEventListener('click', cerrarSesion);
  const detalleContainer = document.getElementById('detalleContainer');
  if (detalleContainer) cargarDetalle();
});

// Funciones globales
window.confirmarEliminar = confirmarEliminar;
window.listarSolicitudes = () => {
  console.log('Total:', obtenerSolicitudes().length);
  console.table(obtenerSolicitudes());
};
