/**
 * Módulo de Mapas Interactivos y Conexión GPS para Turismo Cochabamba
 * Utiliza Leaflet.js y Geolocation API del navegador
 * Con soporte de fotos dentro de cada popup interactivo
 */

let mapInstance = null;
let markersLayer = null;
let poiLayer = null;
let userLocationMarker = null;
let currentUserCoords = null; // [lat, lng]
let modoAnadirPoi = false;
let rutaPreseleccionadaPoi = '';

// Catálogo de iconos personalizados para Puntos de Interés en el Mapa
const POI_ICON_CATALOG = [
  // Gastronomía y Comida
  { id: 'fa-utensils', label: 'Cubiertos / Restaurante', tipoSugerido: 'Restaurante' },
  { id: 'fa-burger', label: 'Hamburguesa', tipoSugerido: 'Comida Rápida' },
  { id: 'fa-pizza-slice', label: 'Pizza', tipoSugerido: 'Pizzería' },
  { id: 'emoji:🌮', label: 'Taco', tipoSugerido: 'Taquería / Antojitos' },
  { id: 'emoji:👠', label: 'Tacón / Moda', tipoSugerido: 'Moda / Calzado' },
  { id: 'fa-mug-hot', label: 'Café / Desayuno', tipoSugerido: 'Cafetería' },
  { id: 'fa-ice-cream', label: 'Heladería / Postres', tipoSugerido: 'Heladería' },
  { id: 'fa-drumstick-bite', label: 'Parrilla / Chicharrón', tipoSugerido: 'Parrilla / Comida Típica' },
  { id: 'fa-fish', label: 'Pescado / Tambaquí', tipoSugerido: 'Pescadería / Río' },
  { id: 'fa-wine-glass', label: 'Chichería / Bar', tipoSugerido: 'Bebidas / Chichería' },
  // Turismo, Naturaleza y Cultura
  { id: 'fa-camera', label: 'Mirador / Foto', tipoSugerido: 'Mirador' },
  { id: 'fa-mountain', label: 'Montaña / Cañón', tipoSugerido: 'Aventura' },
  { id: 'fa-water', label: 'Río / Cascada', tipoSugerido: 'Naturaleza' },
  { id: 'fa-tree', label: 'Parque / Selva', tipoSugerido: 'Ecoturismo' },
  { id: 'fa-landmark', label: 'Museo / Ruinas', tipoSugerido: 'Histórico' },
  { id: 'fa-church', label: 'Iglesia / Santuario', tipoSugerido: 'Religioso' },
  { id: 'fa-music', label: 'Música / Cultura', tipoSugerido: 'Cultura' },
  // Servicios, Hospedaje y Compras
  { id: 'fa-bed', label: 'Hotel / Hospedaje', tipoSugerido: 'Hospedaje' },
  { id: 'fa-bag-shopping', label: 'Mercado / Tienda', tipoSugerido: 'Comercio / Artesanía' },
  { id: 'fa-campground', label: 'Camping', tipoSugerido: 'Camping' }
];

const POI_COLOR_CATALOG = [
  { hex: '#d97706', nombre: 'Ámbar' },
  { hex: '#e11d48', nombre: 'Rojo' },
  { hex: '#059669', nombre: 'Esmeralda' },
  { hex: '#2563eb', nombre: 'Azul' },
  { hex: '#7c3aed', nombre: 'Morado' },
  { hex: '#db2777', nombre: 'Rosa' },
  { hex: '#1e293b', nombre: 'Oscuro' }
];

function renderizarIconoInterior(iconoId) {
  const val = iconoId || 'fa-camera';
  if (val.startsWith('emoji:')) {
    return `<span class="pin-emoji">${val.slice(6)}</span>`;
  }
  return `<i class="fa-solid ${val}"></i>`;
}

function renderizarIconoPlano(iconoId) {
  const val = iconoId || 'fa-camera';
  if (val.startsWith('emoji:')) {
    return `<span class="text-sm leading-none">${val.slice(6)}</span>`;
  }
  return `<i class="fa-solid ${val}"></i>`;
}

function crearIconoPoi(poi) {
  const iconoVal = (poi && poi.icono) ? poi.icono : 'fa-camera';
  const colorHex = (poi && poi.color) ? poi.color : '#d97706';
  return L.divIcon({
    className: 'custom-map-pin pin-poi',
    html: `<div class="pin-inner text-white shadow-md" style="background-color: ${colorHex};">${renderizarIconoInterior(iconoVal)}</div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -34]
  });
}

/**
 * Dibuja un selector visual interactivo de icono + color del marcador
 */
function renderizarSelectorIconos(containerId, hiddenIconId, hiddenColorId, tipoInputId = null, iconoInicial = 'fa-utensils', colorInicial = '#d97706') {
  const container = document.getElementById(containerId);
  if (!container) return;

  const hiddenIcon = document.getElementById(hiddenIconId);
  const hiddenColor = document.getElementById(hiddenColorId);
  const iconActual = (hiddenIcon && hiddenIcon.value) ? hiddenIcon.value : iconoInicial;
  const colorActual = (hiddenColor && hiddenColor.value) ? hiddenColor.value : colorInicial;

  if (hiddenIcon) hiddenIcon.value = iconActual;
  if (hiddenColor) hiddenColor.value = colorActual;

  const btnsIconos = POI_ICON_CATALOG.map(ic => {
    const activo = ic.id === iconActual;
    return `
      <button type="button"
        onclick="seleccionarIconoPersonalizado('${containerId}', '${hiddenIconId}', '${hiddenColorId}', '${tipoInputId || ''}', '${ic.id}', '${ic.tipoSugerido}')"
        title="${ic.label}"
        class="h-9 rounded-xl border flex items-center justify-center text-sm transition ${activo ? 'border-slate-900 ring-2 ring-emerald-400 text-white shadow-sm' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'}"
        style="${activo ? `background-color: ${colorActual};` : ''}">
        ${renderizarIconoPlano(ic.id)}
      </button>
    `;
  }).join('');

  const btnsColores = POI_COLOR_CATALOG.map(col => {
    const activo = col.hex === colorActual;
    return `
      <button type="button"
        onclick="seleccionarColorPersonalizado('${containerId}', '${hiddenIconId}', '${hiddenColorId}', '${tipoInputId || ''}', '${col.hex}')"
        title="${col.nombre}"
        class="w-6 h-6 rounded-full border-2 transition ${activo ? 'border-slate-900 scale-110 ring-2 ring-slate-300' : 'border-white shadow'}"
        style="background-color: ${col.hex};">
      </button>
    `;
  }).join('');

  const itemSel = POI_ICON_CATALOG.find(i => i.id === iconActual);

  container.innerHTML = `
    <div class="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-2.5">
      <div class="flex items-center justify-between gap-2 text-[11px]">
        <span class="font-bold text-slate-700">Icono del marcador: <span class="text-emerald-700">${itemSel ? itemSel.label : iconActual}</span></span>
        <div class="flex items-center gap-1.5">${btnsColores}</div>
      </div>
      <div class="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
        ${btnsIconos}
      </div>
    </div>
  `;
}

function seleccionarIconoPersonalizado(containerId, hiddenIconId, hiddenColorId, tipoInputId, nuevoIcono, tipoSugerido) {
  const hiddenIcon = document.getElementById(hiddenIconId);
  if (hiddenIcon) hiddenIcon.value = nuevoIcono;
  if (tipoInputId) {
    const tipoInput = document.getElementById(tipoInputId);
    if (tipoInput && !tipoInput.value.trim()) {
      tipoInput.value = tipoSugerido;
    }
  }
  const hiddenColor = document.getElementById(hiddenColorId);
  renderizarSelectorIconos(containerId, hiddenIconId, hiddenColorId, tipoInputId || null, nuevoIcono, hiddenColor ? hiddenColor.value : '#d97706');
}

function seleccionarColorPersonalizado(containerId, hiddenIconId, hiddenColorId, tipoInputId, nuevoColor) {
  const hiddenColor = document.getElementById(hiddenColorId);
  if (hiddenColor) hiddenColor.value = nuevoColor;
  const hiddenIcon = document.getElementById(hiddenIconId);
  renderizarSelectorIconos(containerId, hiddenIconId, hiddenColorId, tipoInputId || null, hiddenIcon ? hiddenIcon.value : 'fa-utensils', nuevoColor);
}

// Iconos base para municipios y GPS del usuario
const icons = {
  municipio: L.divIcon({
    className: 'custom-map-pin pin-municipio',
    html: '<div class="pin-inner bg-emerald-600 text-white shadow-lg"><i class="fa-solid fa-mountain-sun"></i></div>',
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36]
  }),
  user: L.divIcon({
    className: 'custom-map-pin pin-user',
    html: '<div class="pin-pulse"></div><div class="pin-inner bg-blue-600 text-white shadow-xl ring-4 ring-blue-300"><i class="fa-solid fa-person-walking"></i></div>',
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40]
  }),
  poi: crearIconoPoi({ icono: 'fa-camera', color: '#d97706' })
};

/**
 * Inicializar el mapa de Cochabamba
 */
function initMap() {
  const mapContainer = document.getElementById('mapa-turismo');
  if (!mapContainer) return;

  // Centro de Cochabamba
  const centerCoords = [-17.3938, -66.1575];
  mapInstance = L.map('mapa-turismo', {
    scrollWheelZoom: true
  }).setView(centerCoords, 8);

  // Capa base 100% libre y gratuita de OpenStreetMap (sin API Key)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(mapInstance);

  markersLayer = L.layerGroup().addTo(mapInstance);
  poiLayer = L.layerGroup().addTo(mapInstance);

  // Cargar todos los municipios en el mapa
  renderMapMarkers(cochabambaTurismoData);
  actualizarControlesEdicionMapa();

  // Clic en el mapa para añadir Punto de Interés (Admin / Operador)
  mapInstance.on('click', (e) => {
    if (!modoAnadirPoi) return;
    if (typeof tienePermiso !== 'function' || !tienePermiso('rutas')) {
      toggleModoEdicionMapa(false);
      return;
    }
    abrirModalPoiMapa(e.latlng.lat, e.latlng.lng);
  });

  // Evento para botón de GPS
  const btnGps = document.getElementById('btn-activar-gps');
  if (btnGps) {
    btnGps.addEventListener('click', solicitarUbicacionGPS);
  }
}

/**
 * Muestra la barra de herramientas de edición del mapa para Admin y Operador
 */
function actualizarControlesEdicionMapa() {
  const bar = document.getElementById('mapa-herramientas-edicion');
  if (!bar) return;

  const puedeEditar = (typeof tienePermiso === 'function' && tienePermiso('rutas'));
  if (!puedeEditar) {
    modoAnadirPoi = false;
    if (mapInstance) mapInstance.getContainer().style.cursor = '';
    bar.innerHTML = '';
    return;
  }

  bar.innerHTML = `
    <div class="mb-4 p-3 rounded-2xl border flex flex-wrap items-center justify-between gap-3 text-xs ${modoAnadirPoi ? 'bg-emerald-600 text-white border-emerald-700 shadow-md' : 'bg-slate-50 text-slate-700 border-slate-200'}">
      <div class="flex items-center gap-2">
        <i class="fa-solid ${modoAnadirPoi ? 'fa-crosshairs fa-beat-fade' : 'fa-wand-magic-sparkles text-emerald-600'}"></i>
        <span>
          ${modoAnadirPoi
            ? '<strong>Modo Añadir Punto activo:</strong> haz clic en cualquier lugar del mapa para ubicar el nuevo Punto de Interés.'
            : '<strong>Edición en Mapa (Admin / Operador):</strong> añade nuevos puntos haciendo clic en el mapa o quita cualquiera desde su icono naranja.'}
        </span>
      </div>
      <button type="button" onclick="toggleModoEdicionMapa(${!modoAnadirPoi})" class="shrink-0 px-3.5 py-2 rounded-xl font-bold transition ${modoAnadirPoi ? 'bg-white text-emerald-800 hover:bg-emerald-50' : 'bg-emerald-600 hover:bg-emerald-700 text-white'}">
        <i class="fa-solid ${modoAnadirPoi ? 'fa-xmark' : 'fa-plus'} mr-1"></i>
        ${modoAnadirPoi ? 'Cancelar modo clic' : 'Añadir Punto en el Mapa'}
      </button>
    </div>
  `;
}

function toggleModoEdicionMapa(activar, rutaId = '') {
  if (activar && (typeof tienePermiso !== 'function' || !tienePermiso('rutas'))) return;
  modoAnadirPoi = !!activar;
  if (rutaId) rutaPreseleccionadaPoi = rutaId;
  if (mapInstance) {
    mapInstance.getContainer().style.cursor = modoAnadirPoi ? 'crosshair' : '';
  }
  actualizarControlesEdicionMapa();
  if (modoAnadirPoi && typeof mostrarNotificacion === 'function') {
    mostrarNotificacion('Haz clic sobre el mapa donde deseas añadir el nuevo Punto de Interés.', 'info');
  }
}

function abrirModalPoiMapa(lat, lng) {
  const modal = document.getElementById('modal-poi-mapa');
  const selRuta = document.getElementById('map-poi-ruta');
  const inpLat = document.getElementById('map-poi-lat');
  const inpLng = document.getElementById('map-poi-lng');
  if (!modal || !selRuta) return;

  selRuta.innerHTML = cochabambaTurismoData.map(r => `
    <option value="${r.id}" ${r.id === rutaPreseleccionadaPoi ? 'selected' : ''}>
      ${r.municipio} (${r.provincia})
    </option>
  `).join('');

  if (inpLat) inpLat.value = lat.toFixed(5);
  if (inpLng) inpLng.value = lng.toFixed(5);

  renderizarSelectorIconos('map-poi-icon-picker', 'map-poi-icono', 'map-poi-color', 'map-poi-tipo', 'fa-utensils', '#d97706');

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';
}

function cerrarModalPoiMapa() {
  const modal = document.getElementById('modal-poi-mapa');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.body.style.overflow = 'auto';
}

function manejarGuardarPoiDesdeMapa(e) {
  e.preventDefault();
  if (typeof tienePermiso !== 'function' || !tienePermiso('rutas')) return;

  const rutaId = document.getElementById('map-poi-ruta').value;
  const ruta = cochabambaTurismoData.find(r => r.id === rutaId);
  if (!ruta) return;

  const lat = parseFloat(document.getElementById('map-poi-lat').value);
  const lng = parseFloat(document.getElementById('map-poi-lng').value);
  const nombre = document.getElementById('map-poi-nombre').value.trim();
  const tipo = document.getElementById('map-poi-tipo').value.trim();
  const icono = document.getElementById('map-poi-icono')?.value || 'fa-camera';
  const color = document.getElementById('map-poi-color')?.value || '#d97706';
  const foto = document.getElementById('map-poi-foto').value.trim() || ruta.banner;
  const desc = document.getElementById('map-poi-desc').value.trim();

  ruta.puntosInteres.push({
    nombre,
    tipo,
    icono,
    color,
    coords: [lat, lng],
    imagen: foto,
    descripcion: desc
  });

  guardarRutasEnStorage();
  if (typeof registrarAuditoria === 'function') {
    registrarAuditoria('POI_AGREGADO_MAPA', `Se añadió el punto "${nombre}" en el mapa (${ruta.municipio}).`);
  }

  document.getElementById('form-poi-mapa').reset();
  cerrarModalPoiMapa();
  toggleModoEdicionMapa(false);
  if (typeof refrescarInterfazGlobal === 'function') refrescarInterfazGlobal();
  if (typeof mostrarNotificacion === 'function') {
    mostrarNotificacion(`Punto de interés "${nombre}" añadido al mapa.`, 'success');
  }
}

/**
 * Renderiza marcadores de municipios y puntos de interés en el mapa con fotos
 */
function renderMapMarkers(listaDestinos) {
  if (!markersLayer) return;
  markersLayer.clearLayers();
  poiLayer.clearLayers();

  const bounds = [];

  listaDestinos.forEach(item => {
    bounds.push(item.coords);

    // Calcular distancia si tenemos GPS del usuario
    let distanciaHtml = '';
    if (currentUserCoords) {
      const distKm = calcularDistanciaHaversine(currentUserCoords[0], currentUserCoords[1], item.coords[0], item.coords[1]);
      const tiempoEst = estimarTiempoViaje(distKm);
      distanciaHtml = `
        <div class="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-lg text-[11px] text-blue-900 leading-tight">
          <i class="fa-solid fa-route mr-1 text-blue-600"></i><strong>A ${distKm.toFixed(1)} km de ti</strong> 
          <span class="text-slate-500 block">(~ ${tiempoEst} en vehículo)</span>
        </div>
      `;
    }

    const puedeEditarMapa = (typeof tienePermiso === 'function' && tienePermiso('rutas'));
    const usuarioActivo = (typeof obtenerUsuarioActual === 'function') ? obtenerUsuarioActual() : null;
    const puedeReservar = !usuarioActivo || ['turista', 'admin'].includes(usuarioActivo.rol);

    // Popup para el Municipio (CON FOTO Y PRECIO)
    const popupHtml = `
      <div class="w-[260px] overflow-hidden -m-1">
        <!-- Foto del destino -->
        <div class="relative h-28 w-full overflow-hidden rounded-t-xl bg-slate-200">
          <img src="${item.banner}" alt="${item.municipio}" class="w-full h-full object-cover" loading="lazy">
          <span class="absolute top-2 left-2 bg-emerald-800/90 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow">
            ${item.provincia}
          </span>
          <span class="absolute bottom-2 right-2 bg-amber-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded shadow">
            Desde Bs. ${item.precioBaseBs || 150}
          </span>
        </div>

        <div class="p-3">
          <div class="text-[10px] font-bold uppercase tracking-wider text-emerald-700">${item.region}</div>
          <h4 class="font-bold text-sm text-slate-800 leading-tight mt-0.5">${item.municipio}</h4>
          <p class="text-[11px] text-slate-600 mt-1 line-clamp-2 leading-relaxed">${item.descripcion}</p>
          
          <div class="mt-2 flex flex-wrap gap-1 text-[10px]">
            <span class="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
              <i class="fa-solid fa-temperature-half mr-1 text-emerald-600"></i>${item.clima.split('(')[0]}
            </span>
            <span class="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium">
              <i class="fa-solid fa-mountain mr-1 text-emerald-600"></i>${item.altura}
            </span>
          </div>

          ${distanciaHtml}

          <div class="mt-3 flex gap-1.5">
            <button onclick="verDetalleZona('${item.id}')" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold py-1.5 px-2 rounded-lg text-center transition shadow-sm">
              <i class="fa-solid fa-circle-info mr-1"></i> Ver Ficha Completa
            </button>
            <a href="https://www.google.com/maps/dir/?api=1&destination=${item.coords[0]},${item.coords[1]}" target="_blank" rel="noopener noreferrer" class="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs py-1.5 px-2.5 rounded-lg flex items-center justify-center transition border border-slate-200" title="Cómo llegar en Google Maps">
              <i class="fa-solid fa-diamond-turn-right text-emerald-600"></i>
            </a>
          </div>
        </div>
      </div>
    `;

    const marker = L.marker(item.coords, { icon: icons.municipio })
      .bindPopup(popupHtml, { maxWidth: 280 });

    markersLayer.addLayer(marker);

    // Puntos de Interés / Atractivos (CON FOTO + BOTÓN QUITAR PARA ADMIN/OPERADOR)
    if (item.puntosInteres && item.puntosInteres.length > 0) {
      item.puntosInteres.forEach((poi, poiIdx) => {
        const poiPopup = `
          <div class="w-[240px] overflow-hidden -m-1">
            <!-- Foto del Atractivo -->
            <div class="relative h-24 w-full overflow-hidden rounded-t-xl bg-slate-200">
              <img src="${poi.imagen || item.banner}" alt="${poi.nombre}" class="w-full h-full object-cover" loading="lazy">
              <span class="absolute top-2 left-2 bg-amber-600 text-white text-[9px] font-bold px-2 py-0.5 rounded shadow uppercase">
                ${poi.tipo}
              </span>
            </div>

            <div class="p-2.5">
              <h5 class="font-bold text-xs text-slate-800 leading-snug">${poi.nombre}</h5>
              <p class="text-[11px] text-slate-600 mt-1 leading-relaxed line-clamp-3">${poi.descripcion}</p>
              
              <div class="mt-2 text-[10px] text-slate-500 font-medium">
                <i class="fa-solid fa-map-pin text-amber-600 mr-1"></i>${item.municipio}
              </div>

              <div class="mt-2 pt-2 border-t border-slate-100 flex justify-between items-center gap-1.5">
                <button onclick="verDetalleZona('${item.id}')" class="text-[11px] text-emerald-700 hover:underline font-semibold">
                  Ver municipio
                </button>
                <div class="flex items-center gap-1">
                  ${puedeEditarMapa ? `
                    <button onclick="eliminarPoiDeRuta('${item.id}', ${poiIdx})" class="text-[10px] bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 px-2 py-1 rounded font-bold transition" title="Quitar punto de interés del mapa">
                      <i class="fa-solid fa-trash mr-0.5"></i> Quitar
                    </button>
                  ` : ''}
                  <a href="https://www.google.com/maps/dir/?api=1&destination=${poi.coords[0]},${poi.coords[1]}" target="_blank" class="text-[10px] bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded text-slate-700 transition" title="Ruta en Google Maps">
                    <i class="fa-solid fa-diamond-turn-right text-emerald-600"></i> Ruta
                  </a>
                </div>
              </div>
            </div>
          </div>
        `;
        const poiMarker = L.marker(poi.coords, { icon: crearIconoPoi(poi) }).bindPopup(poiPopup, { maxWidth: 260 });
        poiLayer.addLayer(poiMarker);
      });
    }
  });

  if (bounds.length > 0 && !currentUserCoords) {
    mapInstance.fitBounds(bounds, { padding: [35, 35], maxZoom: 11 });
  }
}

/**
 * Solicitar ubicación GPS del usuario mediante Geolocation API
 */
function solicitarUbicacionGPS() {
  const statusEl = document.getElementById('gps-status-msg');
  if (statusEl) {
    statusEl.innerHTML = '<span class="inline-flex items-center text-blue-700 text-xs"><i class="fa-solid fa-spinner fa-spin mr-1.5"></i> Conectando con tu GPS...</span>';
  }

  if (!navigator.geolocation) {
    if (statusEl) {
      statusEl.innerHTML = '<span class="text-rose-600 text-xs"><i class="fa-solid fa-triangle-exclamation mr-1"></i> Tu navegador no soporta geolocalización.</span>';
    }
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      currentUserCoords = [lat, lng];

      // Marcador del usuario
      if (userLocationMarker) {
        userLocationMarker.setLatLng(currentUserCoords);
      } else {
        userLocationMarker = L.marker(currentUserCoords, { icon: icons.user, zIndexOffset: 1000 })
          .bindPopup(`
            <div class="text-xs p-2 min-w-[180px]">
              <strong class="text-blue-700 block font-bold text-sm mb-1">📍 ¡Aquí estás tú!</strong>
              <span class="text-slate-500 block">Lat: ${lat.toFixed(4)}, Lon: ${lng.toFixed(4)}</span>
              <p class="text-slate-700 mt-1.5 leading-snug">Distancias y tiempos de viaje calculados desde este punto.</p>
            </div>
          `);
        userLocationMarker.addTo(mapInstance);
      }

      userLocationMarker.openPopup();
      mapInstance.setView(currentUserCoords, 10);

      if (statusEl) {
        statusEl.innerHTML = `<span class="text-emerald-700 text-xs font-semibold"><i class="fa-solid fa-circle-check mr-1"></i> GPS activado. Distancias actualizadas en todo el sistema.</span>`;
      }

      // Re-renderizar marcadores para incluir distancias en vivo
      renderMapMarkers(cochabambaTurismoData);

      // Actualizar tarjetas en la lista
      if (typeof window.actualizarDistanciasEnInterfaz === 'function') {
        window.actualizarDistanciasEnInterfaz();
      }
    },
    (error) => {
      console.warn("Error GPS:", error);
      let mensaje = "No se pudo obtener la ubicación.";
      if (error.code === error.PERMISSION_DENIED) {
        mensaje = "Permiso de GPS denegado. Actívalo en la barra de tu navegador.";
      } else if (error.code === error.POSITION_UNAVAILABLE) {
        mensaje = "Señal GPS no disponible actualmente.";
      }
      if (statusEl) {
        statusEl.innerHTML = `<span class="text-amber-700 text-xs"><i class="fa-solid fa-circle-info mr-1"></i> ${mensaje}</span>`;
      }
    },
    {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0
    }
  );
}

/**
 * Fórmula de Haversine para calcular distancia ortodrómica en km entre dos coordenadas
 */
function calcularDistanciaHaversine(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radio de la Tierra en km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Estima tiempo promedio de viaje en automóvil según la distancia y orografía valluna/montañosa
 */
function estimarTiempoViaje(distanciaKm) {
  if (distanciaKm < 15) {
    const minutos = Math.round((distanciaKm / 35) * 60) + 10;
    return `${minutos} min`;
  } else if (distanciaKm < 60) {
    const minutos = Math.round((distanciaKm / 45) * 60);
    return `${minutos} min`;
  } else {
    // Rutas interprovinciales de montaña
    const horasDecimal = distanciaKm / 40;
    const horas = Math.floor(horasDecimal);
    const minutos = Math.round((horasDecimal - horas) * 60);
    return `${horas} h ${minutos > 0 ? minutos + ' min' : ''}`;
  }
}

/**
 * Enfocar mapa en una coordenada específica
 */
function enfocarLugarEnMapa(coords, zoom = 13) {
  if (!mapInstance) return;
  mapInstance.flyTo(coords, zoom, {
    animate: true,
    duration: 1.2
  });

  // Abrir popup del marcador más cercano
  let encontrado = false;
  poiLayer.eachLayer(layer => {
    const pos = layer.getLatLng();
    if (Math.abs(pos.lat - coords[0]) < 0.005 && Math.abs(pos.lng - coords[1]) < 0.005) {
      layer.openPopup();
      encontrado = true;
    }
  });

  if (!encontrado) {
    markersLayer.eachLayer(layer => {
      const pos = layer.getLatLng();
      if (Math.abs(pos.lat - coords[0]) < 0.005 && Math.abs(pos.lng - coords[1]) < 0.005) {
        layer.openPopup();
      }
    });
  }

  // Desplazamiento suave hacia el mapa
  const mapSection = document.getElementById('seccion-mapa');
  if (mapSection) {
    mapSection.scrollIntoView({ behavior: 'smooth' });
  }
}
