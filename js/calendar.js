/**
 * Módulo de Calendario Interactivo de Rutas Disponibles
 * Agencia de Turismo Ayopayamanta — Gestionado por Admin y Operador
 *
 * Permite a todos los visitantes y turistas ver qué rutas tienen salidas
 * programadas en cada día del mes y entrar a su Ficha Completa para reservar.
 * Solo Admin y Operador pueden añadir, pausar o eliminar salidas del calendario.
 */

const CALENDARIO_STORAGE_KEY = 'ayopayamanta_calendario_v1';

const NOMBRES_MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

let calAnioActual = 2026;
let calMesActual = 11; // 0 = Enero, 11 = Diciembre 2026
let calFechaSeleccionada = null; // 'YYYY-MM-DD' o null (todas del mes)

function inicializarCalendario() {
  if (!localStorage.getItem(CALENDARIO_STORAGE_KEY)) {
    const salidasIniciales = [
      {
        id: 'SAL-101',
        destinoId: 'ayopaya-independencia',
        fecha: '2026-12-05',
        horaSalida: '06:00',
        cuposTotales: 15,
        cuposOcupados: 4,
        guia: 'Mateo Quispe Mamani',
        nota: 'Salida garantizada desde Cochabamba. Visita al Cañón Santa Rosa y huertos de chirimoya.',
        estado: 'Disponible'
      },
      {
        id: 'SAL-102',
        destinoId: 'esteban-arce-tarata',
        fecha: '2026-12-06',
        horaSalida: '08:30',
        cuposTotales: 18,
        cuposOcupados: 6,
        guia: 'Lucía Fernández Vargas',
        nota: 'Tour colonial + degustación de chorizo tarateño y rosquetes.',
        estado: 'Disponible'
      },
      {
        id: 'SAL-103',
        destinoId: 'ayopaya-independencia',
        fecha: '2026-12-12',
        horaSalida: '06:00',
        cuposTotales: 15,
        cuposOcupados: 7,
        guia: 'Mateo Quispe Mamani',
        nota: 'Ruta de Origen Ayopayamanta — incluye guía bilingüe quechua/español.',
        estado: 'Disponible'
      },
      {
        id: 'SAL-104',
        destinoId: 'chapare-villa-tunari',
        fecha: '2026-12-13',
        horaSalida: '06:30',
        cuposTotales: 14,
        cuposOcupados: 5,
        guia: 'Diego Torrico Salazar',
        nota: 'Ecoturismo en Parque Machía, rafting en Río Espíritu Santo y almuerzo de tambaquí.',
        estado: 'Disponible'
      },
      {
        id: 'SAL-105',
        destinoId: 'carrasco-pocona-incallajta',
        fecha: '2026-12-19',
        horaSalida: '06:30',
        cuposTotales: 16,
        cuposOcupados: 3,
        guia: 'Lucía Fernández Vargas',
        nota: 'Expedición arqueológica a la ciudadela incaica de Incallajta y cascada.',
        estado: 'Disponible'
      },
      {
        id: 'SAL-106',
        destinoId: 'german-jordan-cliza',
        fecha: '2026-12-20',
        horaSalida: '09:00',
        cuposTotales: 20,
        cuposOcupados: 8,
        guia: 'Lucía Fernández Vargas',
        nota: 'Domingo gastronómico en Cliza: Pichón a la brasa y chicha kulli.',
        estado: 'Disponible'
      },
      {
        id: 'SAL-107',
        destinoId: 'ayopaya-morochata',
        fecha: '2026-12-26',
        horaSalida: '07:00',
        cuposTotales: 12,
        cuposOcupados: 2,
        guia: 'Mateo Quispe Mamani',
        nota: 'Aguas termales de Morochata y degustación de papas nativas con quesillo.',
        estado: 'Disponible'
      },
      {
        id: 'SAL-108',
        destinoId: 'carrasco-totora',
        fecha: '2026-12-27',
        horaSalida: '06:30',
        cuposTotales: 15,
        cuposOcupados: 4,
        guia: 'Ramiro Choque Condori',
        nota: 'Recorrido arquitectónico colonial en Totora y almuerzo de k\'jaras.',
        estado: 'Disponible'
      }
    ];
    localStorage.setItem(CALENDARIO_STORAGE_KEY, JSON.stringify(salidasIniciales));
  }
}

function obtenerSalidasCalendario() {
  inicializarCalendario();
  try {
    return JSON.parse(localStorage.getItem(CALENDARIO_STORAGE_KEY) || '[]');
  } catch (e) {
    return [];
  }
}

function guardarSalidasCalendario(lista) {
  localStorage.setItem(CALENDARIO_STORAGE_KEY, JSON.stringify(lista));
}

function obtenerSalidasDeDestino(destinoId) {
  return obtenerSalidasCalendario()
    .filter(s => s.destinoId === destinoId && s.estado === 'Disponible')
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
}

function cambiarMesCalendario(delta) {
  calMesActual += delta;
  if (calMesActual < 0) {
    calMesActual = 11;
    calAnioActual--;
  } else if (calMesActual > 11) {
    calMesActual = 0;
    calAnioActual++;
  }
  calFechaSeleccionada = null;
  renderizarCalendarioPublico();
}

function seleccionarFechaCalendario(fechaIso) {
  if (calFechaSeleccionada === fechaIso) {
    calFechaSeleccionada = null; // Deseleccionar para ver todo el mes
  } else {
    calFechaSeleccionada = fechaIso;
  }
  renderizarCalendarioPublico();
}

function formatearFechaBonita(isoStr) {
  if (!isoStr) return '';
  const [y, m, d] = isoStr.split('-').map(Number);
  return `${d} de ${NOMBRES_MESES[m - 1]} de ${y}`;
}

/**
 * Renderiza la sección pública del Calendario Interactivo de Rutas
 */
function renderizarCalendarioPublico() {
  const contenedor = document.getElementById('contenedor-calendario-publico');
  if (!contenedor) return;

  const salidas = obtenerSalidasCalendario();
  const puedeGestionar = (typeof tienePermiso === 'function' && tienePermiso('rutas'));

  const prefijoMes = `${calAnioActual}-${String(calMesActual + 1).padStart(2, '0')}`;
  const salidasDelMes = salidas
    .filter(s => s.fecha.startsWith(prefijoMes))
    .sort((a, b) => a.fecha.localeCompare(b.fecha));

  // Agrupar salidas por día
  const salidasPorDia = {};
  salidasDelMes.forEach(s => {
    if (!salidasPorDia[s.fecha]) salidasPorDia[s.fecha] = [];
    salidasPorDia[s.fecha].push(s);
  });

  // Cálculo de días del mes (Lunes = 0 ... Domingo = 6)
  const primerDia = new Date(calAnioActual, calMesActual, 1);
  const diasEnMes = new Date(calAnioActual, calMesActual + 1, 0).getDate();
  const offsetInicio = (primerDia.getDay() + 6) % 7;

  const hoy = new Date();
  const hoyIso = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;

  let celdasHtml = '';
  for (let i = 0; i < offsetInicio; i++) {
    celdasHtml += `<div class="h-20 sm:h-24 bg-slate-50/60 border border-slate-100 rounded-xl"></div>`;
  }

  for (let dia = 1; dia <= diasEnMes; dia++) {
    const fechaIso = `${prefijoMes}-${String(dia).padStart(2, '0')}`;
    const listaDia = salidasPorDia[fechaIso] || [];
    const tieneSalidas = listaDia.length > 0;
    const esSeleccionado = calFechaSeleccionada === fechaIso;
    const esHoy = fechaIso === hoyIso;

    const pillsHtml = listaDia.slice(0, 2).map(s => {
      const dest = cochabambaTurismoData.find(d => d.id === s.destinoId);
      const nombreCorto = dest ? dest.municipio.split('(')[0].trim() : 'Ruta';
      const colorPill = s.estado === 'Disponible'
        ? 'bg-emerald-600 text-white'
        : 'bg-slate-400 text-white line-through';
      return `<div class="text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded truncate ${colorPill}">${nombreCorto}</div>`;
    }).join('');

    const extraCount = listaDia.length > 2 ? `<div class="text-[9px] text-emerald-700 font-bold">+${listaDia.length - 2} más</div>` : '';

    celdasHtml += `
      <button type="button" onclick="seleccionarFechaCalendario('${fechaIso}')" class="h-20 sm:h-24 p-1.5 sm:p-2 rounded-xl border text-left flex flex-col justify-between transition ${
        esSeleccionado
          ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-300 shadow-sm'
          : (tieneSalidas ? 'bg-white border-emerald-200 hover:border-emerald-400 hover:bg-emerald-50/40 shadow-sm' : 'bg-white border-slate-100 hover:bg-slate-50 text-slate-400')
      }">
        <div class="flex items-center justify-between w-full">
          <span class="text-xs font-bold ${esHoy ? 'bg-slate-900 text-white w-5 h-5 rounded-full inline-flex items-center justify-center' : (tieneSalidas ? 'text-slate-800' : 'text-slate-400')}">${dia}</span>
          ${tieneSalidas ? `<span class="w-2 h-2 rounded-full bg-emerald-500"></span>` : ''}
        </div>
        <div class="w-full space-y-0.5 overflow-hidden">
          ${pillsHtml}
          ${extraCount}
        </div>
      </button>
    `;
  }

  // Lista derecha: salidas del día seleccionado o de todo el mes
  const salidasMostradas = calFechaSeleccionada
    ? (salidasPorDia[calFechaSeleccionada] || [])
    : salidasDelMes;

  const tituloLista = calFechaSeleccionada
    ? `Rutas disponibles el ${formatearFechaBonita(calFechaSeleccionada)}`
    : `Todas las salidas de ${NOMBRES_MESES[calMesActual]} ${calAnioActual}`;

  const tarjetasSalidasHtml = salidasMostradas.length === 0
    ? `
      <div class="p-6 text-center bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-500">
        <i class="fa-regular fa-calendar-xmark text-2xl text-slate-300 mb-2"></i>
        <p class="font-semibold text-slate-700">No hay salidas programadas para esta fecha.</p>
        <p class="mt-1">Selecciona un día marcado en verde en el calendario o explora el catálogo general de rutas.</p>
      </div>
    `
    : salidasMostradas.map(s => {
        const dest = cochabambaTurismoData.find(d => d.id === s.destinoId);
        if (!dest) return '';
        const libres = Math.max(0, s.cuposTotales - (s.cuposOcupados || 0));
        const disponible = s.estado === 'Disponible' && libres > 0;
        return `
          <div class="p-3.5 bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow transition flex flex-col gap-2.5 text-xs">
            <div class="flex items-start gap-3">
              <img src="${dest.banner}" alt="${dest.municipio}" class="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-100">
              <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between gap-1 flex-wrap">
                  <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    <i class="fa-regular fa-calendar mr-1"></i>${s.fecha} &bull; ${s.horaSalida}
                  </span>
                  <span class="text-[11px] font-extrabold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                    Desde Bs. ${dest.precioBaseBs || 150}
                  </span>
                </div>
                <h4 class="font-extrabold text-slate-900 text-sm mt-1 truncate">${dest.municipio}</h4>
                <div class="text-[11px] text-slate-500">Guía: <strong>${s.guia}</strong> &bull; Cupos libres: <strong class="${disponible ? 'text-emerald-700' : 'text-rose-600'}">${libres}/${s.cuposTotales}</strong></div>
              </div>
            </div>
            ${s.nota ? `<p class="text-[11px] text-slate-600 bg-slate-50 px-2.5 py-1.5 rounded-lg">${s.nota}</p>` : ''}
            <div class="flex items-center justify-between gap-2 pt-1">
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${disponible ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'}">
                ${disponible ? 'Salida Disponible' : 'Agotado / Cerrado'}
              </span>
              <button onclick="verDetalleZona('${dest.id}', '${s.fecha}')" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition">
                <i class="fa-solid fa-circle-info mr-1"></i> Ver Ficha y Reservar
              </button>
            </div>
          </div>
        `;
      }).join('');

  contenedor.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Grilla del Calendario Mensual -->
      <div class="lg:col-span-7 bg-white rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div class="flex items-center gap-2">
            <button onclick="cambiarMesCalendario(-1)" class="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition" title="Mes anterior">
              <i class="fa-solid fa-chevron-left"></i>
            </button>
            <h3 class="text-base sm:text-lg font-extrabold text-slate-900 min-w-[165px] text-center">
              ${NOMBRES_MESES[calMesActual]} ${calAnioActual}
            </h3>
            <button onclick="cambiarMesCalendario(1)" class="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition" title="Mes siguiente">
              <i class="fa-solid fa-chevron-right"></i>
            </button>
          </div>

          <div class="flex items-center gap-2">
            ${calFechaSeleccionada ? `
              <button onclick="seleccionarFechaCalendario(null)" class="text-xs text-emerald-700 hover:underline font-semibold">
                Ver todo el mes
              </button>
            ` : ''}
            ${puedeGestionar ? `
              <button onclick="abrirPanelGestion('calendario')" class="px-3 py-2 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition">
                <i class="fa-solid fa-calendar-plus mr-1"></i> Gestionar Calendario
              </button>
            ` : ''}
          </div>
        </div>

        <!-- Encabezado días de la semana -->
        <div class="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold text-slate-500 uppercase mb-2">
          <div>Lun</div><div>Mar</div><div>Mié</div><div>Jue</div><div>Vie</div><div class="text-emerald-700">Sáb</div><div class="text-emerald-700">Dom</div>
        </div>

        <!-- Días del mes -->
        <div class="grid grid-cols-7 gap-1.5">
          ${celdasHtml}
        </div>
      </div>

      <!-- Panel Lateral: Rutas Disponibles -->
      <div class="lg:col-span-5 space-y-3">
        <div class="flex items-center justify-between">
          <h3 class="text-sm sm:text-base font-extrabold text-slate-900">${tituloLista}</h3>
          <span class="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">${salidasMostradas.length}</span>
        </div>
        <div class="space-y-3 max-h-[540px] overflow-y-auto pr-1">
          ${tarjetasSalidasHtml}
        </div>
      </div>
    </div>
  `;
}

// ==========================================
// GESTIÓN DE CALENDARIO EN PANEL (ADMIN / OPERADOR)
// ==========================================
function generarVistaGestionCalendario() {
  const salidas = obtenerSalidasCalendario().sort((a, b) => a.fecha.localeCompare(b.fecha));
  const guias = (typeof obtenerUsuarios === 'function')
    ? obtenerUsuarios().filter(u => ['guia', 'operador', 'admin'].includes(u.rol) && u.activo)
    : [];

  return `
    <div class="space-y-6 text-xs">
      <!-- Programar Nueva Salida -->
      <div class="p-4 bg-slate-50 border border-slate-200 rounded-2xl">
        <h4 class="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
          <i class="fa-solid fa-calendar-plus text-emerald-600"></i> Programar Nueva Salida de Ruta en el Calendario
        </h4>
        <form onsubmit="manejarAgregarSalidaCalendario(event)" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <select id="cal-new-destino" required class="px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold">
            ${cochabambaTurismoData.map(d => `<option value="${d.id}">${d.municipio} (${d.provincia}) — Bs. ${d.precioBaseBs || 150}</option>`).join('')}
          </select>
          <input id="cal-new-fecha" type="date" required value="2026-12-15" class="px-3 py-2 rounded-xl border border-slate-300 bg-white">
          <input id="cal-new-hora" type="time" required value="07:00" class="px-3 py-2 rounded-xl border border-slate-300 bg-white">

          <input id="cal-new-cupos" type="number" min="2" max="50" value="15" required placeholder="Cupos totales" class="px-3 py-2 rounded-xl border border-slate-300 bg-white">
          <select id="cal-new-guia" class="px-3 py-2 rounded-xl border border-slate-300 bg-white">
            ${guias.map(g => `<option value="${g.nombre}">${g.nombre} (${g.cargo || g.rol})</option>`).join('')}
          </select>
          <input id="cal-new-nota" type="text" placeholder="Nota (ej. Salida garantizada / Feria)" class="px-3 py-2 rounded-xl border border-slate-300 bg-white">

          <div class="col-span-full flex justify-end">
            <button type="submit" class="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-sm transition">
              <i class="fa-solid fa-plus mr-1"></i> Publicar en Calendario
            </button>
          </div>
        </form>
      </div>

      <!-- Listado de Salidas Programadas -->
      <div>
        <h4 class="text-sm font-bold text-slate-800 mb-3">Salidas Programadas (${salidas.length})</h4>
        <div class="space-y-2.5">
          ${salidas.map(s => {
            const dest = cochabambaTurismoData.find(d => d.id === s.destinoId);
            const nombreDest = dest ? dest.municipio : s.destinoId;
            const libres = Math.max(0, s.cuposTotales - (s.cuposOcupados || 0));
            return `
              <div class="p-3 bg-white border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="font-extrabold text-emerald-800">${s.fecha} (${s.horaSalida})</span>
                    <span class="font-bold text-slate-900">${nombreDest}</span>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${s.estado === 'Disponible' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'}">${s.estado}</span>
                  </div>
                  <div class="text-[11px] text-slate-500 mt-0.5">Guía: ${s.guia} &bull; Cupos libres: ${libres}/${s.cuposTotales} ${s.nota ? '&bull; ' + s.nota : ''}</div>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                  <button onclick="toggleEstadoSalidaCalendario('${s.id}')" class="px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold ${s.estado === 'Disponible' ? 'border-amber-300 text-amber-700 hover:bg-amber-50' : 'border-emerald-300 text-emerald-700 hover:bg-emerald-50'}">
                    ${s.estado === 'Disponible' ? 'Cerrar cupos' : 'Reabrir'}
                  </button>
                  <button onclick="eliminarSalidaCalendario('${s.id}')" class="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200" title="Quitar del calendario">
                    <i class="fa-solid fa-trash"></i>
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

function manejarAgregarSalidaCalendario(e) {
  e.preventDefault();
  if (typeof tienePermiso !== 'function' || !tienePermiso('rutas')) return;

  const destinoId = document.getElementById('cal-new-destino').value;
  const fecha = document.getElementById('cal-new-fecha').value;
  const horaSalida = document.getElementById('cal-new-hora').value;
  const cuposTotales = parseInt(document.getElementById('cal-new-cupos').value, 10) || 15;
  const guia = document.getElementById('cal-new-guia').value;
  const nota = document.getElementById('cal-new-nota').value.trim();

  const dest = cochabambaTurismoData.find(d => d.id === destinoId);
  const salidas = obtenerSalidasCalendario();
  salidas.push({
    id: 'SAL-' + Date.now(),
    destinoId,
    fecha,
    horaSalida,
    cuposTotales,
    cuposOcupados: 0,
    guia,
    nota,
    estado: 'Disponible'
  });

  guardarSalidasCalendario(salidas);
  if (typeof registrarAuditoria === 'function') {
    registrarAuditoria('SALIDA_PROGRAMADA', `Salida añadida al calendario: ${dest ? dest.municipio : destinoId} el ${fecha}.`);
  }

  // Enfocar el mes de la nueva salida en el calendario público
  const [y, m] = fecha.split('-').map(Number);
  if (y && m) {
    calAnioActual = y;
    calMesActual = m - 1;
  }

  renderizarCalendarioPublico();
  if (typeof renderizarPanelGestion === 'function') renderizarPanelGestion();
  if (typeof mostrarNotificacion === 'function') {
    mostrarNotificacion(`Salida programada para ${dest ? dest.municipio : 'la ruta'} el ${fecha}.`, 'success');
  }
}

function toggleEstadoSalidaCalendario(id) {
  if (typeof tienePermiso !== 'function' || !tienePermiso('rutas')) return;
  const salidas = obtenerSalidasCalendario();
  const s = salidas.find(item => item.id === id);
  if (!s) return;
  s.estado = s.estado === 'Disponible' ? 'Agotado' : 'Disponible';
  guardarSalidasCalendario(salidas);
  renderizarCalendarioPublico();
  if (typeof renderizarPanelGestion === 'function') renderizarPanelGestion();
  if (typeof mostrarNotificacion === 'function') {
    mostrarNotificacion(`Estado de salida actualizado a ${s.estado}.`, 'info');
  }
}

function eliminarSalidaCalendario(id) {
  if (typeof tienePermiso !== 'function' || !tienePermiso('rutas')) return;
  let salidas = obtenerSalidasCalendario();
  if (!confirm('¿Quitar esta salida del calendario?')) return;
  salidas = salidas.filter(s => s.id !== id);
  guardarSalidasCalendario(salidas);
  if (typeof registrarAuditoria === 'function') {
    registrarAuditoria('SALIDA_ELIMINADA', `Salida ${id} eliminada del calendario.`);
  }
  renderizarCalendarioPublico();
  if (typeof renderizarPanelGestion === 'function') renderizarPanelGestion();
  if (typeof mostrarNotificacion === 'function') {
    mostrarNotificacion('Salida eliminada del calendario.', 'info');
  }
}

function registrarCuposEnCalendario(destinoId, fecha, personas) {
  const salidas = obtenerSalidasCalendario();
  const s = salidas.find(item => item.destinoId === destinoId && item.fecha === fecha);
  if (s) {
    s.cuposOcupados = Math.min(s.cuposTotales, (s.cuposOcupados || 0) + personas);
    if (s.cuposOcupados >= s.cuposTotales) s.estado = 'Agotado';
    guardarSalidasCalendario(salidas);
    renderizarCalendarioPublico();
  }
}
