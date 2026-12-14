/**
 * Módulo de Panel de Gestión por Roles (RBAC) y Sistema de Reservas
 * Agencia de Turismo Ayopayamanta — Propietario: Hernán Coca
 *
 * Vistas según rol:
 * - admin: Usuarios y roles (CRUD), Rutas (CRUD), Reservas, Avisos, Bitácora de Auditoría, Seguridad
 * - operador: Reservas, Rutas (CRUD), Avisos, Seguridad
 * - guia: Mis Rutas / Reservas de mi Zona, Avisos de Ruta, Seguridad
 * - turista: Mis Reservas, Seguridad / Cambio de Contraseña
 */

let panelTabActual = '';
let destinoReservaActual = null;
let rutaEditandoId = null;

// Precios referenciales por paquete (en Bolivianos por persona)
const PAQUETES_TURISMO = {
  'Tour Cultural y Gastronómico': 140,
  'Full Day + Guía Bilingüe + Degustación': 220,
  'Expedición Aventura 2D/1N (Todo Incluido)': 480
};

function abrirPanelGestion(tabForzada = null) {
  const user = obtenerUsuarioActual();
  if (!user) {
    abrirModalAuth('login');
    mostrarNotificacion('Inicia sesión para acceder a tu panel.', 'warning');
    return;
  }

  const modal = document.getElementById('modal-panel');
  if (!modal) return;

  // Definir tab inicial según rol
  if (tabForzada) {
    panelTabActual = tabForzada;
  } else if (user.rol === 'admin') {
    panelTabActual = 'usuarios';
  } else if (user.rol === 'operador') {
    panelTabActual = 'reservas';
  } else if (user.rol === 'guia') {
    panelTabActual = 'mis_rutas';
  } else {
    panelTabActual = 'mis_reservas';
  }

  renderizarPanelGestion();
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';
}

function cerrarPanelGestion() {
  const modal = document.getElementById('modal-panel');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.body.style.overflow = 'auto';
}

function cambiarTabPanel(nuevaTab) {
  panelTabActual = nuevaTab;
  renderizarPanelGestion();
}

function renderizarPanelGestion() {
  const user = obtenerUsuarioActual();
  const contenedor = document.getElementById('panel-contenido-dinamico');
  if (!user || !contenedor) return;

  const conf = ROLES_CONFIG[user.rol] || ROLES_CONFIG.turista;
  const usuarios = obtenerUsuarios();
  const reservas = obtenerReservas();
  const avisos = obtenerAvisos();

  // Definir pestañas visibles según permisos del rol
  const tabsDisponibles = [];
  if (tienePermiso('usuarios')) tabsDisponibles.push({ id: 'usuarios', label: 'Usuarios y Roles', icon: 'fa-users-gear' });
  if (tienePermiso('reservas')) tabsDisponibles.push({ id: 'reservas', label: `Reservas (${reservas.filter(r => r.estado === 'Pendiente').length})`, icon: 'fa-calendar-check' });
  if (tienePermiso('rutas')) tabsDisponibles.push({ id: 'rutas', label: 'Rutas y Platos', icon: 'fa-map-location-dot' });
  if (tienePermiso('rutas')) tabsDisponibles.push({ id: 'calendario', label: 'Calendario', icon: 'fa-calendar-days' });
  if (tienePermiso('mis_rutas')) tabsDisponibles.push({ id: 'mis_rutas', label: 'Mi Zona y Salidas', icon: 'fa-compass' });
  if (tienePermiso('avisos')) tabsDisponibles.push({ id: 'avisos', label: 'Avisos de Ruta', icon: 'fa-bullhorn' });
  if (user.rol === 'turista' || tienePermiso('mis_reservas')) {
    const misResCount = reservas.filter(r => r.usuarioId === user.id || r.clienteEmail === user.email).length;
    tabsDisponibles.push({ id: 'mis_reservas', label: `Mis Reservas (${misResCount})`, icon: 'fa-ticket' });
  }
  if (tienePermiso('auditoria')) tabsDisponibles.push({ id: 'auditoria', label: 'Auditoría', icon: 'fa-shield-halved' });
  tabsDisponibles.push({ id: 'seguridad', label: 'Mi Seguridad', icon: 'fa-key' });

  // Asegurar que la tab activa exista para el rol
  if (!tabsDisponibles.some(t => t.id === panelTabActual)) {
    panelTabActual = tabsDisponibles[0].id;
  }

  // KPIs para staff
  const kpisHtml = ['admin', 'operador'].includes(user.rol) ? `
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
      <div class="p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
        <div class="text-[11px] font-semibold text-emerald-700">Rutas Activas</div>
        <div class="text-xl font-extrabold text-emerald-900">${cochabambaTurismoData.length}</div>
      </div>
      <div class="p-3 bg-blue-50 border border-blue-200 rounded-xl">
        <div class="text-[11px] font-semibold text-blue-700">Usuarios / Equipo</div>
        <div class="text-xl font-extrabold text-blue-900">${usuarios.filter(u => u.activo).length} / ${usuarios.length}</div>
      </div>
      <div class="p-3 bg-amber-50 border border-amber-200 rounded-xl">
        <div class="text-[11px] font-semibold text-amber-700">Reservas Pendientes</div>
        <div class="text-xl font-extrabold text-amber-900">${reservas.filter(r => r.estado === 'Pendiente').length}</div>
      </div>
      <div class="p-3 bg-slate-100 border border-slate-200 rounded-xl">
        <div class="text-[11px] font-semibold text-slate-600">Avisos en Vivo</div>
        <div class="text-xl font-extrabold text-slate-800">${avisos.length}</div>
      </div>
    </div>
  ` : '';

  let vistaTabHtml = '';
  switch (panelTabActual) {
    case 'usuarios':
      vistaTabHtml = generarVistaUsuarios(usuarios, user);
      break;
    case 'reservas':
      vistaTabHtml = generarVistaReservasAdmin(reservas);
      break;
    case 'rutas':
      vistaTabHtml = generarVistaGestionRutas();
      break;
    case 'calendario':
      vistaTabHtml = (typeof generarVistaGestionCalendario === 'function') ? generarVistaGestionCalendario() : '';
      break;
    case 'mis_rutas':
      vistaTabHtml = generarVistaGuia(user, reservas);
      break;
    case 'avisos':
      vistaTabHtml = generarVistaAvisos(avisos, user);
      break;
    case 'mis_reservas':
      vistaTabHtml = generarVistaMisReservas(user, reservas);
      break;
    case 'auditoria':
      vistaTabHtml = generarVistaAuditoria();
      break;
    case 'seguridad':
      vistaTabHtml = generarVistaSeguridad(user);
      break;
  }

  contenedor.innerHTML = `
    <!-- Cabecera del Panel -->
    <div class="bg-slate-900 text-white px-6 py-5 flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <div class="w-11 h-11 rounded-xl bg-emerald-600 flex items-center justify-center text-lg shadow">
          <i class="fa-solid ${conf.icon}"></i>
        </div>
        <div>
          <div class="flex items-center gap-2 flex-wrap">
            <h3 class="text-base sm:text-lg font-extrabold leading-tight">${user.nombre}</h3>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
              ${conf.label}
            </span>
          </div>
          <p class="text-xs text-slate-400 mt-0.5">${user.cargo || conf.label} ${user.zonaAsignada ? '&bull; Zona: ' + user.zonaAsignada : ''}</p>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <button onclick="cerrarSesion()" class="px-3 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white text-xs font-semibold border border-rose-500/30 transition">
          <i class="fa-solid fa-right-from-bracket mr-1"></i> Salir
        </button>
        <button onclick="cerrarPanelGestion()" class="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
    </div>

    <!-- Barra de Pestañas por Rol -->
    <div class="bg-slate-100 border-b border-slate-200 px-6 py-2.5 flex items-center gap-2 overflow-x-auto">
      ${tabsDisponibles.map(t => `
        <button onclick="cambiarTabPanel('${t.id}')" class="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${panelTabActual === t.id ? 'bg-emerald-600 text-white shadow-sm' : 'bg-white text-slate-600 hover:bg-slate-200 border border-slate-200'}">
          <i class="fa-solid ${t.icon}"></i> ${t.label}
        </button>
      `).join('')}
    </div>

    <!-- Cuerpo del Panel -->
    <div class="p-6 max-h-[68vh] overflow-y-auto bg-white">
      ${kpisHtml}
      ${vistaTabHtml}
    </div>
  `;

  // Enlazar medidores de contraseña si están visibles en esta pestaña
  if (panelTabActual === 'usuarios') {
    const inp = document.getElementById('admin-new-pwd');
    if (inp) {
      renderizarMedidorContrasena(inp.value, 'admin-pwd-meter');
      inp.addEventListener('input', (e) => renderizarMedidorContrasena(e.target.value, 'admin-pwd-meter'));
    }
  }
  if (panelTabActual === 'seguridad') {
    const inp = document.getElementById('sec-pwd-nueva');
    if (inp) {
      renderizarMedidorContrasena(inp.value, 'sec-pwd-meter');
      inp.addEventListener('input', (e) => renderizarMedidorContrasena(e.target.value, 'sec-pwd-meter'));
    }
  }
  if (panelTabActual === 'rutas' && rutaEditandoId && typeof renderizarSelectorIconos === 'function') {
    renderizarSelectorIconos('panel-poi-icon-picker', 'new-poi-icono', 'new-poi-color', 'new-poi-tipo', 'fa-utensils', '#d97706');
  }
}

// ==========================================
// VISTA 1: ADMIN - GESTIÓN DE USUARIOS Y ROLES
// ==========================================
function generarVistaUsuarios(usuarios, adminActual) {
  return `
    <div class="space-y-6">
      <!-- Crear Nuevo Usuario / Empleado -->
      <div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
        <h4 class="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
          <i class="fa-solid fa-user-plus text-emerald-600"></i> Registrar Nuevo Empleado o Usuario
        </h4>
        <form onsubmit="manejarCrearUsuarioAdmin(event)" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <input id="admin-new-nombre" type="text" required placeholder="Nombre completo" class="px-3 py-2 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none">
          <input id="admin-new-email" type="email" required placeholder="Correo (ej. guia@ayopayamanta.bo)" class="px-3 py-2 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none">
          <input id="admin-new-telefono" type="text" required placeholder="Teléfono (8 dígitos, ej. 70712345)" class="px-3 py-2 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none">

          <select id="admin-new-rol" class="px-3 py-2 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none">
            <option value="guia">Rol: Guía / Logística</option>
            <option value="operador">Rol: Operador / Reservas</option>
            <option value="admin">Rol: Administrador</option>
            <option value="turista">Rol: Turista</option>
          </select>
          <input id="admin-new-cargo" type="text" placeholder="Cargo (ej. Guía Zona Sur)" class="px-3 py-2 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none">
          <select id="admin-new-zona" class="px-3 py-2 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none">
            <option value="Todas las Zonas">Zona: Todas las Zonas</option>
            <option value="Ayopaya y Zona Andina">Zona: Ayopaya y Zona Andina</option>
            <option value="Metropolitana">Zona: Metropolitana</option>
            <option value="Valle Alto">Zona: Valle Alto</option>
            <option value="Cono Sur">Zona: Cono Sur</option>
            <option value="El Trópico">Zona: El Trópico</option>
          </select>

          <div class="relative">
            <input id="admin-new-pwd" type="password" required placeholder="Contraseña segura" class="w-full px-3 py-2 pr-9 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none">
            <button type="button" onclick="toggleVisibilidadPassword('admin-new-pwd', this)" class="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"><i class="fa-regular fa-eye"></i></button>
          </div>
          <input id="admin-new-pwd2" type="password" required placeholder="Confirmar contraseña" class="px-3 py-2 rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none">

          <button type="submit" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-xl transition shadow-sm">
            <i class="fa-solid fa-plus mr-1"></i> Crear Usuario
          </button>

          <div id="admin-pwd-meter" class="col-span-full"></div>
          <div id="admin-user-error" class="col-span-full hidden p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl font-medium"></div>
        </form>
      </div>

      <!-- Listado de Usuarios -->
      <div>
        <h4 class="text-sm font-bold text-slate-800 mb-3">Personal de Ayopayamanta y Usuarios Registrados (${usuarios.length})</h4>
        <div class="overflow-x-auto border border-slate-200 rounded-2xl">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-100 text-slate-700 uppercase text-[10px]">
              <tr>
                <th class="px-3 py-2.5">Usuario / Cargo</th>
                <th class="px-3 py-2.5">Correo / Teléfono</th>
                <th class="px-3 py-2.5">Rol en Sistema</th>
                <th class="px-3 py-2.5">Estado</th>
                <th class="px-3 py-2.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              ${usuarios.map(u => {
                const esPropioOProtegido = u.protegido || u.id === adminActual.id;
                const confRol = ROLES_CONFIG[u.rol] || ROLES_CONFIG.turista;
                return `
                  <tr class="hover:bg-slate-50/70">
                    <td class="px-3 py-2.5">
                      <div class="font-bold text-slate-800">${u.nombre} ${u.protegido ? '<span class="text-[10px] text-emerald-700">(Propietario)</span>' : ''}</div>
                      <div class="text-[11px] text-slate-500">${u.cargo || confRol.label}</div>
                    </td>
                    <td class="px-3 py-2.5">
                      <div class="text-slate-700">${u.email}</div>
                      <div class="text-[11px] text-slate-400">Tel: ${u.telefono || '-'}</div>
                    </td>
                    <td class="px-3 py-2.5">
                      ${esPropioOProtegido ? `
                        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold border ${confRol.badgeClass}">${confRol.label}</span>
                      ` : `
                        <select onchange="cambiarRolUsuario('${u.id}', this.value)" class="text-[11px] px-2 py-1 rounded-lg border border-slate-300 bg-white font-semibold">
                          <option value="admin" ${u.rol === 'admin' ? 'selected' : ''}>Administrador</option>
                          <option value="operador" ${u.rol === 'operador' ? 'selected' : ''}>Operador / Reservas</option>
                          <option value="guia" ${u.rol === 'guia' ? 'selected' : ''}>Guía / Logística</option>
                          <option value="turista" ${u.rol === 'turista' ? 'selected' : ''}>Turista</option>
                        </select>
                      `}
                    </td>
                    <td class="px-3 py-2.5">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${u.activo ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">
                        ${u.activo ? 'Activo' : 'Suspendido'}
                      </span>
                    </td>
                    <td class="px-3 py-2.5 text-right space-x-1">
                      ${!esPropioOProtegido ? `
                        <button onclick="toggleEstadoUsuario('${u.id}')" class="px-2 py-1 rounded-lg border text-[11px] font-semibold ${u.activo ? 'border-amber-300 text-amber-700 hover:bg-amber-50' : 'border-emerald-300 text-emerald-700 hover:bg-emerald-50'}" title="${u.activo ? 'Suspender cuenta' : 'Reactivar cuenta'}">
                          <i class="fa-solid ${u.activo ? 'fa-ban' : 'fa-check'}"></i>
                        </button>
                        <button onclick="eliminarUsuarioAdmin('${u.id}')" class="px-2 py-1 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-[11px]" title="Eliminar usuario">
                          <i class="fa-solid fa-trash"></i>
                        </button>
                      ` : '<span class="text-[10px] text-slate-400 italic">Protegido</span>'}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function manejarCrearUsuarioAdmin(e) {
  e.preventDefault();
  const errEl = document.getElementById('admin-user-error');
  const res = registrarUsuario({
    nombre: document.getElementById('admin-new-nombre').value,
    email: document.getElementById('admin-new-email').value,
    telefono: document.getElementById('admin-new-telefono').value,
    rol: document.getElementById('admin-new-rol').value,
    cargo: document.getElementById('admin-new-cargo').value,
    zonaAsignada: document.getElementById('admin-new-zona').value,
    password: document.getElementById('admin-new-pwd').value,
    confirmPassword: document.getElementById('admin-new-pwd2').value
  }, true);

  if (!res.ok) {
    if (errEl) {
      errEl.textContent = res.mensaje;
      errEl.classList.remove('hidden');
    }
    return;
  }

  mostrarNotificacion(`Usuario ${res.usuario.nombre} creado con rol ${ROLES_CONFIG[res.usuario.rol].label}.`, 'success');
  renderizarPanelGestion();
}

function cambiarRolUsuario(userId, nuevoRol) {
  if (!tienePermiso('usuarios')) return;
  const usuarios = obtenerUsuarios();
  const u = usuarios.find(item => item.id === userId);
  if (!u || u.protegido) return;
  const rolAnterior = u.rol;
  u.rol = nuevoRol;
  guardarUsuarios(usuarios);
  registrarAuditoria('CAMBIO_ROL', `Rol de ${u.email} actualizado de "${rolAnterior}" a "${nuevoRol}".`);
  mostrarNotificacion(`Rol de ${u.nombre} actualizado a ${ROLES_CONFIG[nuevoRol].label}.`, 'success');
  renderizarPanelGestion();
}

function toggleEstadoUsuario(userId) {
  if (!tienePermiso('usuarios')) return;
  const usuarios = obtenerUsuarios();
  const u = usuarios.find(item => item.id === userId);
  if (!u || u.protegido) return;
  u.activo = !u.activo;
  guardarUsuarios(usuarios);
  registrarAuditoria(u.activo ? 'CUENTA_ACTIVADA' : 'CUENTA_SUSPENDIDA', `Cuenta ${u.email} marcada como ${u.activo ? 'Activa' : 'Suspendida'}.`);
  mostrarNotificacion(`Cuenta de ${u.nombre} ${u.activo ? 'reactivada' : 'suspendida'}.`, u.activo ? 'success' : 'warning');
  renderizarPanelGestion();
}

function eliminarUsuarioAdmin(userId) {
  if (!tienePermiso('usuarios')) return;
  let usuarios = obtenerUsuarios();
  const u = usuarios.find(item => item.id === userId);
  if (!u || u.protegido) return;
  if (!confirm(`¿Seguro que deseas eliminar la cuenta de ${u.nombre} (${u.email})?`)) return;
  usuarios = usuarios.filter(item => item.id !== userId);
  guardarUsuarios(usuarios);
  registrarAuditoria('USUARIO_ELIMINADO', `Cuenta eliminada: ${u.nombre} (${u.email}).`);
  mostrarNotificacion(`Usuario ${u.nombre} eliminado.`, 'info');
  renderizarPanelGestion();
}

// ==========================================
// VISTA 2: ADMIN / OPERADOR - GESTIÓN DE RESERVAS
// ==========================================
function generarVistaReservasAdmin(reservas) {
  if (reservas.length === 0) {
    return '<div class="text-center py-10 text-slate-500 text-sm">Aún no hay solicitudes de reserva registradas.</div>';
  }
  const puedeCancelar = tienePermiso('cancelar_reservas');
  return `
    <div class="space-y-3">
      <div class="flex items-center justify-between flex-wrap gap-2">
        <h4 class="text-sm font-bold text-slate-800">Solicitudes de Reservas Turísticas (${reservas.length})</h4>
        ${!puedeCancelar ? '<span class="text-[11px] text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200"><i class="fa-solid fa-info-circle mr-1"></i>Rol Operador: puedes confirmar reservas (solo Admin puede cancelarlas).</span>' : ''}
      </div>
      ${reservas.map(r => {
        const badgeEstado = r.estado === 'Confirmada'
          ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
          : (r.estado === 'Cancelada' ? 'bg-rose-100 text-rose-700 border-rose-200' : 'bg-amber-100 text-amber-800 border-amber-200');
        return `
          <div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div class="space-y-1">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-extrabold text-slate-900">${r.id}</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold border ${badgeEstado}">${r.estado}</span>
                <span class="text-emerald-700 font-bold">${r.destinoNombre}</span>
                <span class="text-slate-400">(${r.region})</span>
              </div>
              <div class="text-slate-700">
                <strong>Turista:</strong> ${r.clienteNombre} &bull; ${r.clienteEmail} &bull; Tel: ${r.clienteTelefono}
              </div>
              <div class="text-slate-600">
                <i class="fa-solid fa-calendar text-emerald-600 mr-1"></i>${r.fechaViaje} &bull;
                <i class="fa-solid fa-users text-emerald-600 ml-2 mr-1"></i>${r.personas} persona(s) &bull;
                <strong class="ml-2 text-slate-800">Bs. ${r.montoBs}</strong> (${r.paquete})
              </div>
              ${r.notas ? `<div class="text-[11px] text-slate-500 italic">"${r.notas}"</div>` : ''}
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              ${r.estado !== 'Confirmada' ? `<button onclick="actualizarEstadoReserva('${r.id}', 'Confirmada')" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition">Confirmar</button>` : ''}
              ${puedeCancelar && r.estado !== 'Cancelada' ? `<button onclick="actualizarEstadoReserva('${r.id}', 'Cancelada')" class="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold transition">Cancelar</button>` : ''}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function actualizarEstadoReserva(reservaId, nuevoEstado) {
  const user = obtenerUsuarioActual();
  const reservas = obtenerReservas();
  const r = reservas.find(item => item.id === reservaId);
  if (!user || !r) return;

  // Validación estricta de permisos por rol
  const esPropia = (r.usuarioId === user.id || r.clienteEmail === user.email);
  if (nuevoEstado === 'Confirmada' && !tienePermiso('reservas')) {
    mostrarNotificacion('No tienes permiso para confirmar reservas.', 'error');
    return;
  }
  if (nuevoEstado === 'Cancelada' && !tienePermiso('cancelar_reservas') && !(esPropia && r.estado === 'Pendiente')) {
    mostrarNotificacion('Solo el Administrador puede cancelar reservas de clientes.', 'error');
    return;
  }

  r.estado = nuevoEstado;
  guardarReservas(reservas);
  registrarAuditoria('RESERVA_' + nuevoEstado.toUpperCase(), `Reserva ${r.id} (${r.destinoNombre}) marcada como ${nuevoEstado}.`);
  mostrarNotificacion(`Reserva ${r.id} actualizada a ${nuevoEstado}.`, nuevoEstado === 'Confirmada' ? 'success' : 'warning');
  renderizarPanelGestion();
}

// ==========================================
// VISTA 3: ADMIN / OPERADOR - GESTIÓN DE RUTAS, PLATOS Y POIs
// ==========================================
function generarVistaGestionRutas() {
  const rutaEditando = rutaEditandoId ? cochabambaTurismoData.find(r => r.id === rutaEditandoId) : null;
  if (rutaEditando) {
    return generarEditorRutaCompleto(rutaEditando);
  }

  return `
    <div class="space-y-6">
      <!-- Barra acceso rápido al editor de POIs en el mapa -->
      <div class="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs">
        <div class="text-emerald-900">
          <strong><i class="fa-solid fa-map-pin mr-1 text-emerald-700"></i> Edición en Mapa y Platos Típicos:</strong>
          Haz clic en <strong>"Editar"</strong> en cualquier ruta para modificar sus platos típicos, precios y puntos de interés, o añádelos directamente sobre el mapa.
        </div>
        <button onclick="activarModoAnadirPoiEnMapa()" class="shrink-0 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-sm transition">
          <i class="fa-solid fa-location-crosshairs mr-1"></i> Añadir Punto en el Mapa
        </button>
      </div>

      <!-- Formulario Agregar Nueva Ruta -->
      <div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
        <h4 class="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
          <i class="fa-solid fa-plus-circle text-emerald-600"></i> Añadir Nueva Ruta / Municipio
        </h4>
        <form onsubmit="manejarAgregarRuta(event)" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <select id="ruta-region" class="px-3 py-2 rounded-xl border border-slate-300 bg-white">
            <option value="Ayopaya y Zona Andina">Ayopaya y Zona Andina</option>
            <option value="Metropolitana">Metropolitana</option>
            <option value="Valle Alto">Valle Alto</option>
            <option value="Cono Sur">Cono Sur</option>
            <option value="El Trópico">El Trópico</option>
          </select>
          <input id="ruta-provincia" type="text" required placeholder="Provincia (ej. Tapacarí)" class="px-3 py-2 rounded-xl border border-slate-300 bg-white">
          <input id="ruta-municipio" type="text" required placeholder="Municipio / Pueblo (ej. Sipe Sipe)" class="px-3 py-2 rounded-xl border border-slate-300 bg-white">

          <input id="ruta-lat" type="number" step="0.0001" required placeholder="Latitud (ej. -17.4547)" class="px-3 py-2 rounded-xl border border-slate-300 bg-white">
          <input id="ruta-lng" type="number" step="0.0001" required placeholder="Longitud (ej. -66.3578)" class="px-3 py-2 rounded-xl border border-slate-300 bg-white">
          <input id="ruta-precio" type="number" min="30" value="150" required placeholder="Precio Base Tour (Bs.)" class="px-3 py-2 rounded-xl border border-slate-300 bg-white">

          <input id="ruta-altura" type="text" required placeholder="Altitud (ej. 2,520 m.s.n.m.)" class="px-3 py-2 rounded-xl border border-slate-300 bg-white">
          <input id="ruta-clima" type="text" required placeholder="Clima (ej. Templado seco)" class="px-3 py-2 rounded-xl border border-slate-300 bg-white">
          <input id="ruta-plato" type="text" required placeholder="Plato Típico (ej. Guarapo y Quesillo)" class="px-3 py-2 rounded-xl border border-slate-300 bg-white">

          <input id="ruta-atractivo" type="text" required placeholder="Atractivo principal (ej. Inkarraqay)" class="px-3 py-2 rounded-xl border border-slate-300 bg-white">
          <input id="ruta-foto" type="url" placeholder="URL de fotografía (opcional)" class="px-3 py-2 rounded-xl border border-slate-300 bg-white">
          <input id="ruta-dist" type="number" min="0" value="30" placeholder="Distancia base (km)" class="px-3 py-2 rounded-xl border border-slate-300 bg-white">

          <textarea id="ruta-desc" rows="2" required placeholder="Descripción turística del destino..." class="col-span-full px-3 py-2 rounded-xl border border-slate-300 bg-white"></textarea>

          <div class="col-span-full flex items-center justify-end">
            <button type="submit" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-5 rounded-xl transition shadow-sm">
              <i class="fa-solid fa-plus mr-1"></i> Publicar Ruta
            </button>
          </div>
        </form>
      </div>

      <!-- Listado de Rutas Publicadas -->
      <div>
        <div class="flex items-center justify-between mb-3">
          <h4 class="text-sm font-bold text-slate-800">Rutas Publicadas (${cochabambaTurismoData.length})</h4>
          ${tienePermiso('eliminar_rutas') ? `
            <button onclick="manejarRestablecerRutas()" class="text-xs text-slate-500 hover:text-emerald-700 underline font-medium">
              <i class="fa-solid fa-rotate-left mr-1"></i> Restablecer rutas de fábrica
            </button>
          ` : ''}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          ${cochabambaTurismoData.map(r => `
            <div class="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between gap-2">
              <div class="flex items-center gap-3 overflow-hidden">
                <img src="${r.banner}" alt="${r.municipio}" class="w-12 h-12 rounded-lg object-cover shrink-0">
                <div class="overflow-hidden">
                  <div class="font-bold text-slate-800 truncate">${r.municipio}</div>
                  <div class="text-[11px] text-slate-500 truncate">${r.region} &bull; Bs. ${r.precioBaseBs || 150}</div>
                  <div class="text-[10px] text-emerald-700">${r.platosTipicos.length} plato(s) &bull; ${r.puntosInteres.length} punto(s)</div>
                </div>
              </div>
              <div class="flex items-center gap-1 shrink-0">
                <button onclick="abrirEditorRuta('${r.id}')" class="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-semibold text-[11px]" title="Editar precio, platos típicos y puntos de interés">
                  <i class="fa-solid fa-pen-to-square mr-1"></i>Editar
                </button>
                <button onclick="enfocarLugarEnMapa([${r.coords[0]}, ${r.coords[1]}], 13); cerrarPanelGestion();" class="p-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 text-emerald-700" title="Ver en Mapa"><i class="fa-solid fa-location-dot"></i></button>
                ${tienePermiso('eliminar_rutas') ? `<button onclick="eliminarRutaExistente('${r.id}')" class="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600" title="Eliminar ruta (Solo Admin)"><i class="fa-solid fa-trash"></i></button>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function abrirEditorRuta(id) {
  rutaEditandoId = id;
  renderizarPanelGestion();
}

function cerrarEditorRuta() {
  rutaEditandoId = null;
  renderizarPanelGestion();
}

function generarEditorRutaCompleto(ruta) {
  return `
    <div class="space-y-6 text-xs">
      <!-- Volver -->
      <div class="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
        <div>
          <span class="text-[10px] font-bold uppercase tracking-wider text-blue-700">Editor de Ruta, Platos y Puntos de Interés</span>
          <h4 class="text-base font-extrabold text-slate-900">${ruta.municipio} (${ruta.provincia})</h4>
        </div>
        <button onclick="cerrarEditorRuta()" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold">
          <i class="fa-solid fa-arrow-left mr-1"></i> Volver a Rutas
        </button>
      </div>

      <!-- 1. Datos y Precio de la Ruta -->
      <form onsubmit="manejarGuardarDatosRuta(event, '${ruta.id}')" class="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
        <h5 class="font-bold text-slate-800 text-sm"><i class="fa-solid fa-tag text-emerald-600 mr-1.5"></i>Datos y Precio del Tour</h5>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Precio Base Tour (Bs. / pers.)</label>
            <input id="edit-ruta-precio" type="number" min="30" required value="${ruta.precioBaseBs || 150}" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold text-emerald-800">
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Clima</label>
            <input id="edit-ruta-clima" type="text" required value="${ruta.clima.replace(/"/g, '&quot;')}" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white">
          </div>
          <div>
            <label class="block font-semibold text-slate-600 mb-1">Altitud</label>
            <input id="edit-ruta-altura" type="text" required value="${ruta.altura.replace(/"/g, '&quot;')}" class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white">
          </div>
          <div class="col-span-full">
            <label class="block font-semibold text-slate-600 mb-1">Descripción turística</label>
            <textarea id="edit-ruta-desc" rows="2" required class="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white">${ruta.descripcion}</textarea>
          </div>
        </div>
        <div class="flex justify-end">
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold">Guardar Datos y Precio</button>
        </div>
      </form>

      <!-- 2. Platos Típicos (Editar / Agregar / Quitar) -->
      <div class="p-4 bg-amber-50/40 border border-amber-200 rounded-2xl space-y-4">
        <h5 class="font-bold text-slate-900 text-sm"><i class="fa-solid fa-utensils text-amber-600 mr-1.5"></i>Platos Típicos de ${ruta.municipio} (${ruta.platosTipicos.length})</h5>

        <!-- Platos existentes editables -->
        <div class="space-y-3">
          ${ruta.platosTipicos.map((plato, idx) => `
            <form onsubmit="manejarEditarPlato(event, '${ruta.id}', ${idx})" class="p-3 bg-white border border-amber-200/80 rounded-xl space-y-2">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input id="edit-plato-nom-${idx}" type="text" required value="${plato.nombre.replace(/"/g, '&quot;')}" placeholder="Nombre del plato" class="px-2.5 py-1.5 rounded-lg border border-slate-300 font-semibold">
                <input id="edit-plato-lug-${idx}" type="text" required value="${(plato.lugarRecomendado || '').replace(/"/g, '&quot;')}" placeholder="Dónde probarlo" class="px-2.5 py-1.5 rounded-lg border border-slate-300">
                <input id="edit-plato-ing-${idx}" type="text" required value="${(plato.ingredientes || []).join(', ').replace(/"/g, '&quot;')}" placeholder="Ingredientes (separados por coma)" class="px-2.5 py-1.5 rounded-lg border border-slate-300">
                <input id="edit-plato-img-${idx}" type="url" value="${(plato.imagen || '').replace(/"/g, '&quot;')}" placeholder="URL de fotografía" class="px-2.5 py-1.5 rounded-lg border border-slate-300">
              </div>
              <textarea id="edit-plato-desc-${idx}" rows="2" required class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300">${plato.descripcion}</textarea>
              <div class="flex items-center justify-end gap-2">
                ${ruta.platosTipicos.length > 1 ? `
                  <button type="button" onclick="eliminarPlatoDeRuta('${ruta.id}', ${idx})" class="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 font-semibold">Quitar</button>
                ` : ''}
                <button type="submit" class="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold">Guardar Plato</button>
              </div>
            </form>
          `).join('')}
        </div>

        <!-- Agregar nuevo plato típico -->
        <form onsubmit="manejarAgregarPlato(event, '${ruta.id}')" class="p-3 bg-white border border-dashed border-amber-300 rounded-xl space-y-2">
          <div class="font-bold text-amber-900">+ Añadir Nuevo Plato Típico</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input id="new-plato-nom" type="text" required placeholder="Nombre del plato (ej. Chanka de Pollo)" class="px-2.5 py-1.5 rounded-lg border border-slate-300">
            <input id="new-plato-lug" type="text" required placeholder="Lugar recomendado (ej. Mercado Central)" class="px-2.5 py-1.5 rounded-lg border border-slate-300">
            <input id="new-plato-ing" type="text" required placeholder="Ingredientes (separados por coma)" class="px-2.5 py-1.5 rounded-lg border border-slate-300">
            <input id="new-plato-img" type="url" placeholder="URL foto (opcional)" class="px-2.5 py-1.5 rounded-lg border border-slate-300">
          </div>
          <textarea id="new-plato-desc" rows="2" required placeholder="Descripción del plato típico..." class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300"></textarea>
          <div class="flex justify-end">
            <button type="submit" class="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold">Agregar Plato</button>
          </div>
        </form>
      </div>

      <!-- 3. Puntos de Interés en el Mapa (Añadir / Quitar) -->
      <div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h5 class="font-bold text-slate-900 text-sm"><i class="fa-solid fa-camera text-emerald-600 mr-1.5"></i>Puntos de Interés en el Mapa (${ruta.puntosInteres.length})</h5>
          <button type="button" onclick="activarModoAnadirPoiEnMapa('${ruta.id}')" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
            <i class="fa-solid fa-location-crosshairs mr-1"></i> Ubicar haciendo clic en el Mapa
          </button>
        </div>

        <div class="space-y-2">
          ${ruta.puntosInteres.map((poi, idx) => {
            const iconoActual = poi.icono || 'fa-camera';
            const colorActual = poi.color || '#d97706';
            const iconoHtml = (typeof renderizarIconoPlano === 'function') ? renderizarIconoPlano(iconoActual) : '<i class="fa-solid fa-camera"></i>';
            const opcionesIcono = (typeof POI_ICON_CATALOG !== 'undefined')
              ? POI_ICON_CATALOG.map(ic => `<option value="${ic.id}" ${ic.id === iconoActual ? 'selected' : ''}>${ic.label}</option>`).join('')
              : '';
            const opcionesColor = (typeof POI_COLOR_CATALOG !== 'undefined')
              ? POI_COLOR_CATALOG.map(c => `<option value="${c.hex}" ${c.hex === colorActual ? 'selected' : ''}>${c.nombre}</option>`).join('')
              : '';
            return `
              <div class="p-2.5 bg-white border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-2">
                <div class="flex items-center gap-2.5">
                  <div class="w-8 h-8 rounded-lg text-white flex items-center justify-center shrink-0 shadow-sm" style="background-color: ${colorActual};">
                    ${iconoHtml}
                  </div>
                  <div>
                    <span class="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold uppercase">${poi.tipo}</span>
                    <span class="font-bold text-slate-800 ml-1">${poi.nombre}</span>
                    <div class="text-[10px] text-slate-500 mt-0.5">Coords: ${poi.coords[0].toFixed(4)}, ${poi.coords[1].toFixed(4)}</div>
                  </div>
                </div>
                <div class="flex items-center gap-1.5 flex-wrap">
                  <select onchange="cambiarEstiloPoiExistente('${ruta.id}', ${idx}, this.value, null)" class="text-[11px] px-2 py-1 rounded-lg border border-slate-300 bg-slate-50" title="Cambiar icono en el mapa">
                    ${opcionesIcono}
                  </select>
                  <select onchange="cambiarEstiloPoiExistente('${ruta.id}', ${idx}, null, this.value)" class="text-[11px] px-2 py-1 rounded-lg border border-slate-300 bg-slate-50" title="Cambiar color del pin">
                    ${opcionesColor}
                  </select>
                  <button type="button" onclick="enfocarLugarEnMapa([${poi.coords[0]}, ${poi.coords[1]}], 14); cerrarPanelGestion();" class="p-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 text-emerald-700" title="Ver en mapa"><i class="fa-solid fa-location-dot"></i></button>
                  <button type="button" onclick="eliminarPoiDeRuta('${ruta.id}', ${idx})" class="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600" title="Quitar punto de interés"><i class="fa-solid fa-trash"></i></button>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <form onsubmit="manejarAgregarPoiFormulario(event, '${ruta.id}')" class="p-3 bg-white border border-dashed border-slate-300 rounded-xl space-y-2.5">
          <div class="font-bold text-slate-800">+ Añadir Punto de Interés con Icono Personalizado</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input id="new-poi-nom" type="text" required placeholder="Nombre (ej. Burger Valle, Café Plaza)" class="px-2.5 py-1.5 rounded-lg border border-slate-300">
            <input id="new-poi-tipo" type="text" required placeholder="Tipo (ej. Restaurante, Pizza, Mirador)" class="px-2.5 py-1.5 rounded-lg border border-slate-300">
            <input id="new-poi-lat" type="number" step="0.0001" required value="${(ruta.coords[0] + 0.005).toFixed(4)}" placeholder="Latitud" class="px-2.5 py-1.5 rounded-lg border border-slate-300">
            <input id="new-poi-lng" type="number" step="0.0001" required value="${(ruta.coords[1] + 0.005).toFixed(4)}" placeholder="Longitud" class="px-2.5 py-1.5 rounded-lg border border-slate-300">
            <input id="new-poi-img" type="url" placeholder="URL de fotografía (opcional)" class="sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-300">
          </div>
          <input id="new-poi-icono" type="hidden" value="fa-utensils">
          <input id="new-poi-color" type="hidden" value="#d97706">
          <div id="panel-poi-icon-picker"></div>
          <textarea id="new-poi-desc" rows="2" required placeholder="Descripción breve del lugar..." class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300"></textarea>
          <div class="flex justify-end">
            <button type="submit" class="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold">Añadir al Mapa</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

function manejarGuardarDatosRuta(e, rutaId) {
  e.preventDefault();
  if (!tienePermiso('rutas')) return;
  const ruta = cochabambaTurismoData.find(r => r.id === rutaId);
  if (!ruta) return;
  ruta.precioBaseBs = parseInt(document.getElementById('edit-ruta-precio').value, 10) || 150;
  ruta.clima = document.getElementById('edit-ruta-clima').value.trim();
  ruta.altura = document.getElementById('edit-ruta-altura').value.trim();
  ruta.descripcion = document.getElementById('edit-ruta-desc').value.trim();
  guardarRutasEnStorage();
  registrarAuditoria('RUTA_EDITADA', `Se actualizaron datos/precio (Bs. ${ruta.precioBaseBs}) de ${ruta.municipio}.`);
  refrescarInterfazGlobal();
  renderizarPanelGestion();
  mostrarNotificacion(`Datos y precio de ${ruta.municipio} actualizados.`, 'success');
}

function manejarEditarPlato(e, rutaId, idx) {
  e.preventDefault();
  if (!tienePermiso('rutas')) return;
  const ruta = cochabambaTurismoData.find(r => r.id === rutaId);
  if (!ruta || !ruta.platosTipicos[idx]) return;
  const p = ruta.platosTipicos[idx];
  p.nombre = document.getElementById(`edit-plato-nom-${idx}`).value.trim();
  p.lugarRecomendado = document.getElementById(`edit-plato-lug-${idx}`).value.trim();
  p.ingredientes = document.getElementById(`edit-plato-ing-${idx}`).value.split(',').map(s => s.trim()).filter(Boolean);
  const imgUrl = document.getElementById(`edit-plato-img-${idx}`).value.trim();
  if (imgUrl) p.imagen = imgUrl;
  p.descripcion = document.getElementById(`edit-plato-desc-${idx}`).value.trim();

  guardarRutasEnStorage();
  registrarAuditoria('PLATO_EDITADO', `Se editó el plato típico "${p.nombre}" en ${ruta.municipio}.`);
  refrescarInterfazGlobal();
  renderizarPanelGestion();
  mostrarNotificacion(`Plato típico "${p.nombre}" actualizado.`, 'success');
}

function manejarAgregarPlato(e, rutaId) {
  e.preventDefault();
  if (!tienePermiso('rutas')) return;
  const ruta = cochabambaTurismoData.find(r => r.id === rutaId);
  if (!ruta) return;
  const nuevoPlato = {
    nombre: document.getElementById('new-plato-nom').value.trim(),
    lugarRecomendado: document.getElementById('new-plato-lug').value.trim(),
    ingredientes: document.getElementById('new-plato-ing').value.split(',').map(s => s.trim()).filter(Boolean),
    imagen: document.getElementById('new-plato-img').value.trim() || 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
    descripcion: document.getElementById('new-plato-desc').value.trim()
  };
  ruta.platosTipicos.push(nuevoPlato);
  guardarRutasEnStorage();
  registrarAuditoria('PLATO_AGREGADO', `Se añadió el plato "${nuevoPlato.nombre}" en ${ruta.municipio}.`);
  refrescarInterfazGlobal();
  renderizarPanelGestion();
  mostrarNotificacion(`Plato "${nuevoPlato.nombre}" agregado a ${ruta.municipio}.`, 'success');
}

function eliminarPlatoDeRuta(rutaId, idx) {
  if (!tienePermiso('rutas')) return;
  const ruta = cochabambaTurismoData.find(r => r.id === rutaId);
  if (!ruta || ruta.platosTipicos.length <= 1) return;
  const nombre = ruta.platosTipicos[idx].nombre;
  if (!confirm(`¿Quitar el plato típico "${nombre}" de ${ruta.municipio}?`)) return;
  ruta.platosTipicos.splice(idx, 1);
  guardarRutasEnStorage();
  registrarAuditoria('PLATO_ELIMINADO', `Se quitó el plato "${nombre}" de ${ruta.municipio}.`);
  refrescarInterfazGlobal();
  renderizarPanelGestion();
  mostrarNotificacion(`Plato "${nombre}" eliminado.`, 'info');
}

function manejarAgregarPoiFormulario(e, rutaId) {
  e.preventDefault();
  if (!tienePermiso('rutas')) return;
  const ruta = cochabambaTurismoData.find(r => r.id === rutaId);
  if (!ruta) return;
  const lat = parseFloat(document.getElementById('new-poi-lat').value);
  const lng = parseFloat(document.getElementById('new-poi-lng').value);
  if (isNaN(lat) || isNaN(lng) || lat < -23 || lat > -9 || lng < -70 || lng > -57) {
    mostrarNotificacion('Coordenadas fuera de Bolivia.', 'error');
    return;
  }
  const nuevoPoi = {
    nombre: document.getElementById('new-poi-nom').value.trim(),
    tipo: document.getElementById('new-poi-tipo').value.trim(),
    icono: document.getElementById('new-poi-icono')?.value || 'fa-camera',
    color: document.getElementById('new-poi-color')?.value || '#d97706',
    coords: [lat, lng],
    imagen: document.getElementById('new-poi-img').value.trim() || ruta.banner,
    descripcion: document.getElementById('new-poi-desc').value.trim()
  };
  ruta.puntosInteres.push(nuevoPoi);
  guardarRutasEnStorage();
  registrarAuditoria('POI_AGREGADO', `Nuevo punto de interés "${nuevoPoi.nombre}" en ${ruta.municipio}.`);
  refrescarInterfazGlobal();
  renderizarPanelGestion();
  mostrarNotificacion(`Punto de interés "${nuevoPoi.nombre}" añadido al mapa.`, 'success');
}

function cambiarEstiloPoiExistente(rutaId, idx, nuevoIcono, nuevoColor) {
  if (!tienePermiso('rutas')) return;
  const ruta = cochabambaTurismoData.find(r => r.id === rutaId);
  if (!ruta || !ruta.puntosInteres[idx]) return;
  if (nuevoIcono) ruta.puntosInteres[idx].icono = nuevoIcono;
  if (nuevoColor) ruta.puntosInteres[idx].color = nuevoColor;
  guardarRutasEnStorage();
  refrescarInterfazGlobal();
  renderizarPanelGestion();
  mostrarNotificacion(`Icono actualizado para "${ruta.puntosInteres[idx].nombre}".`, 'success');
}

function eliminarPoiDeRuta(rutaId, idx) {
  if (!tienePermiso('rutas')) {
    mostrarNotificacion('No tienes permiso para quitar puntos de interés.', 'error');
    return;
  }
  const ruta = cochabambaTurismoData.find(r => r.id === rutaId);
  if (!ruta || !ruta.puntosInteres[idx]) return;
  const nombre = ruta.puntosInteres[idx].nombre;
  if (!confirm(`¿Quitar el punto de interés "${nombre}" del mapa?`)) return;
  ruta.puntosInteres.splice(idx, 1);
  guardarRutasEnStorage();
  registrarAuditoria('POI_ELIMINADO', `Se quitó el punto de interés "${nombre}" de ${ruta.municipio}.`);
  refrescarInterfazGlobal();
  if (document.getElementById('modal-panel') && !document.getElementById('modal-panel').classList.contains('hidden')) {
    renderizarPanelGestion();
  }
  mostrarNotificacion(`Punto de interés "${nombre}" quitado del mapa.`, 'info');
}

function activarModoAnadirPoiEnMapa(rutaIdOpcional = '') {
  cerrarPanelGestion();
  const mapSection = document.getElementById('seccion-mapa');
  if (mapSection) mapSection.scrollIntoView({ behavior: 'smooth' });
  if (typeof toggleModoEdicionMapa === 'function') {
    toggleModoEdicionMapa(true, rutaIdOpcional);
  }
}

function manejarAgregarRuta(e) {
  e.preventDefault();
  if (!tienePermiso('rutas')) return;

  const lat = parseFloat(document.getElementById('ruta-lat').value);
  const lng = parseFloat(document.getElementById('ruta-lng').value);
  if (isNaN(lat) || isNaN(lng) || lat < -23 || lat > -9 || lng < -70 || lng > -57) {
    mostrarNotificacion('Coordenadas fuera del territorio boliviano (Lat: -23 a -9, Lon: -70 a -57).', 'error');
    return;
  }

  const region = document.getElementById('ruta-region').value;
  const provincia = document.getElementById('ruta-provincia').value.trim();
  const municipio = document.getElementById('ruta-municipio').value.trim();
  const altura = document.getElementById('ruta-altura').value.trim();
  const clima = document.getElementById('ruta-clima').value.trim();
  const plato = document.getElementById('ruta-plato').value.trim();
  const atractivo = document.getElementById('ruta-atractivo').value.trim();
  const foto = document.getElementById('ruta-foto').value.trim() || 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80';
  const dist = parseInt(document.getElementById('ruta-dist').value, 10) || 25;
  const precioBaseBs = parseInt(document.getElementById('ruta-precio').value, 10) || 150;
  const desc = document.getElementById('ruta-desc').value.trim();

  const nuevaRuta = {
    id: 'ruta-' + Date.now(),
    region,
    provincia,
    municipio,
    distanciaBaseKm: dist,
    precioBaseBs,
    coords: [lat, lng],
    banner: foto,
    descripcion: desc,
    altura,
    clima,
    platosTipicos: [
      {
        nombre: plato,
        imagen: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
        descripcion: `Especialidad culinaria tradicional del municipio de ${municipio} (${provincia}).`,
        ingredientes: ['Ingredientes locales', 'Preparación artesanal', 'Llajwa tradicional'],
        lugarRecomendado: `Mercado Central y Plaza de ${municipio}`
      }
    ],
    puntosInteres: [
      {
        nombre: atractivo,
        tipo: 'Atractivo Destacado',
        coords: [lat + 0.004, lng + 0.004],
        imagen: foto,
        descripcion: `Sitio turístico recomendado por Agencia Ayopayamanta en ${municipio}.`
      }
    ],
    fiestasTradicionales: [`Festividad patronal de ${municipio}`],
    transporte: `Salidas programadas con Agencia Ayopayamanta desde la sede central en Cochabamba.`
  };

  cochabambaTurismoData.push(nuevaRuta);
  guardarRutasEnStorage();
  registrarAuditoria('NUEVA_RUTA', `Se publicó el destino "${municipio}" (${provincia} - ${region}).`);

  refrescarInterfazGlobal();
  renderizarPanelGestion();
  mostrarNotificacion(`Ruta "${municipio}" agregada al catálogo y al mapa GPS.`, 'success');
}

function eliminarRutaExistente(id) {
  if (!tienePermiso('eliminar_rutas')) {
    mostrarNotificacion('Solo el Administrador puede eliminar rutas.', 'error');
    return;
  }
  if (cochabambaTurismoData.length <= 1) {
    mostrarNotificacion('Debe existir al menos una ruta activa en el catálogo.', 'warning');
    return;
  }
  const idx = cochabambaTurismoData.findIndex(r => r.id === id);
  if (idx === -1) return;
  const nombre = cochabambaTurismoData[idx].municipio;
  if (!confirm(`¿Eliminar la ruta "${nombre}" del catálogo?`)) return;
  cochabambaTurismoData.splice(idx, 1);
  guardarRutasEnStorage();
  registrarAuditoria('RUTA_ELIMINADA', `Se eliminó la ruta "${nombre}".`);
  refrescarInterfazGlobal();
  renderizarPanelGestion();
  mostrarNotificacion(`Ruta "${nombre}" eliminada.`, 'info');
}

function manejarRestablecerRutas() {
  if (!confirm('¿Restablecer todas las rutas originales de Cochabamba?')) return;
  restablecerRutasBase();
  registrarAuditoria('RUTAS_RESTABLECIDAS', 'Se restauró el catálogo original de rutas turísticas.');
  refrescarInterfazGlobal();
  renderizarPanelGestion();
  mostrarNotificacion('Catálogo original de rutas restaurado.', 'success');
}

function refrescarInterfazGlobal() {
  if (typeof poblarSelectoresZonas === 'function') poblarSelectoresZonas();
  if (typeof renderizarDestinos === 'function') renderizarDestinos();
  if (typeof renderizarGastronomia === 'function') renderizarGastronomia();
  if (typeof renderMapMarkers === 'function') renderMapMarkers(cochabambaTurismoData);
}

// ==========================================
// VISTA 4: GUÍA TURÍSTICO - MI ZONA Y SALIDAS
// ==========================================
function generarVistaGuia(user, reservas) {
  const zona = user.zonaAsignada || 'Ayopaya y Zona Andina';
  const rutasZona = cochabambaTurismoData.filter(r => zona === 'Todas las Zonas' || r.region === zona);
  const reservasZona = reservas.filter(r => zona === 'Todas las Zonas' || r.region === zona);

  return `
    <div class="space-y-5 text-xs">
      <div class="p-4 bg-amber-50 border border-amber-200 rounded-2xl">
        <h4 class="font-bold text-amber-900 text-sm mb-1"><i class="fa-solid fa-compass mr-1.5"></i> Zona Asignada: ${zona}</h4>
        <p class="text-amber-800">Como parte del equipo operativo de Ayopayamanta, aquí visualizas los destinos bajo tu cobertura y las reservas próximas para coordinar el guiado y transporte.</p>
      </div>

      <div>
        <h5 class="font-bold text-slate-800 text-sm mb-2">Destinos en tu Zona (${rutasZona.length})</h5>
        <div class="grid sm:grid-cols-2 gap-3">
          ${rutasZona.map(r => `
            <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2">
              <div>
                <div class="font-bold text-slate-800">${r.municipio}</div>
                <div class="text-[11px] text-slate-500">Prov. ${r.provincia} &bull; ${r.altura}</div>
              </div>
              <button onclick="enfocarLugarEnMapa([${r.coords[0]}, ${r.coords[1]}], 13); cerrarPanelGestion();" class="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-emerald-700 font-semibold hover:bg-emerald-50">Mapa</button>
            </div>
          `).join('')}
        </div>
      </div>

      <div>
        <h5 class="font-bold text-slate-800 text-sm mb-2">Salidas / Reservas en tu Zona (${reservasZona.length})</h5>
        ${reservasZona.length === 0 ? '<p class="text-slate-500">No hay reservas registradas en esta zona todavía.</p>' : reservasZona.map(r => `
          <div class="p-3 bg-white border border-slate-200 rounded-xl mb-2 flex items-center justify-between gap-2">
            <div>
              <div class="font-bold text-slate-800">${r.destinoNombre} — ${r.fechaViaje}</div>
              <div class="text-[11px] text-slate-600">Turista: ${r.clienteNombre} (${r.personas} personas) &bull; Tel: ${r.clienteTelefono}</div>
            </div>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${r.estado === 'Confirmada' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}">${r.estado}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

// ==========================================
// VISTA 5: AVISOS DE RUTA EN VIVO (STAFF)
// ==========================================
function generarVistaAvisos(avisos, user) {
  return `
    <div class="space-y-5 text-xs">
      <div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
        <h4 class="font-bold text-slate-800 text-sm mb-3"><i class="fa-solid fa-bullhorn text-amber-600 mr-1.5"></i> Publicar Aviso de Ruta en Vivo</h4>
        <form onsubmit="manejarPublicarAviso(event)" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select id="aviso-region" class="px-3 py-2 rounded-xl border border-slate-300 bg-white">
            <option value="Ayopaya y Zona Andina">Ayopaya y Zona Andina</option>
            <option value="Metropolitana">Metropolitana</option>
            <option value="Valle Alto">Valle Alto</option>
            <option value="Cono Sur">Cono Sur</option>
            <option value="El Trópico">El Trópico</option>
          </select>
          <select id="aviso-tipo" class="px-3 py-2 rounded-xl border border-slate-300 bg-white">
            <option value="recomendacion">Recomendación / Carretera</option>
            <option value="clima">Estado del Clima</option>
            <option value="feria">Feria o Festividad Local</option>
          </select>
          <textarea id="aviso-mensaje" rows="2" required placeholder="Ej. Ruta a Independencia despejada, feria de la chirimoya este domingo..." class="col-span-full px-3 py-2 rounded-xl border border-slate-300 bg-white"></textarea>
          <div class="col-span-full flex justify-end">
            <button type="submit" class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-xl transition">Publicar Aviso</button>
          </div>
        </form>
      </div>

      <div class="space-y-2">
        <h4 class="font-bold text-slate-800 text-sm">Avisos Publicados (${avisos.length})</h4>
        ${avisos.map(a => `
          <div class="p-3 bg-white border border-slate-200 rounded-xl flex items-start justify-between gap-3">
            <div>
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">${a.region}</span>
                <span class="text-[11px] text-slate-400">${a.fecha}</span>
              </div>
              <p class="text-slate-700 mt-1">${a.mensaje}</p>
              <div class="text-[10px] text-slate-500 mt-1">Publicado por: ${a.autor} (${a.rolAutor})</div>
            </div>
            ${['admin', 'operador'].includes(user.rol) || a.autor === user.nombre ? `
              <button onclick="eliminarAviso('${a.id}')" class="text-rose-500 hover:text-rose-700 p-1"><i class="fa-solid fa-trash"></i></button>
            ` : ''}
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function manejarPublicarAviso(e) {
  e.preventDefault();
  const user = obtenerUsuarioActual();
  if (!user || !tienePermiso('avisos')) return;
  const region = document.getElementById('aviso-region').value;
  const tipo = document.getElementById('aviso-tipo').value;
  const mensaje = document.getElementById('aviso-mensaje').value.trim();
  if (mensaje.length < 10) {
    mostrarNotificacion('Escribe un aviso más descriptivo (mín. 10 caracteres).', 'warning');
    return;
  }

  const avisos = obtenerAvisos();
  const ahora = new Date();
  const fecha = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(ahora.getDate()).padStart(2, '0')} ${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
  avisos.unshift({
    id: 'AV-' + Date.now(),
    autor: user.nombre,
    rolAutor: user.cargo || ROLES_CONFIG[user.rol].label,
    region,
    tipo,
    mensaje,
    fecha
  });
  guardarAvisos(avisos);
  registrarAuditoria('AVISO_PUBLICADO', `Nuevo aviso en ${region}: "${mensaje.slice(0, 50)}..."`);
  if (typeof renderizarAvisosPublicos === 'function') renderizarAvisosPublicos();
  renderizarPanelGestion();
  mostrarNotificacion('Aviso publicado en la página principal.', 'success');
}

function eliminarAviso(id) {
  let avisos = obtenerAvisos();
  avisos = avisos.filter(a => a.id !== id);
  guardarAvisos(avisos);
  if (typeof renderizarAvisosPublicos === 'function') renderizarAvisosPublicos();
  renderizarPanelGestion();
  mostrarNotificacion('Aviso eliminado.', 'info');
}

// ==========================================
// VISTA 6: MIS RESERVAS (TURISTA / TODOS)
// ==========================================
function generarVistaMisReservas(user, reservas) {
  const mias = reservas.filter(r => r.usuarioId === user.id || r.clienteEmail === user.email);
  const cabeceraBtn = `
    <div class="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
      <div>
        <h4 class="font-bold text-slate-800 text-sm">Mis Solicitudes de Viaje con Ayopayamanta (${mias.length})</h4>
        <p class="text-[11px] text-slate-500">Para reservar, entra a la ficha completa de cualquier ruta o elige una fecha en el calendario.</p>
      </div>
      <button onclick="irACalendarioYRutas()" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition flex items-center gap-1.5">
        <i class="fa-regular fa-calendar-days"></i> Ver Calendario y Rutas
      </button>
    </div>
  `;

  if (mias.length === 0) {
    return `
      ${cabeceraBtn}
      <div class="text-center py-8 bg-slate-50 rounded-2xl border border-slate-200">
        <i class="fa-solid fa-ticket text-3xl text-amber-400 mb-3"></i>
        <p class="text-sm font-bold text-slate-700">Aún no tienes reservas de tours</p>
        <p class="text-xs text-slate-500 mt-1 max-w-md mx-auto">Revisa el calendario de salidas disponibles o abre la ficha de tu destino favorito para ver precios y reservar.</p>
        <button onclick="irACalendarioYRutas()" class="mt-4 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow transition">
          <i class="fa-regular fa-calendar-days mr-1"></i> Ir al Calendario de Salidas
        </button>
      </div>
    `;
  }
  return `
    <div class="space-y-3 text-xs">
      ${cabeceraBtn}
      ${mias.map(r => {
        const badgeEstado = r.estado === 'Confirmada'
          ? 'bg-emerald-100 text-emerald-800'
          : (r.estado === 'Cancelada' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800');
        return `
          <div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div class="flex items-center gap-2">
                <span class="font-extrabold text-slate-900">${r.id}</span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${badgeEstado}">${r.estado}</span>
              </div>
              <div class="text-sm font-bold text-emerald-800 mt-1">${r.destinoNombre}</div>
              <div class="text-slate-600 mt-0.5">Fecha: <strong>${r.fechaViaje}</strong> &bull; ${r.personas} persona(s) &bull; Total: <strong>Bs. ${r.montoBs}</strong></div>
              <div class="text-[11px] text-slate-500">${r.paquete}</div>
            </div>
            ${r.estado === 'Pendiente' ? `
              <button onclick="actualizarEstadoReserva('${r.id}', 'Cancelada')" class="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 font-semibold self-start sm:self-center">
                Cancelar solicitud
              </button>
            ` : ''}
          </div>
        `;
      }).join('')}
    </div>
  `;
}

// ==========================================
// VISTA 7: AUDITORÍA (SOLO ADMIN)
// ==========================================
function generarVistaAuditoria() {
  const logs = obtenerAuditoria();
  return `
    <div class="space-y-3 text-xs">
      <div class="flex items-center justify-between">
        <h4 class="font-bold text-slate-800 text-sm"><i class="fa-solid fa-shield-halved text-emerald-600 mr-1.5"></i> Bitácora de Seguridad y Eventos (${logs.length})</h4>
      </div>
      <div class="overflow-x-auto border border-slate-200 rounded-2xl">
        <table class="w-full text-left text-[11px]">
          <thead class="bg-slate-100 text-slate-700 uppercase text-[10px]">
            <tr>
              <th class="px-3 py-2">Fecha y Hora</th>
              <th class="px-3 py-2">Actor</th>
              <th class="px-3 py-2">Evento</th>
              <th class="px-3 py-2">Detalle</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            ${logs.map(l => {
              const colorEv = l.evento.includes('FALLIDO') || l.evento.includes('BLOQUEADO') || l.evento.includes('ELIMINAD')
                ? 'bg-rose-100 text-rose-700'
                : (l.evento.includes('EXITOSO') || l.evento.includes('CONFIRMADA') ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800');
              return `
                <tr>
                  <td class="px-3 py-2 text-slate-500 whitespace-nowrap">${l.fecha}</td>
                  <td class="px-3 py-2 font-semibold text-slate-800">${l.usuario}</td>
                  <td class="px-3 py-2"><span class="px-2 py-0.5 rounded font-bold text-[10px] ${colorEv}">${l.evento}</span></td>
                  <td class="px-3 py-2 text-slate-600">${l.detalle}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// ==========================================
// VISTA 8: SEGURIDAD Y CAMBIO DE CONTRASEÑA
// ==========================================
function generarVistaSeguridad(user) {
  return `
    <div class="max-w-lg mx-auto space-y-4 text-xs">
      <div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
        <h4 class="font-bold text-slate-800 text-sm mb-2">Información de tu Cuenta</h4>
        <div class="space-y-1 text-slate-600">
          <div><strong>Nombre:</strong> ${user.nombre}</div>
          <div><strong>Correo:</strong> ${user.email}</div>
          <div><strong>Teléfono:</strong> ${user.telefono}</div>
          <div><strong>Rol asignado:</strong> ${ROLES_CONFIG[user.rol].label}</div>
          <div><strong>Cifrado de clave:</strong> SHA-256 con Salt institucional</div>
        </div>
      </div>

      <div class="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
        <h4 class="font-bold text-slate-800 text-sm mb-3"><i class="fa-solid fa-key text-emerald-600 mr-1.5"></i> Actualizar mi Contraseña</h4>
        <form onsubmit="manejarCambioContrasena(event)" class="space-y-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Contraseña actual</label>
            <input id="sec-pwd-actual" type="password" required class="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-none">
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Nueva contraseña segura</label>
            <div class="relative">
              <input id="sec-pwd-nueva" type="password" required class="w-full px-3 py-2 pr-9 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-none">
              <button type="button" onclick="toggleVisibilidadPassword('sec-pwd-nueva', this)" class="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"><i class="fa-regular fa-eye"></i></button>
            </div>
            <div id="sec-pwd-meter"></div>
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Confirmar nueva contraseña</label>
            <input id="sec-pwd-confirm" type="password" required class="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 focus:outline-none">
          </div>
          <div id="sec-pwd-error" class="hidden p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl font-medium"></div>
          <button type="submit" class="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl transition shadow-sm">
            Guardar Nueva Contraseña
          </button>
        </form>
      </div>
    </div>
  `;
}

function manejarCambioContrasena(e) {
  e.preventDefault();
  const errEl = document.getElementById('sec-pwd-error');
  const res = cambiarContrasenaActual(
    document.getElementById('sec-pwd-actual').value,
    document.getElementById('sec-pwd-nueva').value,
    document.getElementById('sec-pwd-confirm').value
  );
  if (!res.ok) {
    if (errEl) {
      errEl.textContent = res.mensaje;
      errEl.classList.remove('hidden');
    }
    return;
  }
  mostrarNotificacion(res.mensaje, 'success');
  renderizarPanelGestion();
}

function irACalendarioYRutas() {
  cerrarPanelGestion();
  const cal = document.getElementById('seccion-calendario') || document.getElementById('seccion-destinos');
  if (cal) cal.scrollIntoView({ behavior: 'smooth' });
}

// ==========================================
// MODAL DE RESERVA DE TOUR (DESDE FICHA COMPLETA + FECHA DE CALENDARIO)
// ==========================================
function abrirModalReserva(destinoId, fechaPreseleccionada = '') {
  const user = obtenerUsuarioActual();
  if (!user) {
    if (typeof cerrarModal === 'function') cerrarModal();
    abrirModalAuth('login');
    mostrarNotificacion('Inicia sesión como Turista o regístrate para reservar esta ruta.', 'info');
    return;
  }

  if (user.rol !== 'turista' && user.rol !== 'admin') {
    mostrarNotificacion(`Tu cuenta tiene rol "${ROLES_CONFIG[user.rol].label}". Solo los turistas (o el Admin en pruebas) pueden realizar reservas.`, 'warning');
    return;
  }

  const destino = destinoId
    ? cochabambaTurismoData.find(d => d.id === destinoId)
    : cochabambaTurismoData[0];
  if (!destino) return;
  destinoReservaActual = destino;

  if (typeof cerrarModal === 'function') cerrarModal();

  const modal = document.getElementById('modal-reserva');
  const selectDestino = document.getElementById('reserva-destino-select');
  const fechaEl = document.getElementById('reserva-fecha');

  if (selectDestino) {
    selectDestino.innerHTML = cochabambaTurismoData.map(d => `
      <option value="${d.id}" ${d.id === destino.id ? 'selected' : ''}>
        ${d.municipio} (${d.provincia}) — Desde Bs. ${d.precioBaseBs || 150}
      </option>
    `).join('');
  }

  sincronizarDestinoReserva(destino.id);

  // Establecer fecha mínima = hoy y preseleccionar fecha del calendario si viene
  const hoyStr = new Date().toISOString().split('T')[0];
  if (fechaEl) {
    fechaEl.min = hoyStr;
    if (fechaPreseleccionada && fechaPreseleccionada >= hoyStr) {
      fechaEl.value = fechaPreseleccionada;
    } else if (!fechaEl.value || fechaEl.value < hoyStr) {
      fechaEl.value = hoyStr;
    }
  }

  if (modal) {
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  }
}

function sincronizarDestinoReserva(destinoId) {
  const destino = cochabambaTurismoData.find(d => d.id === destinoId);
  if (!destino) return;
  destinoReservaActual = destino;

  const titleEl = document.getElementById('reserva-destino-titulo');
  const subEl = document.getElementById('reserva-destino-sub');
  const selPaquete = document.getElementById('reserva-paquete');

  if (titleEl) titleEl.textContent = destino.municipio;
  if (subEl) subEl.textContent = `${destino.region} • Prov. ${destino.provincia}`;

  const precios = obtenerPreciosPaquetes(destino);
  const valorAnterior = selPaquete ? selPaquete.value : 'Tour Cultural y Gastronómico';

  if (selPaquete) {
    selPaquete.innerHTML = Object.entries(precios).map(([nombre, bs]) => `
      <option value="${nombre}" ${nombre === valorAnterior ? 'selected' : ''}>
        ${nombre} (Bs. ${bs} / pers.)
      </option>
    `).join('');
  }

  actualizarTotalReserva();
}

function cerrarModalReserva() {
  const modal = document.getElementById('modal-reserva');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.body.style.overflow = 'auto';
}

function actualizarTotalReserva() {
  const personas = parseInt(document.getElementById('reserva-personas')?.value || '1', 10);
  const paquete = document.getElementById('reserva-paquete')?.value || 'Tour Cultural y Gastronómico';
  const precios = obtenerPreciosPaquetes(destinoReservaActual);
  const precioUnit = precios[paquete] || (destinoReservaActual?.precioBaseBs || 150);
  const total = Math.max(1, personas) * precioUnit;
  const totalEl = document.getElementById('reserva-total-bs');
  if (totalEl) totalEl.textContent = `Bs. ${total}`;
}

document.addEventListener('DOMContentLoaded', () => {
  const formReserva = document.getElementById('form-reserva');
  if (formReserva) {
    formReserva.addEventListener('submit', (e) => {
      e.preventDefault();
      const user = obtenerUsuarioActual();
      if (!user || !destinoReservaActual) return;

      const fecha = document.getElementById('reserva-fecha').value;
      const hoyStr = new Date().toISOString().split('T')[0];
      if (!fecha || fecha < hoyStr) {
        mostrarNotificacion('Selecciona una fecha igual o posterior a hoy.', 'error');
        return;
      }

      const personas = parseInt(document.getElementById('reserva-personas').value, 10);
      if (isNaN(personas) || personas < 1 || personas > 25) {
        mostrarNotificacion('La cantidad de personas debe estar entre 1 y 25.', 'error');
        return;
      }

      const paquete = document.getElementById('reserva-paquete').value;
      const notas = document.getElementById('reserva-notas').value.trim();
      const preciosPaq = obtenerPreciosPaquetes(destinoReservaActual);
      const montoBs = personas * (preciosPaq[paquete] || (destinoReservaActual.precioBaseBs || 150));

      const reservas = obtenerReservas();
      const ahora = new Date();
      const nueva = {
        id: 'RES-' + String(1001 + reservas.length),
        usuarioId: user.id,
        clienteNombre: user.nombre,
        clienteEmail: user.email,
        clienteTelefono: user.telefono,
        destinoId: destinoReservaActual.id,
        destinoNombre: destinoReservaActual.municipio,
        region: destinoReservaActual.region,
        fechaViaje: fecha,
        personas,
        paquete,
        montoBs,
        notas,
        estado: 'Pendiente',
        creadoEn: `${ahora.toISOString().split('T')[0]} ${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`
      };

      reservas.unshift(nueva);
      guardarReservas(reservas);
      if (typeof registrarCuposEnCalendario === 'function') {
        registrarCuposEnCalendario(destinoReservaActual.id, fecha, personas);
      }
      registrarAuditoria('RESERVA_SOLICITADA', `Reserva ${nueva.id} para ${nueva.destinoNombre} (${personas} pers., Bs. ${montoBs}).`);

      formReserva.reset();
      cerrarModalReserva();
      mostrarNotificacion(`¡Reserva ${nueva.id} enviada! Puedes seguir su estado en "Mi Cuenta".`, 'success');
    });
  }

  const modalPanel = document.getElementById('modal-panel');
  if (modalPanel) {
    modalPanel.addEventListener('click', (e) => {
      if (e.target === modalPanel) cerrarPanelGestion();
    });
  }

  const modalReserva = document.getElementById('modal-reserva');
  if (modalReserva) {
    modalReserva.addEventListener('click', (e) => {
      if (e.target === modalReserva) cerrarModalReserva();
    });
  }
});
