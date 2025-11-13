// =====================================================
// AUTENTICACION - HAMPCODE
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
// 2. GESTION DE USUARIOS
// =====================================================

const obtenerUsuarios = () => {
  const data = localStorage.getItem('usuarios');
  return data ? JSON.parse(data) : [];
};

const guardarUsuario = (usuario) => {
  const lista = obtenerUsuarios();
  lista.push(usuario);
  localStorage.setItem('usuarios', JSON.stringify(lista));
};

const buscarUsuario = (email) => {
  const lista = obtenerUsuarios();
  return lista.find(u => u.email === email);
};

// =====================================================
// 3. SESION
// =====================================================

const validarCredenciales = (email, password) => {
  const usuario = buscarUsuario(email);
  return usuario && usuario.password === password;
};

const guardarSesion = (usuario) => {
  localStorage.setItem('usuarioActual', JSON.stringify({
    email: usuario.email,
    nombre: usuario.firstName,
    apellido: usuario.lastName
  }));
};

const cerrarSesion = () => {
  localStorage.removeItem('usuarioActual');
  window.location.href = '../../index.html';
};

// =====================================================
// 4. VALIDACIONES
// =====================================================

const validarEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

const validarPaso1 = () => {
  const form = document.getElementById('signupForm');
  const firstName = form.firstName.value.trim();
  const lastName = form.lastName.value.trim();
  const email = form.email.value.trim();

  limpiarErrores();

  if (!firstName) {
    mostrarError('firstName', 'El nombre es obligatorio');
    return false;
  }

  if (!lastName) {
    mostrarError('lastName', 'El apellido es obligatorio');
    return false;
  }

  if (!email) {
    mostrarError('email', 'El email es obligatorio');
    return false;
  }

  if (!validarEmail(email)) {
    mostrarError('email', 'Email invalido');
    return false;
  }

  return true;
};

const validarFortalezaPassword = (e) => {
  const password = e.target.value;
  const strengthBar = document.querySelector('.strength-fill');
  const strengthText = document.querySelector('.strength-text');

  if (!strengthBar || !strengthText) return;

  let fuerza = 0;
  if (password.length >= 8) fuerza++;
  if (password.match(/[a-z]/)) fuerza++;
  if (password.match(/[A-Z]/)) fuerza++;
  if (password.match(/[0-9]/)) fuerza++;
  if (password.match(/[^a-zA-Z0-9]/)) fuerza++;

  const porcentaje = (fuerza / 5) * 100;
  strengthBar.style.width = `${porcentaje}%`;

  if (fuerza <= 2) {
    strengthBar.style.background = '#ef4444';
    strengthText.textContent = 'Debil';
  } else if (fuerza <= 3) {
    strengthBar.style.background = '#f59e0b';
    strengthText.textContent = 'Media';
  } else {
    strengthBar.style.background = '#10b981';
    strengthText.textContent = 'Fuerte';
  }
};

// =====================================================
// 5. LOGIN
// =====================================================

const inicializarLogin = () => {
  const form = document.getElementById('signinForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    limpiarErrores();

    const email = form.email.value;
    const password = form.password.value;

    if (!email) {
      mostrarError('email', 'El email es obligatorio');
      return;
    }

    if (!password) {
      mostrarError('password', 'La password es obligatoria');
      return;
    }

    if (validarCredenciales(email, password)) {
      const usuario = buscarUsuario(email);
      guardarSesion(usuario);
      window.location.href = '../solicitud/solicitud-list.html';
    } else {
      mostrarError('password', 'Email o password incorrectos');
    }
  });

  configurarTogglePassword();
};

// =====================================================
// 6. REGISTRO
// =====================================================

let pasoActual = 1;

const inicializarRegistro = () => {
  const form = document.getElementById('signupForm');
  if (!form) return;

  const btnNext = document.getElementById('nextBtn');
  const btnPrev = document.getElementById('prevBtn');

  if (btnNext) {
    btnNext.addEventListener('click', () => {
      if (validarPaso1()) mostrarPaso(2);
    });
  }

  if (btnPrev) {
    btnPrev.addEventListener('click', () => mostrarPaso(1));
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    limpiarErrores();

    const password = form.password.value;
    const confirmPassword = form.confirmPassword.value;

    if (!password) {
      mostrarError('password', 'La password es obligatoria');
      return;
    }

    if (password.length < 8) {
      mostrarError('password', 'Password minimo 8 caracteres');
      return;
    }

    if (password !== confirmPassword) {
      mostrarError('confirmPassword', 'Las passwords no coinciden');
      return;
    }

    const email = form.email.value;
    if (buscarUsuario(email)) {
      mostrarError('email', 'Email ya registrado');
      return;
    }

    const nuevoUsuario = {
      firstName: form.firstName.value,
      lastName: form.lastName.value,
      email: email,
      phone: form.phone.value,
      username: form.username.value,
      password: password,
      fechaRegistro: new Date().toLocaleString('es-PE')
    };

    guardarUsuario(nuevoUsuario);
    mostrarExito('Cuenta creada con exito!');

    setTimeout(() => window.location.href = 'signin.html', 1500);
  });

  configurarTogglePassword();

  const passwordInput = document.getElementById('password');
  if (passwordInput) passwordInput.addEventListener('input', validarFortalezaPassword);
};

const mostrarPaso = (paso) => {
  const step1 = document.getElementById('step1');
  const step2 = document.getElementById('step2');
  const currentStep = document.getElementById('currentStep');
  const progressFill = document.getElementById('progressFill');

  if (paso === 1) {
    step1.classList.add('active');
    step2.classList.remove('active');
    currentStep.textContent = '1';
    progressFill.style.width = '50%';
    pasoActual = 1;
  } else {
    step1.classList.remove('active');
    step2.classList.add('active');
    currentStep.textContent = '2';
    progressFill.style.width = '100%';
    pasoActual = 2;
  }
};

// =====================================================
// 7. UTILIDADES
// =====================================================

const configurarTogglePassword = () => {
  const toggleButtons = document.querySelectorAll('.toggle-password');
  toggleButtons.forEach(button => {
    button.addEventListener('click', () => {
      const input = button.previousElementSibling;
      input.type = input.type === 'password' ? 'text' : 'password';
    });
  });
};

// =====================================================
// 8. INICIALIZACION
// =====================================================

document.addEventListener('DOMContentLoaded', () => {
  inicializarLogin();
  inicializarRegistro();
});

// Funciones globales
window.cerrarSesion = cerrarSesion;
window.listarUsuarios = () => {
  console.log('Total:', obtenerUsuarios().length);
  console.table(obtenerUsuarios());
};
