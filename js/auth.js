/**
 * Módulo de Autenticación, Usuarios, Roles (RBAC) y Validaciones de Seguridad
 * Agencia de Turismo Ayopayamanta — Propietario: Hernán Coca
 *
 * Incluye:
 * - Cifrado SHA-256 puro en JavaScript (funciona en HTTP, Laragon y file://)
 * - Control de Acceso Basado en Roles: admin, operador, guia, turista
 * - Validador estricto de contraseñas seguras en tiempo real
 * - Protección contra fuerza bruta (bloqueo tras 3 intentos fallidos)
 * - Bitácora de auditoría de eventos de seguridad
 */

const STORAGE_KEYS = {
  USERS: 'ayopayamanta_users_v1',
  SESSION: 'ayopayamanta_session_v1',
  RESERVAS: 'ayopayamanta_reservas_v1',
  AVISOS: 'ayopayamanta_avisos_v1',
  AUDIT: 'ayopayamanta_audit_v1',
  LOCKOUT: 'ayopayamanta_lockout_v1'
};

const ROLES_CONFIG = {
  admin: {
    label: 'Administrador',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    icon: 'fa-shield-halved',
    permisos: ['panel', 'usuarios', 'rutas', 'eliminar_rutas', 'reservas', 'cancelar_reservas', 'avisos', 'auditoria']
  },
  operador: {
    label: 'Operador / Reservas',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-300',
    icon: 'fa-headset',
    permisos: ['panel', 'rutas', 'reservas', 'avisos']
  },
  guia: {
    label: 'Guía / Logística',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
    icon: 'fa-compass',
    permisos: ['panel', 'mis_rutas', 'avisos']
  },
  turista: {
    label: 'Turista',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
    icon: 'fa-user',
    permisos: ['reservar', 'mis_reservas', 'favoritos']
  }
};

// ==========================================
// 1. HASH SHA-256 PURO EN JAVASCRIPT
// ==========================================
function sha256(ascii) {
  function rightRotate(value, amount) {
    return (value >>> amount) | (value << (32 - amount));
  }
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let result = '';
  const words = [];
  const asciiBitLength = ascii.length * 8;
  const hash = [];
  const k = [];
  let primeCounter = 0;
  const isComposite = {};

  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
    }
  }

  ascii += '\x80';
  while ((ascii.length % 64) - 56) ascii += '\x00';
  for (let i = 0; i < ascii.length; i++) {
    const j = ascii.charCodeAt(i);
    if (j >> 8) return '';
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  for (let j = 0; j < words.length;) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2];
      const a = hash[0], e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash.unshift((temp1 + temp2) | 0);
      hash[4] = (hash[4] + temp1) | 0;
      hash.pop();
    }
    for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
  }

  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

function hashPassword(plainText) {
  return sha256('AyopayamantaSalt#2026::' + plainText);
}

// ==========================================
// 2. DATOS INICIALES (USUARIOS, RESERVAS, AVISOS)
// ==========================================
function inicializarDatosAuth() {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    const usuariosIniciales = [
      {
        id: 'usr-admin-1',
        nombre: 'Hernán Coca',
        email: 'hernan.coca@ayopayamanta.bo',
        telefono: '70712345',
        rol: 'admin',
        cargo: 'Fundador y Gerente General',
        zonaAsignada: 'Todas las Zonas',
        passwordHash: hashPassword('Admin@2026'),
        activo: true,
        protegido: true,
        creadoEn: '2026-01-10'
      },
      {
        id: 'usr-op-1',
        nombre: 'Valeria Mendoza Ríos',
        email: 'valeria.mendoza@ayopayamanta.bo',
        telefono: '71723456',
        rol: 'operador',
        cargo: 'Coordinadora de Operaciones y Rutas',
        zonaAsignada: 'Metropolitana',
        passwordHash: hashPassword('Operador@2026'),
        activo: true,
        protegido: false,
        creadoEn: '2026-01-15'
      },
      {
        id: 'usr-op-2',
        nombre: 'Camila Rojas Peñaranda',
        email: 'camila.rojas@ayopayamanta.bo',
        telefono: '72734567',
        rol: 'operador',
        cargo: 'Atención al Cliente, Reservas y Marketing',
        zonaAsignada: 'Metropolitana',
        passwordHash: hashPassword('Operador@2026'),
        activo: true,
        protegido: false,
        creadoEn: '2026-02-01'
      },
      {
        id: 'usr-guia-1',
        nombre: 'Mateo Quispe Mamani',
        email: 'mateo.quispe@ayopayamanta.bo',
        telefono: '73745678',
        rol: 'guia',
        cargo: 'Guía Turístico Principal (Zona Andina)',
        zonaAsignada: 'Ayopaya y Zona Andina',
        passwordHash: hashPassword('Guia@2026'),
        activo: true,
        protegido: false,
        creadoEn: '2026-02-05'
      },
      {
        id: 'usr-guia-2',
        nombre: 'Lucía Fernández Vargas',
        email: 'lucia.fernandez@ayopayamanta.bo',
        telefono: '74756789',
        rol: 'guia',
        cargo: 'Guía Cultural y Gastronómica',
        zonaAsignada: 'Valle Alto',
        passwordHash: hashPassword('Guia@2026'),
        activo: true,
        protegido: false,
        creadoEn: '2026-02-10'
      },
      {
        id: 'usr-guia-3',
        nombre: 'Diego Torrico Salazar',
        email: 'diego.torrico@ayopayamanta.bo',
        telefono: '75767890',
        rol: 'guia',
        cargo: 'Guía de Ecoturismo y Aventura',
        zonaAsignada: 'El Trópico',
        passwordHash: hashPassword('Guia@2026'),
        activo: true,
        protegido: false,
        creadoEn: '2026-02-12'
      },
      {
        id: 'usr-guia-4',
        nombre: 'Ramiro Choque Condori',
        email: 'ramiro.choque@ayopayamanta.bo',
        telefono: '76778901',
        rol: 'guia',
        cargo: 'Encargado de Transporte y Logística',
        zonaAsignada: 'Cono Sur',
        passwordHash: hashPassword('Guia@2026'),
        activo: true,
        protegido: false,
        creadoEn: '2026-02-15'
      },
      {
        id: 'usr-turista-1',
        nombre: 'Nilson Javier Salinas Villalpando',
        email: 'turista@ejemplo.bo',
        telefono: '60789012',
        rol: 'turista',
        cargo: 'Cliente Registrado',
        zonaAsignada: '',
        passwordHash: hashPassword('Turista@2026'),
        activo: true,
        protegido: false,
        creadoEn: '2026-11-30'
      }
    ];
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(usuariosIniciales));
  }

  if (!localStorage.getItem(STORAGE_KEYS.RESERVAS)) {
    const reservasIniciales = [
      {
        id: 'RES-1001',
        usuarioId: 'usr-turista-1',
        clienteNombre: 'Nilson Javier Salinas Villalpando',
        clienteEmail: 'turista@ejemplo.bo',
        clienteTelefono: '60789012',
        destinoId: 'ayopaya-independencia',
        destinoNombre: 'Independencia (Villa de Independencia)',
        region: 'Ayopaya y Zona Andina',
        fechaViaje: '2026-12-12',
        personas: 3,
        paquete: 'Full Day + Guía Bilingüe + Degustación',
        montoBs: 660,
        notas: 'Interesados en el Cañón Santa Rosa y compra de chirimoya.',
        estado: 'Confirmada',
        creadoEn: '2026-12-01 10:15'
      },
      {
        id: 'RES-1002',
        usuarioId: 'usr-turista-1',
        clienteNombre: 'Nilson Javier Salinas Villalpando',
        clienteEmail: 'turista@ejemplo.bo',
        clienteTelefono: '60789012',
        destinoId: 'esteban-arce-tarata',
        destinoNombre: 'Tarata',
        region: 'Valle Alto',
        fechaViaje: '2026-12-19',
        personas: 2,
        paquete: 'Tour Cultural y Gastronómico',
        montoBs: 280,
        notas: 'Almuerzo tradicional de chorizo tarateño.',
        estado: 'Pendiente',
        creadoEn: '2026-12-02 14:30'
      }
    ];
    localStorage.setItem(STORAGE_KEYS.RESERVAS, JSON.stringify(reservasIniciales));
  }

  if (!localStorage.getItem(STORAGE_KEYS.AVISOS)) {
    const avisosIniciales = [
      {
        id: 'AV-1',
        autor: 'Mateo Quispe Mamani',
        rolAutor: 'Guía Zona Andina',
        region: 'Ayopaya y Zona Andina',
        tipo: 'recomendacion',
        mensaje: 'Carretera a Villa de la Independencia transitable con normalidad. Recomendamos llevar abrigo ligero para la mañana y cámara para el Cañón Santa Rosa.',
        fecha: '2026-12-02 08:30'
      },
      {
        id: 'AV-2',
        autor: 'Diego Torrico Salazar',
        rolAutor: 'Guía Trópico',
        region: 'El Trópico',
        tipo: 'clima',
        mensaje: 'Clima soleado en Villa Tunari (29°C). Condiciones óptimas para rafting en el Río Espíritu Santo y visita al Parque Machía.',
        fecha: '2026-12-02 09:45'
      }
    ];
    localStorage.setItem(STORAGE_KEYS.AVISOS, JSON.stringify(avisosIniciales));
  }

  if (!localStorage.getItem(STORAGE_KEYS.AUDIT)) {
    const auditInicial = [
      {
        fecha: '2026-12-02 08:00:00',
        usuario: 'Hernán Coca (admin)',
        evento: 'SISTEMA_INICIADO',
        detalle: 'Plataforma web Ayopayamanta inicializada con 7 empleados y control de roles RBAC.'
      }
    ];
    localStorage.setItem(STORAGE_KEYS.AUDIT, JSON.stringify(auditInicial));
  }
}

// ==========================================
// 3. ACCESO A DATOS Y AUDITORÍA
// ==========================================
function obtenerUsuarios() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
}

function guardarUsuarios(lista) {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(lista));
}

function obtenerReservas() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.RESERVAS) || '[]');
}

function guardarReservas(lista) {
  localStorage.setItem(STORAGE_KEYS.RESERVAS, JSON.stringify(lista));
}

function obtenerAvisos() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.AVISOS) || '[]');
}

function guardarAvisos(lista) {
  localStorage.setItem(STORAGE_KEYS.AVISOS, JSON.stringify(lista));
}

function obtenerAuditoria() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.AUDIT) || '[]');
}

function registrarAuditoria(evento, detalle, usuarioForzado = null) {
  const logs = obtenerAuditoria();
  const sesion = obtenerUsuarioActual();
  const actor = usuarioForzado || (sesion ? `${sesion.nombre} (${sesion.rol})` : 'Visitante anónimo');
  const ahora = new Date();
  const fechaStr = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(ahora.getDate()).padStart(2, '0')} ${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}:${String(ahora.getSeconds()).padStart(2, '0')}`;

  logs.unshift({
    fecha: fechaStr,
    usuario: actor,
    evento,
    detalle
  });
  // Mantener los últimos 80 eventos
  if (logs.length > 80) logs.length = 80;
  localStorage.setItem(STORAGE_KEYS.AUDIT, JSON.stringify(logs));
}

// ==========================================
// 4. VALIDACIONES ESTRICTAS (CONTRASEÑA, EMAIL, TELÉFONO, NOMBRE)
// ==========================================
function validarNombre(nombre) {
  const limpio = (nombre || '').trim();
  if (limpio.length < 3) return { valido: false, mensaje: 'El nombre debe tener al menos 3 caracteres.' };
  if (limpio.length > 60) return { valido: false, mensaje: 'El nombre no puede superar los 60 caracteres.' };
  if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s.'-]+$/.test(limpio)) {
    return { valido: false, mensaje: 'El nombre solo debe contener letras y espacios.' };
  }
  return { valido: true, mensaje: '' };
}

function validarEmail(email) {
  const limpio = (email || '').trim().toLowerCase();
  const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!regex.test(limpio)) {
    return { valido: false, mensaje: 'Ingresa un correo electrónico válido (ej. nombre@correo.bo).' };
  }
  return { valido: true, mensaje: '' };
}

function validarTelefono(telefono) {
  const limpio = (telefono || '').replace(/[\s\-+]/g, '');
  if (!limpio) return { valido: false, mensaje: 'Ingresa un número de teléfono celular o fijo (8 dígitos).' };
  if (!/^[467]\d{7}$/.test(limpio)) {
    return { valido: false, mensaje: 'Ingresa un teléfono boliviano válido de 8 dígitos (inicia con 6, 7 o 4).' };
  }
  return { valido: true, mensaje: '' };
}

/**
 * Evalúa la seguridad de una contraseña en tiempo real (reglas simples y claras)
 */
function validarContrasena(pwd) {
  const valor = pwd || '';
  const reglas = {
    minLength: valor.length >= 8,
    uppercase: /[A-Z]/.test(valor),
    number: /[0-9]/.test(valor),
    special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?¡¿]/.test(valor),
    noSpaces: valor.length > 0 && !/\s/.test(valor)
  };

  const faltantes = [];
  if (!reglas.minLength) faltantes.push('8+ caracteres');
  if (!reglas.uppercase) faltantes.push('1 mayúscula');
  if (!reglas.number) faltantes.push('1 número');
  if (!reglas.special) faltantes.push('1 símbolo');
  if (valor.length > 0 && !reglas.noSpaces) faltantes.push('sin espacios');

  const cumplidas = [reglas.minLength, reglas.uppercase, reglas.number, reglas.special].filter(Boolean).length;
  const valido = faltantes.length === 0 && valor.length > 0;

  let nivel = '';
  let colorBar = 'bg-slate-200';
  let colorText = 'text-slate-500';
  let porcentaje = 0;

  if (valor.length > 0) {
    porcentaje = Math.round((cumplidas / 4) * 100);
    if (cumplidas <= 1) {
      nivel = 'Débil';
      colorBar = 'bg-rose-500';
      colorText = 'text-rose-600';
    } else if (cumplidas <= 2) {
      nivel = 'Media';
      colorBar = 'bg-amber-500';
      colorText = 'text-amber-600';
    } else if (cumplidas === 3 || !valido) {
      nivel = 'Casi lista';
      colorBar = 'bg-blue-500';
      colorText = 'text-blue-600';
    } else {
      nivel = 'Segura';
      colorBar = 'bg-emerald-500';
      colorText = 'text-emerald-700';
    }
  }

  return { valido, score: cumplidas, porcentaje, nivel, colorBar, colorText, reglas, faltantes };
}

/**
 * Medidor minimalista de contraseña (sin cajas cargadas)
 */
function renderizarMedidorContrasena(pwd, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (!pwd) {
    container.innerHTML = `<p class="mt-1 text-[11px] text-slate-400">Mín. 8 caracteres, 1 mayúscula, 1 número y 1 símbolo.</p>`;
    return;
  }

  const ev = validarContrasena(pwd);
  const detalle = ev.valido
    ? `<span class="text-emerald-700 font-semibold"><i class="fa-solid fa-check mr-1"></i>Contraseña segura</span>`
    : `<span class="text-slate-500">Falta: <span class="${ev.colorText} font-medium">${ev.faltantes.join(', ')}</span></span>`;

  container.innerHTML = `
    <div class="mt-1.5 space-y-1">
      <div class="w-full h-1 bg-slate-200 rounded-full overflow-hidden">
        <div class="h-full ${ev.colorBar} transition-all duration-300" style="width: ${ev.porcentaje}%"></div>
      </div>
      <div class="flex items-center justify-between text-[11px]">
        <span>${detalle}</span>
        <span class="font-bold ${ev.colorText}">${ev.nivel}</span>
      </div>
    </div>
  `;
}

// ==========================================
// 5. GESTIÓN DE SESIÓN Y PROTECCIÓN FUERZA BRUTA
// ==========================================
function obtenerUsuarioActual() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
    if (!raw) return null;
    const sesion = JSON.parse(raw);
    // Sincronizar con la lista de usuarios por si el admin cambió el rol o lo desactivó
    const usuarioDb = obtenerUsuarios().find(u => u.id === sesion.id);
    if (!usuarioDb || !usuarioDb.activo) {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
      return null;
    }
    return usuarioDb;
  } catch (e) {
    return null;
  }
}

function tienePermiso(permiso) {
  const user = obtenerUsuarioActual();
  if (!user) return false;
  const conf = ROLES_CONFIG[user.rol];
  return conf ? conf.permisos.includes(permiso) : false;
}

function obtenerEstadoBloqueo() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEYS.LOCKOUT) || '{"intentos":0,"bloqueadoHasta":0}');
    const ahora = Date.now();
    if (data.bloqueadoHasta > ahora) {
      return { bloqueado: true, segundosRestantes: Math.ceil((data.bloqueadoHasta - ahora) / 1000), intentos: data.intentos };
    }
    if (data.bloqueadoHasta > 0 && data.bloqueadoHasta <= ahora) {
      localStorage.setItem(STORAGE_KEYS.LOCKOUT, JSON.stringify({ intentos: 0, bloqueadoHasta: 0 }));
      return { bloqueado: false, segundosRestantes: 0, intentos: 0 };
    }
    return { bloqueado: false, segundosRestantes: 0, intentos: data.intentos || 0 };
  } catch (e) {
    return { bloqueado: false, segundosRestantes: 0, intentos: 0 };
  }
}

function registrarIntentoFallido(email) {
  const estado = obtenerEstadoBloqueo();
  const nuevosIntentos = estado.intentos + 1;
  if (nuevosIntentos >= 3) {
    const bloqueadoHasta = Date.now() + 30 * 1000; // 30 segundos de bloqueo
    localStorage.setItem(STORAGE_KEYS.LOCKOUT, JSON.stringify({ intentos: nuevosIntentos, bloqueadoHasta }));
    registrarAuditoria('LOGIN_BLOQUEADO', `Bloqueo temporal (30s) tras 3 intentos fallidos para ${email}.`, email);
    return { bloqueado: true, intentos: nuevosIntentos, restantes: 0 };
  } else {
    localStorage.setItem(STORAGE_KEYS.LOCKOUT, JSON.stringify({ intentos: nuevosIntentos, bloqueadoHasta: 0 }));
    registrarAuditoria('LOGIN_FALLIDO', `Credenciales incorrectas (intento ${nuevosIntentos}/3) para ${email}.`, email);
    return { bloqueado: false, intentos: nuevosIntentos, restantes: 3 - nuevosIntentos };
  }
}

function limpiarBloqueoLogin() {
  localStorage.setItem(STORAGE_KEYS.LOCKOUT, JSON.stringify({ intentos: 0, bloqueadoHasta: 0 }));
}

/**
 * Iniciar Sesión
 */
function iniciarSesion(email, password) {
  const bloqueo = obtenerEstadoBloqueo();
  if (bloqueo.bloqueado) {
    return {
      ok: false,
      bloqueado: true,
      segundos: bloqueo.segundosRestantes,
      mensaje: `Demasiados intentos fallidos. Espera ${bloqueo.segundosRestantes} segundos para volver a intentar.`
    };
  }

  const emailLimpio = (email || '').trim().toLowerCase();
  if (!emailLimpio || !password) {
    return { ok: false, mensaje: 'Completa tu correo electrónico y contraseña.' };
  }

  const usuarios = obtenerUsuarios();
  const usuario = usuarios.find(u => u.email.toLowerCase() === emailLimpio);

  if (!usuario) {
    const fallo = registrarIntentoFallido(emailLimpio);
    return {
      ok: false,
      bloqueado: fallo.bloqueado,
      mensaje: fallo.bloqueado
        ? 'Acceso bloqueado temporalmente por 30 segundos tras 3 intentos fallidos.'
        : `Correo o contraseña incorrectos. Te quedan ${fallo.restantes} intento(s).`
    };
  }

  if (!usuario.activo) {
    registrarAuditoria('LOGIN_SUSPENDIDO', `Intento de acceso a cuenta desactivada: ${emailLimpio}.`, emailLimpio);
    return { ok: false, mensaje: 'Esta cuenta ha sido suspendida por el administrador (Hernán Coca).' };
  }

  if (usuario.passwordHash !== hashPassword(password)) {
    const fallo = registrarIntentoFallido(emailLimpio);
    return {
      ok: false,
      bloqueado: fallo.bloqueado,
      mensaje: fallo.bloqueado
        ? 'Acceso bloqueado temporalmente por 30 segundos tras 3 intentos fallidos.'
        : `Correo o contraseña incorrectos. Te quedan ${fallo.restantes} intento(s).`
    };
  }

  // Éxito
  limpiarBloqueoLogin();
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify({ id: usuario.id, loginAt: Date.now() }));
  registrarAuditoria('LOGIN_EXITOSO', `Inicio de sesión correcto con rol "${ROLES_CONFIG[usuario.rol].label}".`, `${usuario.nombre} (${usuario.rol})`);
  return { ok: true, usuario };
}

/**
 * Registrar nuevo usuario (por defecto rol 'turista', o rol personalizado si lo crea el admin)
 */
function registrarUsuario({ nombre, email, telefono, password, confirmPassword, rol = 'turista', cargo = 'Cliente Registrado', zonaAsignada = '' }, creadoPorAdmin = false) {
  const valNombre = validarNombre(nombre);
  if (!valNombre.valido) return { ok: false, mensaje: valNombre.mensaje };

  const valEmail = validarEmail(email);
  if (!valEmail.valido) return { ok: false, mensaje: valEmail.mensaje };

  const valTel = validarTelefono(telefono);
  if (!valTel.valido) return { ok: false, mensaje: valTel.mensaje };

  const valPwd = validarContrasena(password);
  if (!valPwd.valido) {
    return { ok: false, mensaje: 'La contraseña no cumple con todos los requisitos de seguridad obligatorios.' };
  }

  if (password !== confirmPassword) {
    return { ok: false, mensaje: 'Las contraseñas no coinciden. Verifica ambos campos.' };
  }

  const usuarios = obtenerUsuarios();
  const emailLimpio = email.trim().toLowerCase();
  if (usuarios.some(u => u.email.toLowerCase() === emailLimpio)) {
    return { ok: false, mensaje: 'Ya existe una cuenta registrada con ese correo electrónico.' };
  }

  // Seguridad: solo un admin autenticado puede asignar roles distintos a turista
  let rolFinal = 'turista';
  if (creadoPorAdmin && tienePermiso('usuarios') && ROLES_CONFIG[rol]) {
    rolFinal = rol;
  }

  const hoy = new Date().toISOString().split('T')[0];
  const nuevoUsuario = {
    id: 'usr-' + Date.now(),
    nombre: nombre.trim(),
    email: emailLimpio,
    telefono: telefono.replace(/[\s\-+]/g, ''),
    rol: rolFinal,
    cargo: cargo.trim() || (rolFinal === 'turista' ? 'Cliente Registrado' : ROLES_CONFIG[rolFinal].label),
    zonaAsignada: zonaAsignada || '',
    passwordHash: hashPassword(password),
    activo: true,
    protegido: false,
    creadoEn: hoy
  };

  usuarios.push(nuevoUsuario);
  guardarUsuarios(usuarios);

  if (creadoPorAdmin) {
    registrarAuditoria('USUARIO_CREADO', `Se creó la cuenta ${nuevoUsuario.email} con rol ${rolFinal}.`);
  } else {
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify({ id: nuevoUsuario.id, loginAt: Date.now() }));
    registrarAuditoria('REGISTRO_TURISTA', `Nuevo turista registrado: ${nuevoUsuario.nombre} (${nuevoUsuario.email}).`, `${nuevoUsuario.nombre} (turista)`);
  }

  return { ok: true, usuario: nuevoUsuario };
}

/**
 * Cambiar contraseña del usuario autenticado
 */
function cambiarContrasenaActual(pwdActual, pwdNueva, pwdConfirm) {
  const user = obtenerUsuarioActual();
  if (!user) return { ok: false, mensaje: 'Debes iniciar sesión primero.' };

  if (user.passwordHash !== hashPassword(pwdActual)) {
    return { ok: false, mensaje: 'La contraseña actual ingresada es incorrecta.' };
  }

  const evalNueva = validarContrasena(pwdNueva);
  if (!evalNueva.valido) {
    return { ok: false, mensaje: 'La nueva contraseña no cumple con los criterios de seguridad.' };
  }

  if (pwdNueva !== pwdConfirm) {
    return { ok: false, mensaje: 'La confirmación de la nueva contraseña no coincide.' };
  }

  if (pwdActual === pwdNueva) {
    return { ok: false, mensaje: 'La nueva contraseña debe ser diferente a la contraseña actual.' };
  }

  const usuarios = obtenerUsuarios();
  const idx = usuarios.findIndex(u => u.id === user.id);
  if (idx !== -1) {
    usuarios[idx].passwordHash = hashPassword(pwdNueva);
    guardarUsuarios(usuarios);
    registrarAuditoria('CAMBIO_CONTRASENA', `El usuario ${user.email} actualizó su contraseña correctamente.`);
    return { ok: true, mensaje: '¡Contraseña actualizada con éxito!' };
  }
  return { ok: false, mensaje: 'Error al actualizar el usuario.' };
}

function cerrarSesion() {
  const user = obtenerUsuarioActual();
  if (user) {
    registrarAuditoria('LOGOUT', `Cierre de sesión de ${user.email}.`);
  }
  localStorage.removeItem(STORAGE_KEYS.SESSION);
  actualizarUISesion();
  if (typeof cerrarPanelGestion === 'function') cerrarPanelGestion();
  if (typeof renderizarDestinos === 'function') renderizarDestinos();
  mostrarNotificacion('Has cerrado sesión correctamente.', 'info');
}

// ==========================================
// 6. UI DE AUTENTICACIÓN (MODALES Y NAVBAR)
// ==========================================
function toggleVisibilidadPassword(inputId, btnEl) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const icon = btnEl.querySelector('i');
  if (input.type === 'password') {
    input.type = 'text';
    if (icon) icon.className = 'fa-regular fa-eye-slash';
  } else {
    input.type = 'password';
    if (icon) icon.className = 'fa-regular fa-eye';
  }
}

function autocompletarDemo(email, pwd) {
  const inpEmail = document.getElementById('login-email');
  const inpPwd = document.getElementById('login-password');
  if (inpEmail) inpEmail.value = email;
  if (inpPwd) inpPwd.value = pwd;
  mostrarNotificacion(`Credenciales demo cargadas para ${email}`, 'info');
}

function abrirModalAuth(tab = 'login') {
  const modal = document.getElementById('modal-auth');
  if (!modal) return;
  cambiarTabAuth(tab);
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';
}

function cerrarModalAuth() {
  const modal = document.getElementById('modal-auth');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.body.style.overflow = 'auto';
}

function cambiarTabAuth(tab) {
  const panelLogin = document.getElementById('form-login-container');
  const panelReg = document.getElementById('form-registro-container');
  const tabLogin = document.getElementById('tab-btn-login');
  const tabReg = document.getElementById('tab-btn-registro');
  const errLogin = document.getElementById('login-error-msg');
  const errReg = document.getElementById('registro-error-msg');

  if (errLogin) errLogin.classList.add('hidden');
  if (errReg) errReg.classList.add('hidden');

  if (tab === 'login') {
    panelLogin?.classList.remove('hidden');
    panelReg?.classList.add('hidden');
    tabLogin?.classList.add('bg-emerald-600', 'text-white');
    tabLogin?.classList.remove('text-slate-600', 'hover:bg-slate-100');
    tabReg?.classList.remove('bg-emerald-600', 'text-white');
    tabReg?.classList.add('text-slate-600', 'hover:bg-slate-100');
  } else {
    panelLogin?.classList.add('hidden');
    panelReg?.classList.remove('hidden');
    tabReg?.classList.add('bg-emerald-600', 'text-white');
    tabReg?.classList.remove('text-slate-600', 'hover:bg-slate-100');
    tabLogin?.classList.remove('bg-emerald-600', 'text-white');
    tabLogin?.classList.add('text-slate-600', 'hover:bg-slate-100');
    renderizarMedidorContrasena(document.getElementById('reg-password')?.value || '', 'reg-pwd-meter');
  }
}

function actualizarUISesion() {
  const area = document.getElementById('navbar-auth-area');
  if (!area) return;

  const user = obtenerUsuarioActual();
  if (!user) {
    area.innerHTML = `
      <button onclick="abrirModalAuth('login')" class="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold px-3.5 py-2.5 rounded-xl transition border border-slate-200">
        <i class="fa-solid fa-right-to-bracket text-emerald-700"></i>
        <span>Ingresar</span>
      </button>
    `;
  } else {
    const conf = ROLES_CONFIG[user.rol] || ROLES_CONFIG.turista;
    const esStaff = ['admin', 'operador', 'guia'].includes(user.rol);
    const textoBotonPanel = user.rol === 'admin' ? 'Panel Admin' : (esStaff ? 'Mi Panel' : 'Mi Cuenta');

    area.innerHTML = `
      <div class="flex items-center gap-2">
        <button onclick="abrirPanelGestion()" class="inline-flex items-center gap-2 bg-slate-900 hover:bg-emerald-800 text-white text-xs font-semibold px-3.5 py-2 rounded-xl shadow-sm transition">
          <i class="fa-solid ${conf.icon} text-emerald-400"></i>
          <span class="hidden sm:inline">${textoBotonPanel}</span>
          <span class="px-1.5 py-0.5 rounded bg-white/15 text-[10px] uppercase tracking-wider">${user.rol}</span>
        </button>
        <button onclick="cerrarSesion()" class="w-9 h-9 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 flex items-center justify-center transition" title="Cerrar sesión (${user.nombre})">
          <i class="fa-solid fa-right-from-bracket text-xs"></i>
        </button>
      </div>
    `;
  }

  // Sincronizar herramientas de edición del mapa, popups y calendario según el rol actual
  if (typeof actualizarControlesEdicionMapa === 'function') actualizarControlesEdicionMapa();
  if (typeof renderizarCalendarioPublico === 'function') renderizarCalendarioPublico();
  if (typeof renderMapMarkers === 'function' && typeof cochabambaTurismoData !== 'undefined') {
    renderMapMarkers(typeof obtenerDestinosFiltrados === 'function' ? obtenerDestinosFiltrados() : cochabambaTurismoData);
  }
}

/**
 * Toast de notificaciones elegante
 */
function mostrarNotificacion(mensaje, tipo = 'success') {
  let toastContainer = document.getElementById('toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.className = 'fixed bottom-5 right-5 z-[100] flex flex-col gap-2 max-w-sm';
    document.body.appendChild(toastContainer);
  }

  const estilos = {
    success: 'bg-emerald-700 text-white border-emerald-500',
    error: 'bg-rose-600 text-white border-rose-400',
    warning: 'bg-amber-600 text-white border-amber-400',
    info: 'bg-slate-800 text-white border-slate-600'
  };
  const iconos = {
    success: 'fa-circle-check',
    error: 'fa-circle-exclamation',
    warning: 'fa-triangle-exclamation',
    info: 'fa-circle-info'
  };

  const toast = document.createElement('div');
  toast.className = `flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl border text-xs font-medium ${estilos[tipo] || estilos.info} transition-all duration-300`;
  toast.innerHTML = `<i class="fa-solid ${iconos[tipo] || iconos.info} text-sm"></i><span>${mensaje}</span>`;
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    setTimeout(() => toast.remove(), 300);
  }, 3600);
}

// ==========================================
// 7. EVENTOS DE FORMULARIOS AUTH
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  inicializarDatosAuth();
  actualizarUISesion();

  // Formulario Login
  const formLogin = document.getElementById('form-login');
  if (formLogin) {
    formLogin.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value;
      const pwd = document.getElementById('login-password').value;
      const errEl = document.getElementById('login-error-msg');

      const res = iniciarSesion(email, pwd);
      if (!res.ok) {
        if (errEl) {
          errEl.textContent = res.mensaje;
          errEl.classList.remove('hidden');
        }
        return;
      }

      if (errEl) errEl.classList.add('hidden');
      formLogin.reset();
      cerrarModalAuth();
      actualizarUISesion();
      if (typeof renderizarDestinos === 'function') renderizarDestinos();
      mostrarNotificacion(`¡Bienvenido/a, ${res.usuario.nombre}! (${ROLES_CONFIG[res.usuario.rol].label})`, 'success');

      // Si es staff (admin, operador o guía), ofrecer abrir el panel automáticamente
      if (['admin', 'operador', 'guia'].includes(res.usuario.rol) && typeof abrirPanelGestion === 'function') {
        abrirPanelGestion();
      }
    });
  }

  // Medidor en vivo del formulario Registro
  const regPwdInput = document.getElementById('reg-password');
  if (regPwdInput) {
    regPwdInput.addEventListener('input', (e) => {
      renderizarMedidorContrasena(e.target.value, 'reg-pwd-meter');
    });
  }

  // Formulario Registro
  const formRegistro = document.getElementById('form-registro');
  if (formRegistro) {
    formRegistro.addEventListener('submit', (e) => {
      e.preventDefault();
      const errEl = document.getElementById('registro-error-msg');
      const res = registrarUsuario({
        nombre: document.getElementById('reg-nombre').value,
        email: document.getElementById('reg-email').value,
        telefono: document.getElementById('reg-telefono').value,
        password: document.getElementById('reg-password').value,
        confirmPassword: document.getElementById('reg-confirm-password').value,
        rol: 'turista'
      }, false);

      if (!res.ok) {
        if (errEl) {
          errEl.textContent = res.mensaje;
          errEl.classList.remove('hidden');
        }
        return;
      }

      if (errEl) errEl.classList.add('hidden');
      formRegistro.reset();
      cerrarModalAuth();
      actualizarUISesion();
      if (typeof renderizarDestinos === 'function') renderizarDestinos();
      mostrarNotificacion(`¡Cuenta creada con éxito! Bienvenido/a, ${res.usuario.nombre}.`, 'success');
    });
  }

  // Cerrar modal Auth al clic fuera
  const modalAuth = document.getElementById('modal-auth');
  if (modalAuth) {
    modalAuth.addEventListener('click', (e) => {
      if (e.target === modalAuth) cerrarModalAuth();
    });
  }
});
