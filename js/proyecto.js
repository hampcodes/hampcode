// =====================================================
// GESTION DE PROYECTOS - HAMPCODE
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

  const errorAnterior = input.parentNode.querySelector('.error-mensaje');
  if (errorAnterior) errorAnterior.remove();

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
// 2. OPERACIONES BASICAS
// =====================================================

const obtenerProyectos = () => {
  const data = localStorage.getItem('proyectos');
  return data ? JSON.parse(data) : [];
};

const obtenerProyecto = (index) => {
  const lista = obtenerProyectos();
  return lista[index] || null;
};

const guardarProyecto = (datos) => {
  const lista = obtenerProyectos();
  lista.push(datos);
  localStorage.setItem('proyectos', JSON.stringify(lista));
};

const actualizarProyecto = (index, datos) => {
  const lista = obtenerProyectos();
  lista[index] = datos;
  localStorage.setItem('proyectos', JSON.stringify(lista));
};

const eliminarProyecto = (index) => {
  const lista = obtenerProyectos();
  lista.splice(index, 1);
  localStorage.setItem('proyectos', JSON.stringify(lista));
};

// =====================================================
// 3. CONVERSORES
// =====================================================

const obtenerTextoEstado = (estado) => {
  const estados = { 'en-proceso': 'En Proceso', 'completado': 'Completado', 'pausado': 'Pausado' };
  return estados[estado] || estado;
};

const obtenerColorEstado = (estado) => {
  const colores = { 'en-proceso': '#f59e0b', 'completado': '#10b981', 'pausado': '#64748b' };
  return colores[estado] || '#64748b';
};

// =====================================================
// 4. TABLA
// =====================================================

const inicializarTablaProyectos = () => {
  const tbody = document.getElementById('tablaProyectos');
  if (!tbody) return;
  cargarTablaProyectos();
  configurarFiltrosProyectos();
};

const cargarTablaProyectos = (filtrados = null) => {
  const tbody = document.getElementById('tablaProyectos');
  const lista = filtrados || obtenerProyectos();

  tbody.innerHTML = '';

  if (lista.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:2rem;">No hay proyectos</td></tr>';
    return;
  }

  lista.forEach((proyecto, index) => {
    const tecnologia = [proyecto.techFrontend, proyecto.techBackend].filter(t => t).join(' + ') || 'N/A';
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${proyecto.nombre}</td>
      <td>${proyecto.cliente}</td>
      <td>${tecnologia}</td>
      <td><span style="color:${obtenerColorEstado(proyecto.estado)};">${obtenerTextoEstado(proyecto.estado)}</span></td>
      <td>${proyecto.fechaInicio}</td>
      <td>
        <a href="proyecto-form.html?id=${index}" class="btn-ver">Editar</a>
        <button onclick="confirmarEliminarProyecto(${index})" class="btn-eliminar">Eliminar</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  const contador = document.getElementById('totalProyectos');
  if (contador) contador.textContent = lista.length;
};

// =====================================================
// 5. FILTROS
// =====================================================

const configurarFiltrosProyectos = () => {
  const buscar = document.getElementById('filtroBuscar');
  const estado = document.getElementById('filtroEstado');
  if (buscar) buscar.addEventListener('input', aplicarFiltrosProyectos);
  if (estado) estado.addEventListener('change', aplicarFiltrosProyectos);
};

const aplicarFiltrosProyectos = () => {
  const buscar = document.getElementById('filtroBuscar').value.toLowerCase();
  const estado = document.getElementById('filtroEstado').value;
  const lista = obtenerProyectos();

  const filtrados = lista.filter(p => {
    const matchBuscar = !buscar || p.nombre.toLowerCase().includes(buscar) || p.cliente.toLowerCase().includes(buscar);
    const matchEstado = !estado || p.estado === estado;
    return matchBuscar && matchEstado;
  });

  cargarTablaProyectos(filtrados);
};

// =====================================================
// 6. FORMULARIO
// =====================================================

const inicializarFormularioProyecto = () => {
  const form = document.getElementById('proyectoForm');
  if (!form) return;

  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  if (id !== null) cargarDatosProyecto(parseInt(id));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    limpiarErrores();

    // Validar campos
    if (!form.nombre.value.trim()) {
      mostrarError('nombre', 'El nombre es obligatorio');
      return;
    }

    if (!form.cliente.value.trim()) {
      mostrarError('cliente', 'El cliente es obligatorio');
      return;
    }

    if (!form.estado.value) {
      mostrarError('estado', 'Selecciona un estado');
      return;
    }

    const datos = {
      nombre: form.nombre.value,
      cliente: form.cliente.value,
      techFrontend: form.techFrontend.value,
      techBackend: form.techBackend.value,
      estado: form.estado.value,
      fechaInicio: form.fechaInicio.value,
      presupuesto: form.presupuesto.value,
      repositorio: form.repositorio.value,
      descripcion: form.descripcion.value,
      fechaCreacion: new Date().toLocaleString('es-PE')
    };

    if (id !== null) {
      actualizarProyecto(parseInt(id), datos);
      mostrarExito('Proyecto actualizado');
    } else {
      guardarProyecto(datos);
      mostrarExito('Proyecto creado');
    }

    setTimeout(() => window.location.href = 'proyecto-list.html', 1500);
  });
};

const cargarDatosProyecto = (id) => {
  const proyecto = obtenerProyecto(id);
  if (!proyecto) {
    alert('Proyecto no encontrado');
    window.location.href = 'proyecto-list.html';
    return;
  }

  const form = document.getElementById('proyectoForm');
  const titulo = document.getElementById('formTitulo');

  if (titulo) titulo.textContent = 'Editar Proyecto';

  form.nombre.value = proyecto.nombre;
  form.cliente.value = proyecto.cliente;
  form.techFrontend.value = proyecto.techFrontend;
  form.techBackend.value = proyecto.techBackend;
  form.estado.value = proyecto.estado;
  form.fechaInicio.value = proyecto.fechaInicio;
  form.presupuesto.value = proyecto.presupuesto;
  form.repositorio.value = proyecto.repositorio;
  form.descripcion.value = proyecto.descripcion;
};

// =====================================================
// 7. ACCIONES
// =====================================================

const confirmarEliminarProyecto = (index) => {
  eliminarProyecto(index);
  cargarTablaProyectos();
  mostrarExito('Proyecto eliminado');
};

// =====================================================
// 8. INICIALIZACION
// =====================================================

document.addEventListener('DOMContentLoaded', () => {
  inicializarTablaProyectos();
  inicializarFormularioProyecto();
});

// Funciones globales
window.confirmarEliminarProyecto = confirmarEliminarProyecto;
window.listarProyectos = () => {
  console.log('Total:', obtenerProyectos().length);
  console.table(obtenerProyectos());
};
