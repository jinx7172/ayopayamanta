/**
 * Lógica Principal de la Aplicación - Turismo Cochabamba
 * Manejo de navegación jerárquica de Zonas (Cochabamba / Provincia / Municipio),
 * Buscador en tiempo real, pestañas temáticas, modal detallado con fotos y favoritos.
 */

// Estado global de la aplicación
const appState = {
  regionSeleccionada: "todas",
  provinciaSeleccionada: "todas",
  municipioSeleccionado: "todos",
  busquedaTexto: "",
  tabActiva: "destinos",
  favoritos: JSON.parse(localStorage.getItem('cbba_favoritos') || '[]')
};

document.addEventListener("DOMContentLoaded", () => {
  poblarSelectoresZonas();
  renderizarDestinos();
  renderizarGastronomia();
  renderizarAvisosPublicos();
  renderizarEquipoAyopayamanta();
  if (typeof renderizarCalendarioPublico === 'function') renderizarCalendarioPublico();
  initMap();
  configurarEventosUI();
});

/**
 * Llena dinámicamente los selectores de Región, Provincia y Municipio
 */
function poblarSelectoresZonas() {
  const selRegion = document.getElementById("select-region");
  const selProvincia = document.getElementById("select-provincia");
  const selMunicipio = document.getElementById("select-municipio");

  if (!selRegion || !selProvincia || !selMunicipio) return;

  const regiones = [...new Set(cochabambaTurismoData.map(d => d.region))];

  selRegion.innerHTML = `<option value="todas">🌍 Todas las Zonas / Regiones</option>` +
    regiones.map(r => `<option value="${r}">${r}</option>`).join("");

  actualizarOpcionesProvincias();
}

function actualizarOpcionesProvincias() {
  const selRegion = document.getElementById("select-region");
  const selProvincia = document.getElementById("select-provincia");
  const region = selRegion ? selRegion.value : "todas";

  let datosFiltrados = cochabambaTurismoData;
  if (region !== "todas") {
    datosFiltrados = datosFiltrados.filter(d => d.region === region);
  }

  const provincias = [...new Set(datosFiltrados.map(d => d.provincia))];
  selProvincia.innerHTML = `<option value="todas">🏛️ Todas las Provincias (${provincias.length})</option>` +
    provincias.map(p => `<option value="${p}">${p}</option>`).join("");

  actualizarOpcionesMunicipios();
}

function actualizarOpcionesMunicipios() {
  const selRegion = document.getElementById("select-region");
  const selProvincia = document.getElementById("select-provincia");
  const selMunicipio = document.getElementById("select-municipio");

  const region = selRegion ? selRegion.value : "todas";
  const provincia = selProvincia ? selProvincia.value : "todas";

  let datosFiltrados = cochabambaTurismoData;
  if (region !== "todas") {
    datosFiltrados = datosFiltrados.filter(d => d.region === region);
  }
  if (provincia !== "todas") {
    datosFiltrados = datosFiltrados.filter(d => d.provincia === provincia);
  }

  selMunicipio.innerHTML = `<option value="todos">📍 Todos los Municipios (${datosFiltrados.length})</option>` +
    datosFiltrados.map(m => `<option value="${m.id}">${m.municipio}</option>`).join("");
}

/**
 * Obtener lista filtrada según filtros jerárquicos y buscador
 */
function obtenerDestinosFiltrados() {
  return cochabambaTurismoData.filter(item => {
    const coincideRegion = appState.regionSeleccionada === "todas" || item.region === appState.regionSeleccionada;
    const coincideProvincia = appState.provinciaSeleccionada === "todas" || item.provincia === appState.provinciaSeleccionada;
    const coincideMunicipio = appState.municipioSeleccionado === "todos" || item.id === appState.municipioSeleccionado;

    const texto = appState.busquedaTexto.toLowerCase().trim();
    const coincideTexto = !texto ||
      item.municipio.toLowerCase().includes(texto) ||
      item.provincia.toLowerCase().includes(texto) ||
      item.region.toLowerCase().includes(texto) ||
      item.descripcion.toLowerCase().includes(texto) ||
      item.platosTipicos.some(p => p.nombre.toLowerCase().includes(texto)) ||
      item.puntosInteres.some(poi => poi.nombre.toLowerCase().includes(texto));

    return coincideRegion && coincideProvincia && coincideMunicipio && coincideTexto;
  });
}

/**
 * Renderiza el listado de tarjetas de municipios y destinos
 */
function renderizarDestinos() {
  const contenedor = document.getElementById("contenedor-destinos");
  const contador = document.getElementById("contador-resultados");
  const breadcrumb = document.getElementById("breadcrumb-navegacion");
  if (!contenedor) return;

  const destinos = obtenerDestinosFiltrados();

  actualizarBreadcrumbs(breadcrumb);

  if (contador) {
    contador.textContent = `${destinos.length} destino${destinos.length !== 1 ? 's' : ''} encontrado${destinos.length !== 1 ? 's' : ''}`;
  }

  if (destinos.length === 0) {
    contenedor.innerHTML = `
      <div class="col-span-full py-16 text-center bg-white rounded-2xl shadow-sm border border-slate-200">
        <div class="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-50 text-amber-600 mb-4 text-2xl">
          <i class="fa-solid fa-magnifying-glass"></i>
        </div>
        <h3 class="text-xl font-bold text-slate-800">No encontramos coincidencias</h3>
        <p class="text-slate-500 text-sm mt-1 max-w-md mx-auto">Prueba cambiando la zona seleccionada o limpiando el buscador.</p>
        <button onclick="limpiarFiltros()" class="mt-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold transition">
          Ver todos los destinos
        </button>
      </div>
    `;
    return;
  }

  contenedor.innerHTML = destinos.map(item => {
    const esFavorito = appState.favoritos.includes(item.id);

    let distanciaBadge = '';
    if (currentUserCoords) {
      const distKm = calcularDistanciaHaversine(currentUserCoords[0], currentUserCoords[1], item.coords[0], item.coords[1]);
      distanciaBadge = `
        <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
          <i class="fa-solid fa-location-arrow"></i> A ${distKm.toFixed(1)} km de ti
        </span>
      `;
    } else {
      distanciaBadge = `
        <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
          <i class="fa-solid fa-road"></i> ~ ${item.distanciaBaseKm} km desde ciudad
        </span>
      `;
    }

    return `
      <div class="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-200/80 flex flex-col">
        <!-- Imagen y Badges -->
        <div class="relative h-52 overflow-hidden bg-slate-100">
          <img src="${item.banner}" alt="${item.municipio}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy">
          <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent"></div>
          
          <!-- Botón Favorito -->
          <button onclick="toggleFavorito('${item.id}', event)" class="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-700 flex items-center justify-center shadow-md transition transform active:scale-90" title="Guardar favorito">
            <i class="${esFavorito ? 'fa-solid fa-heart text-rose-500' : 'fa-regular fa-heart'}"></i>
          </button>

          <!-- Breadcrumb corto y Precio sobre la foto -->
          <div class="absolute top-3 left-3 flex gap-1.5 flex-wrap">
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-600/90 text-white backdrop-blur-sm shadow">
              ${item.region}
            </span>
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-500 text-white shadow">
              Desde Bs. ${item.precioBaseBs || 150}
            </span>
          </div>

          <!-- Título y Provincia -->
          <div class="absolute bottom-3 left-3 right-3 text-white">
            <div class="text-xs font-medium text-emerald-300 flex items-center gap-1">
              <i class="fa-solid fa-location-dot text-emerald-400"></i> Prov. ${item.provincia}
            </div>
            <h3 class="text-xl font-bold leading-tight drop-shadow-sm">${item.municipio}</h3>
          </div>
        </div>

        <!-- Cuerpo de la Tarjeta -->
        <div class="p-5 flex-1 flex flex-col justify-between">
          <div>
            <div class="flex items-center flex-wrap gap-2 mb-3">
              ${distanciaBadge}
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
                <i class="fa-solid fa-temperature-half"></i> ${item.clima.split('(')[0].trim()}
              </span>
            </div>

            <p class="text-slate-600 text-sm line-clamp-3 leading-relaxed mb-4">
              ${item.descripcion}
            </p>

            <!-- Plato Típico con mini foto -->
            <div class="p-3 bg-slate-50 rounded-xl border border-slate-100 mb-4 flex items-center gap-3">
              <img src="${item.platosTipicos[0].imagen}" alt="${item.platosTipicos[0].nombre}" class="w-12 h-12 rounded-lg object-cover shrink-0 border border-slate-200">
              <div class="overflow-hidden">
                <div class="text-[10px] uppercase tracking-wider text-slate-500 font-bold flex items-center gap-1">
                  <i class="fa-solid fa-utensils text-emerald-600"></i> Plato Emblemático:
                </div>
                <div class="text-xs font-bold text-slate-800 truncate">${item.platosTipicos[0].nombre}</div>
                <p class="text-[11px] text-slate-500 line-clamp-1">${item.platosTipicos[0].descripcion}</p>
              </div>
            </div>

            <!-- Puntos de Interés -->
            <div class="mb-4">
              <div class="text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                <i class="fa-solid fa-landmark-flag text-amber-600"></i> Puntos de Interés:
              </div>
              <ul class="text-xs text-slate-600 space-y-1">
                ${item.puntosInteres.slice(0, 2).map(poi => `
                  <li class="flex items-center gap-1.5 truncate">
                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
                    <span class="truncate">${poi.nombre}</span>
                  </li>
                `).join('')}
              </ul>
            </div>
          </div>

          <!-- Botones de Acción (primero entra a la ficha completa para ver la ruta y reservar) -->
          <div class="pt-3 border-t border-slate-100 flex items-center gap-2">
            <button onclick="verDetalleZona('${item.id}')" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm hover:shadow transition">
              <i class="fa-solid fa-circle-info"></i> Ver Ficha Completa
            </button>
            <button onclick="enfocarLugarEnMapa([${item.coords[0]}, ${item.coords[1]}], 13)" class="w-10 h-10 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 flex items-center justify-center transition border border-slate-200 shrink-0" title="Ver en el mapa">
              <i class="fa-solid fa-map-location-dot"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Renderiza la sección dedicada a la gastronomía cochabambina CON FOTOS
 */
function renderizarGastronomia() {
  const contenedor = document.getElementById("contenedor-gastronomia");
  if (!contenedor) return;

  const todosLosPlatos = [];
  cochabambaTurismoData.forEach(destino => {
    destino.platosTipicos.forEach(plato => {
      todosLosPlatos.push({
        ...plato,
        municipio: destino.municipio,
        provincia: destino.provincia,
        region: destino.region,
        coords: destino.coords,
        idDestino: destino.id
      });
    });
  });

  contenedor.innerHTML = todosLosPlatos.map(p => `
    <div class="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between">
      <div>
        <!-- Foto del Plato -->
        <div class="relative h-44 w-full bg-slate-100 overflow-hidden">
          <img src="${p.imagen}" alt="${p.nombre}" class="w-full h-full object-cover hover:scale-105 transition-transform duration-300" loading="lazy">
          <span class="absolute top-3 left-3 text-[11px] font-bold uppercase tracking-wider text-emerald-900 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-lg shadow-sm">
            ${p.provincia} &bull; ${p.municipio}
          </span>
        </div>

        <div class="p-5">
          <h4 class="text-base font-bold text-slate-900 leading-snug">${p.nombre}</h4>
          <p class="text-slate-600 text-xs mt-2 leading-relaxed">${p.descripcion}</p>

          <!-- Ingredientes -->
          <div class="mt-3">
            <div class="text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1">Ingredientes:</div>
            <div class="flex flex-wrap gap-1">
              ${p.ingredientes.map(ing => `
                <span class="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">${ing}</span>
              `).join('')}
            </div>
          </div>
        </div>
      </div>

      <div class="p-5 pt-0">
        <div class="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          <span class="text-slate-500 truncate max-w-[180px] text-[11px]">
            <i class="fa-solid fa-shop text-emerald-600 mr-1"></i>${p.lugarRecomendado}
          </span>
          <button onclick="verDetalleZona('${p.idDestino}')" class="text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1">
            Ver lugar <i class="fa-solid fa-arrow-right text-[10px]"></i>
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

/**
 * Actualiza las migas de pan interactivas: Cochabamba / Ayopaya / Independencia
 */
function actualizarBreadcrumbs(el) {
  if (!el) return;

  const partes = [
    `<button onclick="navegarZona('todas', 'todas', 'todos')" class="hover:text-emerald-600 font-medium transition">Cochabamba</button>`
  ];

  if (appState.regionSeleccionada !== "todas") {
    partes.push(`
      <span class="text-slate-400">/</span>
      <button onclick="navegarZona('${appState.regionSeleccionada}', 'todas', 'todos')" class="hover:text-emerald-600 font-medium transition">
        ${appState.regionSeleccionada}
      </button>
    `);
  }

  if (appState.provinciaSeleccionada !== "todas") {
    partes.push(`
      <span class="text-slate-400">/</span>
      <button onclick="navegarZona('${appState.regionSeleccionada}', '${appState.provinciaSeleccionada}', 'todos')" class="hover:text-emerald-600 font-medium transition">
        Prov. ${appState.provinciaSeleccionada}
      </button>
    `);
  }

  if (appState.municipioSeleccionado !== "todos") {
    const muniObj = cochabambaTurismoData.find(d => d.id === appState.municipioSeleccionado);
    if (muniObj) {
      partes.push(`
        <span class="text-slate-400">/</span>
        <span class="text-emerald-700 font-bold">${muniObj.municipio}</span>
      `);
    }
  }

  el.innerHTML = partes.join(' ');
}

function navegarZona(region, provincia, municipio) {
  appState.regionSeleccionada = region;
  appState.provinciaSeleccionada = provincia;
  appState.municipioSeleccionado = municipio;

  const selRegion = document.getElementById("select-region");
  const selProvincia = document.getElementById("select-provincia");
  const selMunicipio = document.getElementById("select-municipio");

  if (selRegion) selRegion.value = region;
  actualizarOpcionesProvincias();
  if (selProvincia) selProvincia.value = provincia;
  actualizarOpcionesMunicipios();
  if (selMunicipio) selMunicipio.value = municipio;

  renderizarDestinos();
  renderMapMarkers(obtenerDestinosFiltrados());
}

/**
 * Abre el Modal con la ficha turística y técnica del municipio CON FOTOS EN PLATOS Y ATRACTIVOS
 */
function verDetalleZona(id, fechaPreseleccionada = '') {
  const item = cochabambaTurismoData.find(d => d.id === id);
  if (!item) return;

  const modal = document.getElementById("modal-detalle");
  const modalContenido = document.getElementById("modal-contenido");
  if (!modal || !modalContenido) return;

  const salidasProgramadas = (typeof obtenerSalidasDeDestino === 'function')
    ? obtenerSalidasDeDestino(item.id)
    : [];
  const fechaElegida = fechaPreseleccionada || (salidasProgramadas[0] ? salidasProgramadas[0].fecha : '');

  let gpsInfoHtml = '';
  if (currentUserCoords) {
    const distKm = calcularDistanciaHaversine(currentUserCoords[0], currentUserCoords[1], item.coords[0], item.coords[1]);
    const tiempo = estimarTiempoViaje(distKm);
    gpsInfoHtml = `
      <div class="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-between text-xs text-blue-900 mb-4">
        <div>
          <span class="font-bold block text-sm"><i class="fa-solid fa-location-crosshairs text-blue-600 mr-1.5"></i> Distancia en tiempo real desde tu GPS:</span>
          <span>Aproximadamente <strong>${distKm.toFixed(1)} km</strong> (~ ${tiempo} en vehículo).</span>
        </div>
        <a href="https://www.google.com/maps/dir/?api=1&origin=${currentUserCoords[0]},${currentUserCoords[1]}&destination=${item.coords[0]},${item.coords[1]}" target="_blank" class="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-3 rounded-lg text-center transition">
          Navegar ahora <i class="fa-solid fa-arrow-up-right-from-square ml-1"></i>
        </a>
      </div>
    `;
  } else {
    gpsInfoHtml = `
      <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs text-slate-700 mb-4">
        <div>
          <span class="font-semibold block text-slate-800"><i class="fa-solid fa-road text-slate-500 mr-1"></i> Distancia referencial:</span>
          <span>Aproximadamente <strong>${item.distanciaBaseKm} km</strong> desde la ciudad de Cochabamba.</span>
        </div>
        <button onclick="solicitarUbicacionGPS()" class="text-emerald-700 hover:underline font-semibold">
          📍 Conectar mi GPS
        </button>
      </div>
    `;
  }

  modalContenido.innerHTML = `
    <!-- Banner y Cabecera -->
    <div class="relative h-64 sm:h-80 w-full overflow-hidden">
      <img src="${item.banner}" alt="${item.municipio}" class="w-full h-full object-cover">
      <div class="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent"></div>
      
      <button onclick="cerrarModal()" class="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/60 hover:bg-black text-white flex items-center justify-center transition">
        <i class="fa-solid fa-xmark text-lg"></i>
      </button>

      <div class="absolute bottom-6 left-6 right-6 text-white">
        <div class="text-xs uppercase tracking-widest text-emerald-400 font-bold mb-1">
          Cochabamba / ${item.provincia}
        </div>
        <h2 class="text-2xl sm:text-4xl font-extrabold leading-tight">${item.municipio}</h2>
        <p class="text-slate-300 text-xs sm:text-sm mt-1 max-w-xl">${item.region}</p>
      </div>
    </div>

    <!-- Contenido Interior -->
    <div class="p-6 sm:p-8 space-y-6 max-h-[70vh] overflow-y-auto">
      ${gpsInfoHtml}

      <!-- Datos Rápidos -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
        <div class="p-3 bg-slate-50 rounded-xl border border-slate-100">
          <div class="text-xs text-slate-500 font-medium">Altitud</div>
          <div class="font-bold text-slate-800 text-sm mt-0.5">${item.altura}</div>
        </div>
        <div class="p-3 bg-slate-50 rounded-xl border border-slate-100">
          <div class="text-xs text-slate-500 font-medium">Clima</div>
          <div class="font-bold text-slate-800 text-sm mt-0.5">${item.clima.split('(')[0]}</div>
        </div>
        <div class="p-3 bg-slate-50 rounded-xl border border-slate-100">
          <div class="text-xs text-slate-500 font-medium">Provincia</div>
          <div class="font-bold text-slate-800 text-sm mt-0.5">${item.provincia}</div>
        </div>
        <div class="p-3 bg-slate-50 rounded-xl border border-slate-100">
          <div class="text-xs text-slate-500 font-medium">Coordenadas</div>
          <div class="font-bold text-slate-800 text-xs mt-0.5">${item.coords[0].toFixed(4)}, ${item.coords[1].toFixed(4)}</div>
        </div>
      </div>

      <!-- Descripción -->
      <div>
        <h4 class="text-base font-bold text-slate-800 mb-2 flex items-center gap-2">
          <i class="fa-solid fa-book-open text-emerald-600"></i> Sobre el destino
        </h4>
        <p class="text-slate-600 text-sm leading-relaxed">${item.descripcion}</p>
      </div>

      <!-- Platos Típicos Tradicionales CON FOTOS -->
      <div>
        <h4 class="text-base font-bold text-slate-800 mb-3 flex items-center gap-2">
          <i class="fa-solid fa-utensils text-amber-600"></i> Platos y Tradición Gastronómica
        </h4>
        <div class="grid sm:grid-cols-2 gap-4">
          ${item.platosTipicos.map(plato => `
            <div class="bg-amber-50/40 border border-amber-200/80 rounded-2xl overflow-hidden flex flex-col justify-between shadow-sm">
              <div class="h-36 w-full overflow-hidden bg-slate-200 relative">
                <img src="${plato.imagen}" alt="${plato.nombre}" class="w-full h-full object-cover">
                <div class="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded">
                  Tradición local
                </div>
              </div>
              <div class="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h5 class="font-bold text-slate-900 text-sm">${plato.nombre}</h5>
                  <p class="text-xs text-slate-600 mt-1 leading-relaxed">${plato.descripcion}</p>
                </div>
                <div class="mt-3 pt-2 border-t border-amber-100 space-y-1">
                  <div class="text-[11px] text-amber-900">
                    <strong>Ingredientes:</strong> ${plato.ingredientes.join(', ')}
                  </div>
                  <div class="text-[11px] text-slate-500">
                    <strong>Dónde probarlo:</strong> ${plato.lugarRecomendado}
                  </div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Puntos de Interés y Atractivos CON FOTOS -->
      <div>
        <h4 class="text-base font-bold text-slate-800 mb-3 flex items-center gap-2">
          <i class="fa-solid fa-landmark text-emerald-600"></i> Atractivos Turísticos y Puntos de Interés
        </h4>
        <div class="space-y-3">
          ${item.puntosInteres.map(poi => `
            <div class="p-3 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row items-center gap-4 shadow-sm">
              <div class="h-28 w-full sm:w-36 rounded-xl overflow-hidden bg-slate-200 shrink-0">
                <img src="${poi.imagen || item.banner}" alt="${poi.nombre}" class="w-full h-full object-cover">
              </div>
              <div class="flex-1 w-full">
                <span class="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                  ${poi.tipo}
                </span>
                <h5 class="font-bold text-sm text-slate-900 mt-1">${poi.nombre}</h5>
                <p class="text-xs text-slate-600 mt-1 leading-relaxed">${poi.descripcion}</p>
                <div class="mt-2 flex justify-end">
                  <button onclick="enfocarLugarEnMapa([${poi.coords[0]}, ${poi.coords[1]}], 14); cerrarModal();" class="text-xs text-emerald-700 hover:text-emerald-800 font-semibold flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm transition">
                    <i class="fa-solid fa-location-dot text-emerald-600"></i> Ver en Mapa
                  </button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Fiestas y Tradiciones -->
      <div>
        <h4 class="text-base font-bold text-slate-800 mb-2 flex items-center gap-2">
          <i class="fa-solid fa-champagne-glasses text-rose-600"></i> Fiestas Patronales y Ferias
        </h4>
        <div class="flex flex-wrap gap-2">
          ${item.fiestasTradicionales.map(f => `
            <span class="px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
              <i class="fa-solid fa-calendar-day mr-1"></i> ${f}
            </span>
          `).join('')}
        </div>
      </div>

      <!-- Próximas Salidas Disponibles en el Calendario -->
      <div class="p-4 bg-blue-50/70 border border-blue-200 rounded-2xl">
        <h4 class="text-sm font-bold text-blue-900 mb-2 flex items-center gap-1.5">
          <i class="fa-regular fa-calendar-check text-blue-600"></i> Próximas Salidas Disponibles en Calendario
        </h4>
        ${salidasProgramadas.length > 0 ? `
          <div class="flex flex-wrap gap-2">
            ${salidasProgramadas.map(s => {
              const libres = Math.max(0, s.cuposTotales - (s.cuposOcupados || 0));
              const activa = s.fecha === fechaElegida;
              return `
                <button type="button" onclick="verDetalleZona('${item.id}', '${s.fecha}')" class="px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${activa ? 'bg-blue-600 text-white border-blue-700 shadow-sm' : 'bg-white text-blue-900 border-blue-200 hover:bg-blue-100'}">
                  <i class="fa-regular fa-calendar mr-1"></i>${s.fecha} (${s.horaSalida}) &bull; ${libres} cupos
                </button>
              `;
            }).join('')}
          </div>
          <p class="text-[11px] text-blue-800 mt-2">Fecha seleccionada para tu reserva: <strong>${fechaElegida || 'A elección'}</strong></p>
        ` : `
          <p class="text-xs text-blue-800">Sin salidas grupales fijas este mes. Puedes solicitar una salida privada eligiendo tu fecha al pulsar <strong>Reservar esta Ruta</strong>.</p>
        `}
      </div>

      <!-- Tarifas y Paquetes Turísticos -->
      <div class="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl">
        <h4 class="text-sm font-bold text-amber-900 mb-2.5 flex items-center gap-1.5">
          <i class="fa-solid fa-tags text-amber-600"></i> Tarifas de Tour Ayopayamanta (por persona)
        </h4>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          ${Object.entries(obtenerPreciosPaquetes(item)).map(([paqNombre, bs]) => `
            <div class="p-3 bg-white rounded-xl border border-amber-200/80 flex flex-col justify-between">
              <div class="font-semibold text-slate-700 leading-snug">${paqNombre}</div>
              <div class="text-lg font-extrabold text-emerald-700 mt-1.5">Bs. ${bs}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Cómo Llegar / Transporte -->
      <div class="p-4 bg-emerald-50/60 border border-emerald-200 rounded-xl">
        <h4 class="text-sm font-bold text-emerald-900 mb-1 flex items-center gap-1.5">
          <i class="fa-solid fa-van-shuttle"></i> Cómo llegar y transporte
        </h4>
        <p class="text-xs text-emerald-800 leading-relaxed">${item.transporte}</p>
      </div>

      <!-- Botones de Acción (Reserva habilitada aquí dentro de la Ficha Completa) -->
      <div class="pt-4 border-t border-slate-200 flex flex-wrap gap-3">
        ${(!obtenerUsuarioActual() || ['turista', 'admin'].includes(obtenerUsuarioActual().rol)) ? `
          <button onclick="abrirModalReserva('${item.id}', '${fechaElegida}')" class="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow transition">
            <i class="fa-solid fa-ticket"></i> Reservar esta Ruta
          </button>
        ` : ''}
        <button onclick="enfocarLugarEnMapa([${item.coords[0]}, ${item.coords[1]}], 13); cerrarModal();" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow transition">
          <i class="fa-solid fa-map"></i> Ver en el Mapa
        </button>
        <a href="https://www.google.com/maps/dir/?api=1&destination=${item.coords[0]},${item.coords[1]}" target="_blank" class="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition">
          <i class="fa-solid fa-diamond-turn-right text-emerald-600"></i> Google Maps
        </a>
      </div>
    </div>
  `;

  modal.classList.remove("hidden");
  modal.classList.add("flex");
  document.body.style.overflow = "hidden";
}

function cerrarModal() {
  const modal = document.getElementById("modal-detalle");
  if (modal) {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.body.style.overflow = "auto";
  }
}

/**
 * Favoritos con LocalStorage
 */
function toggleFavorito(id, event) {
  if (event) event.stopPropagation();

  const idx = appState.favoritos.indexOf(id);
  if (idx > -1) {
    appState.favoritos.splice(idx, 1);
  } else {
    appState.favoritos.push(id);
  }

  localStorage.setItem('cbba_favoritos', JSON.stringify(appState.favoritos));
  renderizarDestinos();
}

/**
 * Limpiar todos los filtros
 */
function limpiarFiltros() {
  appState.regionSeleccionada = "todas";
  appState.provinciaSeleccionada = "todas";
  appState.municipioSeleccionado = "todos";
  appState.busquedaTexto = "";

  const inputBuscador = document.getElementById("input-buscador");
  if (inputBuscador) inputBuscador.value = "";

  poblarSelectoresZonas();
  renderizarDestinos();
  renderMapMarkers(cochabambaTurismoData);
}

/**
 * Configuración de Eventos UI
 */
function configurarEventosUI() {
  const selRegion = document.getElementById("select-region");
  const selProvincia = document.getElementById("select-provincia");
  const selMunicipio = document.getElementById("select-municipio");
  const inputBuscador = document.getElementById("input-buscador");

  if (selRegion) {
    selRegion.addEventListener("change", (e) => {
      appState.regionSeleccionada = e.target.value;
      appState.provinciaSeleccionada = "todas";
      appState.municipioSeleccionado = "todos";
      actualizarOpcionesProvincias();
      renderizarDestinos();
      renderMapMarkers(obtenerDestinosFiltrados());
    });
  }

  if (selProvincia) {
    selProvincia.addEventListener("change", (e) => {
      appState.provinciaSeleccionada = e.target.value;
      appState.municipioSeleccionado = "todos";
      actualizarOpcionesMunicipios();
      renderizarDestinos();
      renderMapMarkers(obtenerDestinosFiltrados());
    });
  }

  if (selMunicipio) {
    selMunicipio.addEventListener("change", (e) => {
      appState.municipioSeleccionado = e.target.value;
      renderizarDestinos();
      renderMapMarkers(obtenerDestinosFiltrados());
    });
  }

  if (inputBuscador) {
    inputBuscador.addEventListener("input", (e) => {
      appState.busquedaTexto = e.target.value;
      renderizarDestinos();
      renderMapMarkers(obtenerDestinosFiltrados());
    });
  }

  const modal = document.getElementById("modal-detalle");
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) cerrarModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      cerrarModal();
      if (typeof cerrarModalAuth === 'function') cerrarModalAuth();
      if (typeof cerrarPanelGestion === 'function') cerrarPanelGestion();
      if (typeof cerrarModalReserva === 'function') cerrarModalReserva();
      if (typeof cerrarModalPoiMapa === 'function') cerrarModalPoiMapa();
    }
  });
}

/**
 * Renderiza avisos en vivo publicados por los guías, operadores o Hernán Coca
 */
function renderizarAvisosPublicos() {
  const contenedor = document.getElementById("contenedor-avisos-ruta");
  if (!contenedor || typeof obtenerAvisos !== 'function') return;

  const avisos = obtenerAvisos();
  if (avisos.length === 0) {
    contenedor.innerHTML = '';
    return;
  }

  contenedor.innerHTML = `
    <div class="bg-amber-50/90 border border-amber-200 rounded-2xl p-4 mb-8">
      <div class="flex items-center justify-between gap-2 mb-2.5">
        <span class="text-xs font-extrabold uppercase tracking-wider text-amber-800 flex items-center gap-1.5">
          <i class="fa-solid fa-bullhorn text-amber-600"></i> Avisos de Ruta en Vivo (Equipo Ayopayamanta)
        </span>
        <span class="text-[11px] text-amber-700 font-medium">${avisos.length} reporte(s) activo(s)</span>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        ${avisos.slice(0, 4).map(a => `
          <div class="bg-white/90 border border-amber-200/80 rounded-xl p-3 text-xs flex items-start gap-2.5 shadow-sm">
            <div class="w-8 h-8 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
              <i class="fa-solid ${a.tipo === 'clima' ? 'fa-cloud-sun' : (a.tipo === 'feria' ? 'fa-champagne-glasses' : 'fa-road')}"></i>
            </div>
            <div>
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="font-bold text-slate-800">${a.region}</span>
                <span class="text-[10px] text-slate-400">&bull; ${a.fecha}</span>
              </div>
              <p class="text-slate-600 mt-0.5 leading-snug">${a.mensaje}</p>
              <div class="text-[10px] text-emerald-700 font-semibold mt-1">Por: ${a.autor}</div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

/**
 * Renderiza el equipo oficial de 7 empleados de la Agencia de Turismo Ayopayamanta
 */
function renderizarEquipoAyopayamanta() {
  const contenedor = document.getElementById("contenedor-equipo");
  if (!contenedor || typeof ayopayamantaEquipo === 'undefined') return;

  const badgeColores = {
    admin: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    operador: 'bg-blue-100 text-blue-800 border-blue-200',
    guia: 'bg-amber-100 text-amber-800 border-amber-200'
  };

  contenedor.innerHTML = ayopayamantaEquipo.map(emp => `
    <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between">
      <div>
        <div class="flex items-start justify-between gap-2 mb-3">
          <div class="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center justify-center text-lg">
            <i class="fa-solid ${emp.icono}"></i>
          </div>
          <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${badgeColores[emp.rolSistema] || 'bg-slate-100 text-slate-700'}">
            Rol: ${emp.rolSistema}
          </span>
        </div>
        <h4 class="font-extrabold text-slate-900 text-base">${emp.nombre}</h4>
        <div class="text-xs font-semibold text-emerald-700 mt-0.5">${emp.cargo}</div>
        <p class="text-xs text-slate-600 mt-2 leading-relaxed">${emp.funciones}</p>
      </div>
      <div class="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center gap-1.5">
        <i class="fa-solid fa-location-dot text-emerald-600"></i>
        <span>Base / Cobertura: <strong>${emp.cobertura}</strong></span>
      </div>
    </div>
  `).join('');
}

window.actualizarDistanciasEnInterfaz = function() {
  renderizarDestinos();
};
