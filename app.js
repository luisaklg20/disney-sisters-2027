/* Disney Sisters Adventure 2027 — interfaz. Datos en data.js, cálculo en engine.js. */
(function () {
'use strict';
var $ = function (id) { return document.getElementById(id); };
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
var byId = {}; POIS.forEach(function (p) { byId[p.id] = p; });
var KIND = { ride: 'Atracción', food: 'Comida', photo: 'Foto', show: 'Espectáculo', rest: 'Descanso', wc: 'Baño', char: 'Personajes' };
var PARK = { dl: 'Disneyland Park', dca: 'Disney California Adventure', out: 'Fuera de los parques' };
var FLAG = { o: 'Oscuridad', c: 'Caídas', b: 'Movimientos bruscos', a: 'Agua', s: 'Sonidos fuertes', g: 'Giros', v: 'Alturas' };
var TIER = { 1: 'Imprescindible', 2: 'Recomendada', 3: 'Opcional' };
var KEY = 'dsa2027';

/* ---------- Estado (se guarda solo en este dispositivo) ---------- */
var DEF = { v: 1, plan: 'con', trip: 'dic', day: 1, me: 0, names: ['Hermana 1', 'Hermana 2', 'Hermana 3'], done: {}, skipped: {}, waits: {}, favs: [[], [], []],
  order: {}, meet: 'ph_castle', checkins: {}, share: false, mode: 'plan', filters: { route: 1 }, alerted: {} };
var S = JSON.parse(JSON.stringify(DEF));
function load(extra) {
  try { var raw = localStorage.getItem(KEY); if (raw) Object.assign(S, JSON.parse(raw)); } catch (e) {}
  if (extra && extra.v) Object.assign(S, extra);
  ['done', 'skipped', 'waits', 'order', 'checkins', 'filters', 'alerted'].forEach(function (k) { if (!S[k] || typeof S[k] !== 'object') S[k] = {}; });
  if (!Array.isArray(S.llr)) S.llr = [];
  if (!Array.isArray(S.favs) || S.favs.length !== 3) S.favs = [[], [], []];
  if (!Array.isArray(S.names) || S.names.length !== 3) S.names = DEF.names.slice();
  if (!STRAT[S.plan]) S.plan = 'con';
  if (S.tv !== 2) { S.trip = 'dic'; S.tv = 2; } // 22 dic: el viaje pasó al 28 y 29; actualiza los teléfonos que ya la habían abierto
  if (S.uv !== 3) { S.filters = { route: 1 }; S.uv = 3; } // mapa más limpio: solo la ruta, lo demás se activa con los botones
  var t = nowLA().date; // el día de la visita, abre solo en el día que toca
  Object.keys(TRIPS).forEach(function (k) { TRIPS[k].days.forEach(function (x, i) { if (x.date === t) { S.trip = k; S.day = i + 1; } }); });
  applyTrip();
}
/* Ajusta fecha, horario y cierres a la opción de fechas y al día elegidos */
function applyTrip() {
  if (!TRIPS[S.trip]) S.trip = 'dic';
  if (S.day !== 1 && S.day !== 2) S.day = 1;
  var T = TRIPS[S.trip], D = T.days[S.day - 1];
  TRIP.date = D.date; TRIP.p = D.p; TRIP.label = D.label; TRIP.wm = T.wm; TRIP.hours = {};
  T.days.forEach(function (x) { TRIP.hours[x.p] = x.hours; });
  POIS.forEach(function (p) {
    if (!p.cl) return;
    var x = T.days.filter(function (q) { return q.p === p.p; })[0].date;
    p.st = x >= p.cl[0] && x <= p.cl[1] ? 'x' : '';
  });
}
/* Punto de encuentro: si el elegido está en el otro parque, usa uno del parque del día */
function meetId() { var m = byId[S.meet]; return m && m.p === TRIP.p ? S.meet : (TRIP.p === 'dca' ? 'ph_bvtree' : 'ph_castle'); }
function planKey(d) { return S.plan + (d || S.day); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

/* ---------- Hora del parque ---------- */
function nowLA() {
  try {
    var f = new Intl.DateTimeFormat('en-CA', { timeZone: TRIP.tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()), o = {};
    f.forEach(function (x) { o[x.type] = x.value; });
    return { date: o.year + '-' + o.month + '-' + o.day, min: (+o.hour % 24) * 60 + +o.minute };
  } catch (e) { var d = new Date(); return { date: d.toISOString().slice(0, 10), min: d.getHours() * 60 + d.getMinutes() }; }
}
function isTripDay() { return nowLA().date === TRIP.date; }
function daysLeft() { var a = new Date(nowLA().date + 'T00:00:00Z'), b = new Date(TRIPS[S.trip].days[0].date + 'T00:00:00Z'); return Math.round((b - a) / 864e5); }

/* ---------- Plan ---------- */
function stops(d) {
  var base = PLANS[planKey(d)], ord = S.order[planKey(d)];
  if (!ord) return base;
  var map = {}; base.forEach(function (s) { map[s[0]] = s; });
  var out = ord.filter(function (id) { return map[id]; }).map(function (id) { return map[id]; });
  base.forEach(function (s) { if (ord.indexOf(s[0]) < 0) out.push(s); });
  return out;
}
function myPlace() {
  if (gps) return gps;
  var c = S.checkins[S.me];
  if (c && byId[c.poi]) return byId[c.poi];
  var last = null; stops().forEach(function (s) { if (S.done[s[0]]) last = byId[s[0]]; });
  return last;
}
function ctx() {
  var live = S.mode === 'now';
  return { byId: byId, start: live ? nowLA().min : 480, from: live ? myPlace() : null, done: S.done, skipped: S.skipped, waits: S.waits, hours: TRIP.hours, wm: TRIP.wm, live: live };
}
function rows() { return Engine.schedule(stops(), ctx()); }
function nextRow() { var r = rows(); for (var i = 0; i < r.length; i++) if (!r[i].done && !r[i].skipped && !r[i].missed) return r[i]; return null; }
function routeNum() { var m = {}, n = 0; stops().forEach(function (s) { n++; m[s[0]] = n; }); return m; }

/* ---------- Mapa real (Leaflet + OpenStreetMap) ---------- */
var map = $('map'), LM = null, layMarks, layExtra, gps = null, gpsWatch = null, gpsDot = null, gpsRing = null;
function buildMap() {
  LM = L.map(map, { zoomControl: false, maxZoom: 21, zoomSnap: 0.5 }); LM.attributionControl.setPrefix(false);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxNativeZoom: 19, maxZoom: 21, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(LM);
  layMarks = L.layerGroup().addTo(LM); layExtra = L.layerGroup().addTo(LM);
  LM.on('zoomend', zc); LM.on('click', function () { closeSheet(); });
  $('zIn').onclick = function () { LM.zoomIn(); }; $('zOut').onclick = function () { LM.zoomOut(); }; $('zFit').onclick = fit; $('zGps').onclick = toggleGps;
  fit(); drawMarks();
}
function zc() { var z = LM.getZoom(); map.classList.toggle('z2', z >= 17); map.classList.toggle('z3', z >= 18.5); }
function apply() { if (LM) LM.invalidateSize(); }
function fit(ids) {
  var list = (Array.isArray(ids) ? ids : POIS.map(function (p) { return p.id; })).map(function (i) { return [byId[i].lat, byId[i].lng]; });
  LM.invalidateSize(); LM.fitBounds(L.latLngBounds(list), { paddingTopLeft: [24, 104], paddingBottomRight: [24, 104] }); zc();
}
function centerOn(id) { var p = byId[id]; if (!p || !LM) return; LM.setView([p.lat, p.lng], Math.max(LM.getZoom(), 18), { animate: false }); LM.panBy([0, map.clientHeight * 0.16], { animate: false }); zc(); }
function visible(p, num) { if (S.filters.route && num[p.id]) return true; return p.p === 'out' || !!S.filters[p.k]; }
function drawMarks() {
  if (!LM) return;
  layMarks.clearLayers(); layExtra.clearLayers();
  var num = routeNum(), seen = {};
  var list = POIS.filter(function (p) { return visible(p, num); });
  list.sort(function (a, b) { return (num[a.id] ? 1 : 0) - (num[b.id] ? 1 : 0); });
  list.forEach(function (p) {
    var inR = S.filters.route && num[p.id], key = p.lat.toFixed(5) + ',' + p.lng.toFixed(5), off = seen[key] || 0; seen[key] = off + 1;
    var sz = inR ? 26 : 15, cls = 'mk m-' + p.k + (inR ? ' rt' : '') + (S.done[p.id] ? ' done' : '') + (p.st === 'x' || S.skipped[p.id] ? ' off' : '');
    var name = p.n.length > 30 ? p.n.slice(0, 29) + '…' : p.n;
    var ic = L.divIcon({ className: 'mkw', html: '<div class="' + cls + '" style="width:' + sz + 'px;height:' + sz + 'px">' + (inR ? (S.done[p.id] ? '✓' : num[p.id]) : '') + '</div><span class="lb">' + esc(name) + '</span>', iconSize: [sz, sz], iconAnchor: [sz / 2 - off * 9, sz / 2 + off * 9] });
    L.marker([p.lat, p.lng], { icon: ic, zIndexOffset: inR ? 500 : 0, title: p.n }).on('click', function (e) { L.DomEvent.stopPropagation(e); openSheet(p.id); }).addTo(layMarks);
  });
  if (S.filters.route) {
    var ll = []; stops().forEach(function (s) { if (!S.skipped[s[0]]) ll.push([byId[s[0]].lat, byId[s[0]].lng]); });
    L.polyline(ll, { color: '#a67c1c', weight: 3, dashArray: '2 8', interactive: false }).addTo(layExtra);
  }
  if (byId[meetId()]) L.marker([byId[meetId()].lat, byId[meetId()].lng], { interactive: false, zIndexOffset: 800, icon: L.divIcon({ className: 'mkw', html: '<div class="star">★</div>', iconSize: [22, 22], iconAnchor: [26, 26] }) }).addTo(layExtra);
  [0, 1, 2].forEach(function (i) {
    var g = S.live && S.live[i]; if (!g || i === S.me) return;
    L.marker([g.lat, g.lng], { interactive: false, zIndexOffset: 950, icon: L.divIcon({ className: 'mkw', html: '<div class="sis live' + (Date.now() - g.at > 9e5 ? ' old' : '') + '">' + esc((S.names[i] || '?').trim().charAt(0).toUpperCase()) + '</div>', iconSize: [26, 26], iconAnchor: [13, 13] }) }).addTo(layExtra);
  });
  [0, 1, 2].forEach(function (i) {
    var c = S.checkins[i]; if (!c || !byId[c.poi]) return;
    L.marker([byId[c.poi].lat, byId[c.poi].lng], { interactive: false, zIndexOffset: 900, icon: L.divIcon({ className: 'mkw', html: '<div class="sis">' + esc((S.names[i] || '?').trim().charAt(0).toUpperCase()) + '</div>', iconSize: [22, 22], iconAnchor: [-4 - i * 6, 28 + i * 4] }) }).addTo(layExtra);
  });
}
function toggleGps() {
  if (!navigator.geolocation) return toast('Este navegador no ofrece ubicación.');
  if (gpsWatch != null) { navigator.geolocation.clearWatch(gpsWatch); gpsWatch = null; gps = null; if (gpsDot) { LM.removeLayer(gpsDot); LM.removeLayer(gpsRing); gpsDot = gpsRing = null; } $('zGps').classList.remove('on'); if (S.shareGps) { S.shareGps = false; Sync.locOff(); save(); drawFavs(); } tick(); return toast('GPS apagado.'); }
  toast('Buscando tu ubicación…');
  gpsWatch = navigator.geolocation.watchPosition(function (pos) {
    var first = !gps, ll = [pos.coords.latitude, pos.coords.longitude];
    gps = { id: '_gps', n: 'tu ubicación', lat: ll[0], lng: ll[1], p: ll[0] > 33.8092 ? 'dl' : 'dca' };
    if (!gpsDot) { gpsRing = L.circle(ll, { radius: pos.coords.accuracy || 20, color: '#2a7fff', weight: 1, fillOpacity: 0.12, interactive: false }).addTo(LM); gpsDot = L.circleMarker(ll, { radius: 8, color: '#fff', weight: 3, fillColor: '#2a7fff', fillOpacity: 1, interactive: false }).addTo(LM); }
    else { gpsDot.setLatLng(ll); gpsRing.setLatLng(ll); gpsRing.setRadius(pos.coords.accuracy || 20); }
    $('zGps').classList.add('on');
    if (first) { LM.setView(ll, Math.max(LM.getZoom(), 17)); zc(); }
    Sync.loc(gps);
  }, function () { gpsWatch = null; $('zGps').classList.remove('on'); toast('No pude leer tu ubicación. Revisa el permiso de ubicación del navegador.'); }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
}
var CHIPS = [['route', 'Ruta'], ['ride', 'Atracciones'], ['photo', 'Fotos'], ['show', 'Shows'], ['food', 'Comida'], ['char', 'Personajes'], ['rest', 'Descanso'], ['wc', 'Baños']];
function drawChips() {
  $('mapChips').innerHTML = CHIPS.map(function (c) { return '<button type="button" class="chip' + (S.filters[c[0]] ? ' on' : '') + '" data-f="' + c[0] + '"><i class="b-' + c[0] + '"></i>' + c[1] + '</button>'; }).join('');
}
$('mapChips').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (!b) return; var f = b.dataset.f; S.filters[f] = S.filters[f] ? 0 : 1; save(); drawChips(); drawMarks(); });

/* ---------- Ficha de un punto ---------- */
function dots(n) { var s = ''; for (var i = 1; i <= 5; i++) s += i <= n ? '●' : '<s>●</s>'; return '<span class="dots" aria-label="Intensidad ' + n + ' de 5">' + s + '</span>'; }
function gmaps(p) { return 'https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=' + (p.q ? encodeURIComponent(p.q) : p.lat + ',' + p.lng); }
function photos(p) { return 'https://www.google.com/search?tbm=isch&q=' + encodeURIComponent(p.n + ' ' + PARK[p.p]); }
var sheetId = null;
function openSheet(id) {
  var p = byId[id]; if (!p) return; sheetId = id;
  var num = routeNum()[id], r = null; rows().forEach(function (x) { if (x.id === id) r = x; });
  var fav = S.favs[S.me].indexOf(id) >= 0, h = '';
  h += '<div class="grab"></div><button type="button" class="x" data-a="close" aria-label="Cerrar">✕</button>';
  h += '<h2>' + esc(p.n) + '</h2><div class="meta">' + KIND[p.k] + ' · ' + esc(LANDS[p.l][0]) + ' · ' + PARK[p.p] + '</div>';
  h += '<p style="margin:8px 0">' + esc(p.es) + '</p><div>';
  if (p.st === 'x') h += '<span class="tag x">Cerrada en su fecha</span>';
  if (p.st === 'v') h += '<span class="tag x">Por verificar</span>';
  if (p.t) h += '<span class="tag ' + (p.t === 1 ? 'rose' : '') + '">' + TIER[p.t] + '</span>';
  if (p.ll) h += '<span class="tag gold">Lightning Lane ' + (p.ll === 's' ? 'Single Pass' : 'Multi Pass') + '</span>';
  if (p.nav) h += '<span class="tag">Navidad</span>';
  if (p.ap) h += '<span class="tag">Ubicación aproximada</span>';
  if (p.eco) h += '<span class="tag ok">Económico</span>';
  if (p.fam) h += '<span class="tag gold">Famoso: ' + esc(p.fam) + '</span>';
  h += '</div>';
  if (p.k === 'ride') {
    h += '<div class="kv"><div>Espera típica<b>' + (p.w ? Math.round(p.w * TRIP.wm) + ' min' : 'Sin fila') + '</b></div><div>Duración<b>' + p.d + ' min</b></div><div>Altura mínima<b>' + (p.h ? p.h + '″ (' + Math.round(p.h * 2.54) + ' cm)' : 'Ninguna') + '</b></div></div>';
    h += '<div>Intensidad ' + dots(p.i) + '</div>';
    h += '<div style="margin-top:6px">' + (p.f ? p.f.split('').map(function (c) { return '<span class="tag">' + FLAG[c] + '</span>'; }).join('') : '<span class="tag ok">Sin oscuridad, caídas ni ruidos fuertes</span>') + '</div>';
    h += '<div class="small" style="margin-top:6px">Espera, duración e intensidad son estimaciones para las fechas elegidas.</div>';
  }
  if (p.k === 'show' && p.times) h += '<div class="kv"><div>Horarios<b>' + p.times.map(Engine.fmt).join(' · ') + '</b></div><div>Duración<b>' + p.d + ' min</b></div><div>Fuente<b>' + ({ o: 'Sitio oficial', t: 'Guías de terceros', v: 'Por confirmar' }[p.conf] || 'Por confirmar') + '</b></div></div>';
  if (p.k === 'food') h += '<div class="meta" style="margin-top:6px">Precio estimado: ' + p.pt || ['', 'snack, menos de $10', 'plato de $13 a $20', 'más de $20'][p.pr] + ' por persona.</div>';
  if (p.note) h += '<p class="note"><b>Nota:</b> ' + esc(p.note) + '</p>';
  if (r && !r.done && !r.skipped && r.arrive != null) h += '<p class="note"><b>Parada ' + num + ' del plan.</b> Llegada prevista ' + Engine.fmt(r.arrive) + (r.o.fx != null ? ', empieza ' + Engine.fmt(r.o.fx) : ', saldrían ' + Engine.fmt(r.end)) + '. ' + (r.walk ? r.walk + ' min caminando desde la parada anterior.' : '') + '</p>';
  if (r && r.o.nt) h += '<p class="note">' + esc(r.o.nt) + '</p>';
  h += '<div class="acts">';
  if (p.k === 'ride' || num) h += '<button type="button" class="btn ' + (S.done[id] ? '' : 'pri') + '" data-a="done">' + (S.done[id] ? 'Quitar marca de hecha' : '✓ Marcar como hecha') + '</button>';
  h += '<button type="button" class="btn" data-a="fav">' + (fav ? '♥ En mis favoritos' : '♡ Favorito') + '</button>';
  h += '<button type="button" class="btn" data-a="here">Estoy aquí</button>';
  if ($('v-mapa').className.indexOf('on') < 0) h += '<button type="button" class="btn" data-a="map">Ver en el mapa</button>';
  h += '</div><div class="acts"><a class="btn" href="' + gmaps(p) + '" target="_blank" rel="noopener">Cómo llegar a pie (Google Maps)</a><a class="btn" href="' + photos(p) + '" target="_blank" rel="noopener">Ver fotos</a></div>';
  if (p.k === 'ride' && p.st !== 'x') {
    h += '<div class="field"><label for="waitIn">Espera que marca la app oficial:</label><input id="waitIn" type="number" inputmode="numeric" min="0" max="300" placeholder="min" value="' + (S.waits[id] != null ? S.waits[id] : '') + '"><button type="button" class="btn sm" data-a="wait">Guardar</button>' + (S.waits[id] != null ? '<button type="button" class="btn sm" data-a="nowait">Borrar</button>' : '') + '</div>';
    if (num && !S.done[id]) h += '<div class="acts"><button type="button" class="btn sm" data-a="skip">' + (S.skipped[id] ? 'Recuperar en el plan' : 'Saltar') + '</button><button type="button" class="btn sm" data-a="later">Dejar para después</button></div>';
  }
  if (p.alt && p.alt.length) h += '<div style="margin-top:10px"><b>Si está cerrada o con mucha fila:</b><div class="acts">' + p.alt.map(function (a) { return byId[a] ? '<button type="button" class="btn sm" data-o="' + a + '">' + esc(byId[a].n) + '</button>' : ''; }).join('') + '</div></div>';
  var near = POIS.filter(function (q) { return q.id !== id && Engine.dist(p, q) < 14; });
  if (near.length) h += '<div style="margin-top:10px"><b>En el mismo lugar:</b><div class="acts">' + near.map(function (q) { return '<button type="button" class="btn sm" data-o="' + q.id + '">' + esc(q.n) + '</button>'; }).join('') + '</div></div>';
  var el = $('sheet'); el.innerHTML = h; el.classList.add('on'); el.scrollTop = 0;
}
function closeSheet() { $('sheet').classList.remove('on'); sheetId = null; }
$('sheet').addEventListener('click', function (e) {
  var o = e.target.closest('[data-o]'); if (o) { openSheet(o.dataset.o); if ($('v-mapa').classList.contains('on')) centerOn(o.dataset.o); return; }
  var b = e.target.closest('[data-a]'); if (!b) return; var a = b.dataset.a, id = sheetId;
  if (a === 'close') return closeSheet();
  if (a === 'done') setDone(id, !S.done[id]);
  if (a === 'fav') toggleFav(id);
  if (a === 'here') checkIn(id);
  if (a === 'map') { go('mapa'); centerOn(id); }
  if (a === 'wait') { var v = parseInt($('waitIn').value, 10); if (v >= 0 && v <= 300) { S.waits[id] = v; changed('waits'); waitAdvice(id, v); } }
  if (a === 'nowait') { delete S.waits[id]; changed('waits'); }
  if (a === 'skip') { if (S.skipped[id]) delete S.skipped[id]; else S.skipped[id] = 1; changed('skipped'); toast(S.skipped[id] ? 'La pasé a Pendientes y recalculé las horas.' : 'De vuelta en el plan.'); }
  if (a === 'later') moveLater(id);
  if (sheetId) openSheet(sheetId);
});
function waitAdvice(id, v) {
  var p = byId[id], base = p.w || 20;
  if (v >= Math.max(60, base * 1.5) && p.alt) toast('Fila larga. Prueben ' + byId[p.alt[0]].n + ' y vuelvan luego, o toquen «Dejar para después».');
  else toast('Guardado. Recalculé las horas del itinerario.');
}
function moveLater(id) {
  var list = stops().map(function (s) { return s[0]; }), i = list.indexOf(id); if (i < 0) return;
  var park = byId[id].p, j = i;
  for (var k = i + 1; k < list.length; k++) if (byId[list[k]].p === park) j = k;
  list.splice(i, 1); list.splice(j, 0, id); S.order[planKey()] = list; changed('order');
  toast('La moví al final de ' + PARK[park] + '.');
}
function setDone(id, v) {
  if (v) { S.done[id] = { by: S.me, at: Date.now() }; delete S.skipped[id]; } else delete S.done[id];
  changed('done', id);
  if (v) { var n = nextRow(); toast(n ? '¡Hecha! Siguiente: ' + n.poi.n : '¡Completaron el plan de este día!'); }
}
function toggleFav(id) { var f = S.favs[S.me], i = f.indexOf(id); if (i >= 0) f.splice(i, 1); else f.push(id); changed('favs'); }
function checkIn(id) { S.checkins[S.me] = { poi: id, at: Date.now() }; changed('checkins'); toast(Sync.code() ? 'Avisé al grupo dónde estás.' : 'Anotado en este teléfono.'); }

/* ---------- Avisos ---------- */
var toastT = 0;
function toast(msg) { var t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 3600); }
function tick() {
  var d = isTripDay() ? 0 : daysLeft(), cd = $('countdown'), al = $('alert'), now = nowLA();
  cd.textContent = d > 1 ? 'Faltan ' + d + ' días' : d === 1 ? '¡Es mañana!' : d === 0 ? '¡Hoy es el día!' : TRIPS[S.trip].name;
  var msg = '';
  if (isTripDay()) {
    var best = null;
    POIS.forEach(function (p) { if (p.k !== 'show' || !p.times || p.p !== TRIP.p) return; p.times.forEach(function (t) { var left = t - now.min; if (left >= -5 && left <= 60 && (!best || left < best.left)) best = { p: p, t: t, left: left }; }); });
    (AVISOS[S.day] || []).forEach(function (v) { var left = v[0] - now.min; if (left >= -5 && left <= 20 && (!best || left < best.left)) best = { p: { id: 'av', n: v[1] }, t: v[0], left: left, av: 1 }; });
    S.llr.forEach(function (x) { if (x.date !== TRIP.date || !byId[x.id]) return; [[llNext(x), 'Ya pueden reservar otro Lightning Lane (confirmen el contador de la app)'], [x.a - 15, 'Salgan hacia ' + byId[x.id].n + ': su franja empieza a las ' + Engine.fmt(x.a)], [x.b - 15, 'La franja de ' + byId[x.id].n + ' vence a las ' + Engine.fmt(x.b)]].forEach(function (v) { var left = v[0] - now.min; if (left >= -5 && left <= 15 && (!best || left < best.left)) best = { p: { id: 'll' + x.id, n: v[1] }, t: v[0], left: left, av: 1 }; }); });
    if (best && best.av) {
      msg = Engine.fmt(best.t) + ' · ' + best.p.n;
      var k2 = TRIP.date + best.p.id + best.t;
      if (!S.alerted[k2] && best.left <= 5) { S.alerted[k2] = 1; save(); toast('Aviso: ' + best.p.n); }
    } else if (best) {
      msg = best.left > 0 ? best.p.n + ' empieza en ' + best.left + ' min (' + Engine.fmt(best.t) + ').' : best.p.n + ' está empezando.';
      var key = TRIP.date + best.p.id + best.t + (best.left <= 15 ? 'b' : 'a');
      if (!S.alerted[key] && (best.left <= 45)) { S.alerted[key] = 1; save(); toast('Recordatorio: ' + msg); }
    }
  } else if (d > 0) msg = (d === 1 ? '¡Es mañana! ' : 'Faltan ' + d + ' días. ') + 'Horarios y cierres revisados el 22 de diciembre de 2026. Confírmenlos en la app oficial la mañana de la visita.';
  al.textContent = msg;
  var n = nextRow(); $('nextSub').textContent = n ? 'Día ' + S.day + ' · Siguiente: ' + n.poi.n : 'Plan del día completado';
}

/* ---------- Vistas ---------- */
function badge(p, txt) { return '<div class="badge b-' + p.k + '">' + txt + '</div>'; }
function tripPicker() { return '<div class="seg" role="group" aria-label="Fechas">' + Object.keys(TRIPS).map(function (k) { return '<button type="button" data-trip="' + k + '" class="' + (S.trip === k ? 'on' : '') + '">' + TRIPS[k].name + '</button>'; }).join('') + '</div>'; }
function dayPicker() { return '<div class="seg" role="group" aria-label="Día">' + TRIPS[S.trip].days.map(function (x, i) { return '<button type="button" data-day="' + (i + 1) + '" class="' + (S.day === i + 1 ? 'on' : '') + '">Día ' + (i + 1) + ' · ' + (x.p === 'dl' ? 'Disneyland' : 'California Adv.') + '<br><span style="font-weight:400;font-size:12px">' + x.label + '</span></button>'; }).join('') + '</div>'; }
function llNext(x) { return Math.max(x.at, TRIP.hours[TRIP.p][0]) + 120; }
function hm(v) { var m = /^(\d{1,2}):(\d{2})$/.exec(v || ''); return m ? +m[1] * 60 + +m[2] : null; }
function avisosCard() {
  var now = nowLA().min, live = isTripDay();
  return fold('avisos', 'Avisos del día', '<ul class="plain" style="margin-top:0">' + (AVISOS[S.day] || []).map(function (v) {
    return '<li' + (live && v[0] < now - 10 ? ' style="opacity:.45"' : '') + '><b>' + Engine.fmt(v[0]) + '</b> ' + (v[2] ? '<span class="tag">Opcional</span>' : '') + esc(v[1]) + '</li>'; }).join('') +
    '</ul><p class="small" style="margin:6px 0 0">Esta página solo avisa mientras está abierta. Para que suene el teléfono, usen el calendario o las alarmas.</p>', false);
}
function llCard() {
  var rides = POIS.filter(function (p) { return p.k === 'ride' && p.p === TRIP.p && p.ll === 'm' && p.st !== 'x'; }), mine = S.llr.filter(function (x) { return x.date === TRIP.date && byId[x.id]; }), from = myPlace();
  var h = '<p class="small" style="margin:0 0 6px">Anota cada reserva tal como sale en la app de Disneyland. Aquí no se reserva nada.</p>';
  mine.forEach(function (x) {
    var p = byId[x.id], wk = from ? Engine.walk(from, p) : 12;
    h += '<div style="border-top:1px solid var(--line);padding:8px 0"><b>' + esc(p.n) + '</b><div class="meta">Franja ' + Engine.fmt(x.a) + ' a ' + Engine.fmt(x.b) + ' · reservada ' + Engine.fmt(x.at) + '</div><ul class="plain">' +
      '<li>Salgan hacia allá a las <b>' + Engine.fmt(x.a - wk - 5) + '</b> (' + wk + ' min a pie' + (from ? ' desde ' + esc(from.n) : ', estimado') + ').</li>' +
      '<li>Siguiente reserva: al escanear esta, o a las <b>' + Engine.fmt(llNext(x)) + '</b>, lo que pase primero. Manda el contador de la app.</li>' +
      '<li>Vence a las ' + Engine.fmt(x.b) + '; alarma de respaldo a las <b>' + Engine.fmt(x.b - 15) + '</b></li></ul>' +
      '<div class="acts"><button type="button" class="btn sm pri" data-llok="' + x.id + '">Ya la usamos</button><button type="button" class="btn sm" data-lldel="' + x.id + '">Borrar</button></div></div>';
  });
  h += '<div class="field"><label for="llSel">Atracción</label><select id="llSel">' + rides.map(function (p) { return '<option value="' + p.id + '">' + esc(p.n) + '</option>'; }).join('') + '</select></div>' +
    '<div class="field"><label for="llAt">Reservé a las</label><input type="time" id="llAt"></div>' +
    '<div class="field"><label for="llA">Franja de</label><input type="time" id="llA"><label for="llB">a</label><input type="time" id="llB"><button type="button" class="btn sm pri" data-act="lladd">Guardar</button></div>';
  return fold('ll', 'Mis reservas de Lightning Lane' + (mine.length ? ' (' + mine.length + ')' : ''), h, mine.length > 0);
}
var OPEN = {};
function fold(k, title, body, def) { var o = OPEN[k] == null ? !!def : OPEN[k]; return '<details class="card" data-k="' + k + '"' + (o ? ' open' : '') + '><summary style="font-weight:600;cursor:pointer">' + title + '</summary><div style="margin-top:8px">' + body + '</div></details>'; }
function drawPlan() {
  var R = rows(), num = routeNum(), h = '', live = S.mode === 'now', nx = null;
  R.forEach(function (r) { if (!nx && !r.done && !r.skipped && !r.missed) nx = r; });
  h += '<h2 class="h2">Tu día</h2>' + dayPicker();
  if (nx) {
    var p = nx.poi, lx = S.llr.filter(function (x) { return x.id === nx.id && x.date === TRIP.date; })[0], m = [];
    if (nx.walk) m.push(nx.walk + ' min a pie');
    if (p.k === 'ride') m.push('fila de unos ' + nx.wait + ' min');
    h += '<div class="hero"><div class="lbl">' + (isTripDay() ? 'Ahora toca' : 'Primera parada') + ' · ' + Engine.fmt(nx.o.fx != null ? nx.o.fx : nx.arrive) + '</div><h3>' + esc(p.n) + '</h3>' +
      (m.length ? '<div class="hm">' + m.join(' · ') + '</div>' : '') +
      (nx.o.ll ? '<div class="hm"><b>' + (lx ? 'Tu reserva: ' + Engine.fmt(lx.a) + ' a ' + Engine.fmt(lx.b) : 'Con Lightning Lane') + '</b></div>' : '') +
      (nx.o.nt ? '<p>' + esc(nx.o.nt) + '</p>' : '') +
      '<div class="acts"><button type="button" class="hb pri" data-done="' + nx.id + '">✓ Hecha</button><button type="button" class="hb" data-act="next">Ver en el mapa</button><button type="button" class="hb" data-skip="' + nx.id + '">Saltar</button></div></div>';
  } else h += '<div class="hero"><h3>¡Plan del día completado!</h3></div>';
  h += '<div class="parkhead">' + PARK[TRIP.p] + '<span>' + Engine.fmt(TRIP.hours[TRIP.p][0]) + ' a ' + Engine.fmt(TRIP.hours[TRIP.p][1]) + '</span></div>';
  R.forEach(function (r) {
    var p = r.poi, t = r.done ? 'Hecha' : r.skipped ? 'Saltada' : r.missed ? 'Ya pasó' : Engine.fmt(r.o.fx != null ? r.o.fx : r.arrive);
    h += '<div class="srow' + (r.done || r.skipped || r.missed ? ' off' : '') + (nx && r.id === nx.id ? ' cur' : '') + (r.late ? ' late' : '') + '">' + badge(p, r.done ? '✓' : num[r.id]) +
      '<button type="button" class="sb" data-open="' + r.id + '"><span class="tm">' + t + (r.o.fx != null && !r.done ? ' · hora fija' : '') + '</span><b>' + esc(p.n) + '</b>' +
      (r.late ? '<span class="warn">Llegarían ' + (-r.slack) + ' min tarde</span>' : '') + '</button>' +
      (r.skipped ? '<button type="button" class="ck" data-skip="' + r.id + '" aria-label="Recuperar">↩</button>' : '<button type="button" class="ck' + (r.done ? ' on' : '') + '" data-done="' + r.id + '" aria-label="' + (r.done ? 'Desmarcar' : 'Marcar como hecha') + '">✓</button>') + '</div>';
  });
  h += '<p class="small" style="margin:6px 0 14px">Toca una parada para ver detalles. Las horas son estimadas y se ajustan solas.</p>';
  h += avisosCard() + (S.plan === 'con' ? llCard() : '');
  var prog = '<div class="prog">' + ['dca', 'dl'].map(function (pk) {
    var all = stops(pk === 'dca' ? 1 : 2).filter(function (s) { return byId[s[0]].k === 'ride'; }), dn = all.filter(function (s) { return S.done[s[0]]; }).length, pc = all.length ? Math.round(dn / all.length * 100) : 0;
    return '<div class="card"><div class="small">' + (pk === 'dl' ? 'Disneyland' : 'California Adventure') + '</div><b>' + pc + '%</b> <span class="small">' + dn + ' de ' + all.length + '</span><div class="bar"><i style="width:' + pc + '%"></i></div></div>';
  }).join('') + '</div>';
  h += fold('mas', 'Más opciones', prog +
    '<div class="row2"><button type="button" class="btn" data-act="fit">Reorganizar si no llegamos</button><button type="button" class="btn" data-act="reset">Orden original</button></div>' +
    '<div class="seg" role="group" aria-label="Hora de inicio"><button type="button" data-mode="plan" class="' + (!live ? 'on' : '') + '">Plan desde las 8:00 a. m.</button><button type="button" data-mode="now" class="' + (live ? 'on' : '') + '">Recalcular desde ahora</button></div>' +
    '<div class="seg" role="group" aria-label="Estrategia"><button type="button" data-plan="sin" class="' + (S.plan === 'sin' ? 'on' : '') + '">Sin Lightning Lane</button><button type="button" data-plan="con" class="' + (S.plan === 'con' ? 'on' : '') + '">Con Lightning Lane</button></div>' +
    tripPicker() + '<p class="small" style="margin:0">' + esc(TRIPS[S.trip].crowd) + '</p>');
  var extra = POIS.filter(function (p) { return p.k === 'ride' && p.p === TRIP.p && p.t <= 2 && !num[p.id] && p.st !== 'x'; });
  if (extra.length) h += fold('extra', 'Si sobra tiempo', extra.map(itemRow).join(''));
  h += fold('tips', 'Consejos', '<ul class="plain">' +
    '<li><b>Entradas:</b> basta una de 2 días con un parque por día (sin Park Hopper). Cada una necesita entrada y además reserva para ese parque y esa fecha.</li>' +
    '<li><b>Lightning Lane Multi Pass:</b> se compra en la app oficial por persona y por día, y se reserva una atracción a la vez. El precio cambia según la fecha y sube en días de mucha gente. En temporada alta las horas se agotan: tomen la que haya y cambien el orden aquí.</li>' +
    '<li><b>Single Pass:</b> Radiator Springs Racers y Rise of the Resistance se pagan aparte. El plan los hace por fila normal.</li>' +
    '<li><b>Sin Lightning Lane:</b> si no alcanza el tiempo, toquen «Reorganizar si no llegamos» y la app aparta primero lo menos importante.</li>' +
    '<li><b>Noches:</b> World of Color es el día 1; fuegos artificiales y Fantasmic!, el día 2. Ya no coinciden.</li>' +
    '<li><b>Fila virtual de World of Color:</b> se abre una sola vez, a las 12:00 p. m., en la app de Disneyland. Es aparte de Lightning Lane.</li>' +
    '<li><b>Fotos:</b> pidan a los fotógrafos de PhotoPass fotos de las tres y guarden el código al salir de las atracciones con foto. Caducan a los 45 días.</li>' +
    '<li><b>Accesibilidad:</b> Disney ofrece el Disability Access Service (DAS) para quienes no pueden esperar en una fila convencional por una discapacidad del desarrollo. Se solicita gratis por videollamada antes de la visita; los requisitos están en el sitio oficial (enlace en Favoritos).</li>' +
    '<li><b>Ruido:</b> los fuegos artificiales y Fantasmic! son muy ruidosos. Unos protectores auditivos ayudan si hay sensibilidad al sonido.</li></ul>');
  $('v-itinerario').innerHTML = h;
}
function itemRow(p) {
  var fav = S.favs[S.me].indexOf(p.id) >= 0, sub = [esc(LANDS[p.l][0])];
  if (p.k === 'ride') { sub.push('fila ~' + Math.round(p.w * TRIP.wm) + ' min'); if (p.h) sub.push(p.h + '″'); }
  if (p.k === 'show' && p.times) sub.push(p.times.map(Engine.fmt).join(' · '));
  if (p.k === 'food') sub.push(['', '$', '$$', '$$$'][p.pr]);
  var tags = '';
  if (p.st === 'x') tags += '<span class="tag x">Cerrada</span>'; if (p.st === 'v') tags += '<span class="tag x">Por verificar</span>';
  if (S.done[p.id]) tags += '<span class="tag ok">Hecha</span>';
  if (p.t) tags += '<span class="tag ' + (p.t === 1 ? 'rose' : '') + '">' + TIER[p.t] + '</span>';
  if (p.k === 'ride') tags += dots(p.i);
  if (p.eco) tags += '<span class="tag ok">Económico</span>'; if (p.fam) tags += '<span class="tag gold">' + esc(p.fam) + '</span>';
  return '<div class="item"><button type="button" data-open="' + p.id + '" style="all:unset;cursor:pointer;display:block"><h3>' + esc(p.n) + '</h3><div class="meta">' + sub.join(' · ') + '</div><div style="margin-top:4px">' + tags + '</div></button><button type="button" class="heart" data-fav="' + p.id + '" aria-label="Favorito">' + (fav ? '♥' : '♡') + '</button></div>';
}
var RF = { cat: 'ride', park: 'all', tier: 0 }, FF = { kind: 'all', park: 'all' };
function chip(attr, val, cur, label) { return '<button type="button" class="chip' + (cur === val ? ' on' : '') + '" data-' + attr + '="' + val + '">' + label + '</button>'; }
function drawRides() {
  var h = '<h2 class="h2">Atracciones y experiencias</h2><p class="sub">Toca cualquier ficha para ver intensidad, avisos, altura mínima y alternativas.</p>';
  h += '<div class="chips" style="margin-bottom:6px">' + [['ride', 'Atracciones'], ['show', 'Espectáculos'], ['char', 'Personajes'], ['photo', 'Fotos'], ['nav', 'Navidad'], ['rest', 'Descanso'], ['wc', 'Baños'], ['shop', 'Tiendas']].map(function (c) { return chip('cat', c[0], RF.cat, c[1]); }).join('') + '</div>';
  h += '<div class="chips" style="margin-bottom:6px">' + chip('park', 'all', RF.park, 'Ambos parques') + chip('park', 'dca', RF.park, 'California Adventure') + chip('park', 'dl', RF.park, 'Disneyland') + '</div>';
  if (RF.cat === 'ride') h += '<div class="chips" style="margin-bottom:10px">' + chip('tier', 0, RF.tier, 'Todas') + chip('tier', 1, RF.tier, 'Imprescindibles') + chip('tier', 2, RF.tier, 'Recomendadas') + chip('tier', 3, RF.tier, 'Opcionales') + '</div>';
  if (RF.cat === 'shop') h += SHOPS.filter(function (s) { return RF.park === 'all' || (RF.park === 'dl') === (s[1].indexOf('Disneyland') === 0) || s[1].indexOf('Downtown') === 0; }).map(function (s) { return '<div class="card"><b>' + esc(s[0]) + '</b><div class="meta">' + esc(s[1]) + '</div>' + esc(s[2]) + '</div>'; }).join('') + '<p class="small">Las tiendas no aparecen en el mapa porque no tengo coordenadas verificadas. Búsquenlas en el mapa oficial.</p>';
  else {
    var list = POIS.filter(function (p) { return (RF.cat === 'nav' ? p.nav : p.k === RF.cat) && (RF.park === 'all' || p.p === RF.park) && (RF.cat !== 'ride' || !RF.tier || p.t === RF.tier); });
    list.sort(function (a, b) { return (a.t || 9) - (b.t || 9) || (a.p < b.p ? -1 : a.p > b.p ? 1 : 0); });
    if (RF.cat === 'nav') h += '<div class="card">La temporada navideña va del 13 de noviembre de 2026 al 6 de enero de 2027. En cualquiera de las dos fechas verán la decoración, el desfile, los fuegos artificiales con nieve y el Festival of Holidays en California Adventure.</div>';
    if (RF.cat === 'wc') h += '<p class="small">Ubicaciones aproximadas, junto al punto que se indica. El mapa oficial muestra todos los baños.</p>';
    h += list.map(itemRow).join('') || '<p class="small">Nada en este filtro.</p>';
  }
  $('v-atracciones').innerHTML = h;
}
function drawFood() {
  var h = '<h2 class="h2">Comida</h2><p class="sub">Sitios de servicio rápido, sin reserva. Los precios son rangos estimados; el menú exacto está en la app oficial.</p>';
  h += '<div class="chips" style="margin-bottom:6px">' + chip('kind', 'all', FF.kind, 'Todos') + chip('kind', 'eco', FF.kind, 'Económicos') + chip('kind', 'fam', FF.kind, 'Snacks y postres famosos') + '</div>';
  h += '<div class="chips" style="margin-bottom:10px">' + chip('park', 'all', FF.park, 'Ambos parques') + chip('park', 'dca', FF.park, 'California Adventure') + chip('park', 'dl', FF.park, 'Disneyland') + chip('park', 'out', FF.park, 'Afuera') + '</div>';
  h += POIS.filter(function (p) { return p.k === 'food' && (FF.park === 'all' || p.p === FF.park) && (FF.kind === 'all' || p[FF.kind]); }).map(itemRow).join('');
  h += '<div class="card"><b>Para gastar menos</b><ul class="plain"><li>Pueden salir a comer y volver a entrar al mismo parque ese mismo día. Lleven la entrada: la escanean otra vez y comparan la foto. El McDonald\'s de Harbor Blvd queda a unos 10 minutos a pie.</li><li>El agua con hielo es gratis en cualquier puesto de servicio rápido.</li><li>Pueden entrar con snacks y botellas de agua propias (sin vidrio).</li><li>Pidan desde la app oficial (Mobile Order) para no hacer fila; a mediodía los horarios de recogida se llenan.</li><li>Los churros y las palomitas se venden en carritos por todo el parque.</li><li>Festival of Holidays: puestos de comida de temporada en California Adventure hasta el 6 de enero.</li></ul></div>';
  $('v-comida').innerHTML = h;
}
var syncState = 'local';
function drawFavs() {
  var h = '<h2 class="h2">Favoritos y grupo</h2><p class="sub">Elige quién usa este teléfono. Cada hermana guarda sus propios favoritos.</p>';
  h += '<div class="seg" role="group" aria-label="Quién soy">' + [0, 1, 2].map(function (i) { return '<button type="button" data-me="' + i + '" class="' + (S.me === i ? 'on' : '') + '">' + esc(S.names[i]) + '</button>'; }).join('') + '</div>';
  h += '<div class="field" style="margin:0 0 12px"><label for="nameIn">Mi nombre:</label><input id="nameIn" type="text" maxlength="16" value="' + esc(S.names[S.me]) + '"><button type="button" class="btn sm" data-act="name">Guardar</button></div>';
  [0, 1, 2].forEach(function (i) {
    var f = S.favs[i].map(function (id) { return byId[id]; }).filter(Boolean);
    if (i !== S.me && !f.length) return;
    h += '<div class="parkhead">' + (i === S.me ? 'Mis favoritos' : 'Favoritos de ' + esc(S.names[i])) + '<span>' + f.length + '</span></div>';
    h += f.map(itemRow).join('') || '<p class="small">Toca el corazón de cualquier ficha para guardarla aquí.</p>';
  });
  var pend = Object.keys(S.skipped).map(function (id) { return byId[id]; }).filter(Boolean);
  h += '<div class="parkhead">Pendientes<span>' + pend.length + '</span></div>' + (pend.map(function (p) { return '<div class="item"><button type="button" data-open="' + p.id + '" style="all:unset;cursor:pointer"><h3>' + esc(p.n) + '</h3><div class="meta">' + PARK[p.p] + '</div></button><button type="button" class="btn sm" data-skip="' + p.id + '">Recuperar</button></div>'; }).join('') || '<p class="small">Aquí quedan las paradas que salten.</p>');
  h += '<div class="parkhead">Punto de encuentro</div><div class="card">Si se separan, vayan aquí. Aparece como una estrella dorada en el mapa.<div class="field"><label for="meetSel">Lugar:</label><select id="meetSel">' + MEET.map(function (id) { return '<option value="' + id + '"' + (meetId() === id ? ' selected' : '') + '>' + esc(byId[id].n) + ' (' + (byId[id].p === 'dl' ? 'Disneyland' : 'DCA') + ')</option>'; }).join('') + '</select></div></div>';
  h += '<div class="parkhead">Ubicación de cada hermana</div><div class="card">Toca el botón ◎ del mapa para ver tu posición por GPS. Solo funciona si das permiso y no sale de tu teléfono. Para avisar dónde estás, envíala por mensaje cuando tú quieras.';
  h += '<ul class="plain">' + [0, 1, 2].map(function (i) { var c = S.checkins[i]; return '<li><b>' + esc(S.names[i]) + ':</b> ' + (c && byId[c.poi] ? esc(byId[c.poi].n) + ' · ' + new Date(c.at).toLocaleTimeString('es-US', { hour: 'numeric', minute: '2-digit', timeZone: TRIP.tz }) : 'sin registrar') + (S.live && S.live[i] && i !== S.me ? ' · GPS de hace ' + Math.max(0, Math.round((Date.now() - S.live[i].at) / 60000)) + ' min' : '') + '</li>'; }).join('') + '</ul>';
  if (Sync.code()) h += '<div class="field"><input type="checkbox" id="liveCk"' + (S.shareGps ? ' checked' : '') + '><label for="liveCk">Compartir mi GPS en vivo con el grupo</label></div><p class="small" style="margin:4px 0 0">Se envía cifrado, como mucho cada 4 minutos y solo mientras esta casilla esté marcada. «Estoy aquí» también avisa al grupo.</p>';
  h += '<div class="acts"><button type="button" class="btn pri sm" data-act="sendloc">Enviar mi ubicación por mensaje</button></div>';
  h += '<div class="acts"><button type="button" class="btn sm" data-act="delloc">Borrar todas las ubicaciones</button></div></div>';
  h += '<div class="parkhead">Grupo de hermanas</div><div class="card">';
  if (Sync.code()) h += '<b>Estado:</b> ' + { local: 'conectando…', on: 'grupo conectado.', off: 'sin conexión con el grupo; reintenta solo.', ro: '' }[syncState] + '<ul class="plain"><li>Se sincronizan las marcas de «hecha», los favoritos, las paradas saltadas, las esperas anotadas, las fechas elegidas y el punto de encuentro.</li><li>Cada teléfono debe elegir un perfil distinto arriba.</li><li>Todo viaja cifrado con el código del grupo. Quien tenga el enlace del grupo puede ver lo que comparten: envíenlo solo entre ustedes.</li></ul><div class="acts"><button type="button" class="btn pri" data-act="gcopy">Copiar enlace del grupo</button><button type="button" class="btn" data-act="gleave">Salir del grupo</button></div>';
  else h += 'Crea un grupo para sincronizar los tres teléfonos. No hace falta ninguna cuenta.<div class="acts"><button type="button" class="btn pri" data-act="gnew">Crear grupo</button></div><p class="small" style="margin:8px 0 0">Si tu hermana ya creó uno, abre el enlace del grupo que te envió.</p>';
  h += '</div><div class="parkhead">Instalar</div><div class="card"><ul class="plain"><li>Menú de Chrome y «Añadir a pantalla de inicio».</li><li>Ábrela una vez con internet y recorre el mapa: lo que ya viste queda guardado para cuando falle la señal.</li><li>Sin señal no hay sincronización; al volver la conexión se pone al día sola.</li></ul><div class="acts"><button type="button" class="btn" data-act="copy">Copiar resumen del plan</button></div></div>';
  h += '<div class="parkhead">Enlaces oficiales</div><div class="card"><ul class="plain">' + LINKS.map(function (l) { return '<li><a href="' + l[1] + '" target="_blank" rel="noopener">' + esc(l[0]) + '</a></li>'; }).join('') + '</ul><p class="small" style="margin:8px 0 0">Los tiempos de espera en vivo solo están en la app oficial. Aquí puedes anotarlos a mano en cada atracción.</p></div>';
  h += '<div class="parkhead">Qué está confirmado y qué es estimado</div><div class="card"><ul class="plain">' +
    '<li><span class="tag ok">Publicado</span> 28 y 29 de diciembre: California Adventure 8:00 a. m. a 11:00 p. m.; Disneyland 8:00 a. m. a 12:00 a. m. · 3 y 4 de enero: California Adventure 8:00 a. m. a 10:00 p. m.; Disneyland 8:00 a. m. a 11:00 p. m.</li>' +
    '<li><span class="tag ok">Confirmado</span> Cerradas el 4 de enero: Snow White\'s Enchanted Wish y Pinocchio\'s Daring Journey (hasta el 7). Lamplight Lounge cierra desde ese día. Para el 28 y 29 de diciembre no encontré cierres anunciados.</li>' +
    '<li><span class="tag ok">Confirmado</span> Desfile 3:15 y 5:30 p. m., fuegos artificiales 9:30 p. m. y Fantasmic! 9:00 y 10:30 p. m., según el sitio oficial para la temporada.</li>' +
    '<li><span class="tag x">Por verificar</span> World of Color – Season of Light 9:00 y 10:15 p. m. en el sitio oficial; otra fuente dice 10:30 p. m. Autopia podría cerrar a inicios de 2027.</li>' +
    '<li><span class="tag">Estimado</span> Esperas (y su aumento por afluencia), duración, intensidad, minutos caminando y precios. Las caminatas se calculan en línea recta con un 35 % extra.</li>' +
    '<li><span class="tag">Fuente</span> Mapa de OpenStreetMap. Coordenadas de themeparks.wiki. Cierres: Disney Tourist Blog, Mickey Visit y Undercover Tourist. Revisado el 22 de diciembre de 2026.</li></ul></div>';
  h += '<div class="acts"><button type="button" class="btn sm" data-act="wipe">Borrar todo mi progreso de este teléfono</button></div>';
  $('v-favoritos').innerHTML = h;
}
function summary() {
  var t = 'Disney Sisters Adventure 2027\n' + STRAT[S.plan] + '\n';
  TRIPS[S.trip].days.forEach(function (x, k) {
    t += '\nDía ' + (k + 1) + ' · ' + x.label + ' · ' + PARK[x.p] + '\n';
    Engine.schedule(stops(k + 1), { byId: byId, start: 480, done: {}, skipped: S.skipped, waits: {}, hours: TRIP.hours, wm: TRIP.wm }).forEach(function (r) { if (r.skipped) return; t += Engine.fmt(r.o.fx != null ? r.o.fx : r.arrive) + '  ' + r.poi.n + '\n'; });
  });
  return t + '\nPunto de encuentro: ' + byId[meetId()].n + '\nHoras estimadas; confirmar en la app oficial.';
}
function renderAll() { applyTrip(); drawMarks(); drawPlan(); drawRides(); drawFood(); drawFavs(); $('whoBtn').textContent = S.names[S.me]; tick(); }
function changed(what, id) { save(); renderAll(); Sync.push(what, id); }

/* ---------- Eventos de las vistas ---------- */
document.querySelector('main').addEventListener('click', function (e) {
  var t = e.target, b;
  if ((b = t.closest('[data-fav]'))) { var keep = sheetId; var old = S.me; toggleFav(b.dataset.fav); return; }
  if ((b = t.closest('[data-open]'))) return openSheet(b.dataset.open);
  if ((b = t.closest('[data-done]'))) return setDone(b.dataset.done, !S.done[b.dataset.done]);
  if ((b = t.closest('[data-skip]'))) { var id = b.dataset.skip; if (S.skipped[id]) delete S.skipped[id]; else S.skipped[id] = 1; return changed('skipped'); }
  if ((b = t.closest('[data-trip]'))) { S.trip = b.dataset.trip; changed('trip'); fitDay(); return; }
  if ((b = t.closest('[data-day]'))) { S.day = +b.dataset.day; changed('day'); fitDay(); return; }
  if ((b = t.closest('[data-llok]'))) { var li = b.dataset.llok; S.llr = S.llr.filter(function (x) { return !(x.id === li && x.date === TRIP.date); }); save(); setDone(li, true); return toast('Hecha. Ya pueden buscar la siguiente reserva en la app.'); }
  if ((b = t.closest('[data-lldel]'))) { var ld = b.dataset.lldel; S.llr = S.llr.filter(function (x) { return !(x.id === ld && x.date === TRIP.date); }); return changed('llr'); }
  if ((b = t.closest('[data-plan]'))) { S.plan = b.dataset.plan; return changed('plan'); }
  if ((b = t.closest('[data-mode]'))) { S.mode = b.dataset.mode; return changed('mode'); }
  if ((b = t.closest('[data-me]'))) { S.me = +b.dataset.me; S.picked = 1; if (S.live) delete S.live[S.me]; return changed('me'); }
  if ((b = t.closest('[data-cat]'))) { RF.cat = b.dataset.cat; return drawRides(); }
  if ((b = t.closest('[data-tier]'))) { RF.tier = +b.dataset.tier; return drawRides(); }
  if ((b = t.closest('[data-kind]'))) { FF.kind = b.dataset.kind; return drawFood(); }
  if ((b = t.closest('[data-park]'))) { if (b.closest('#v-comida')) { FF.park = b.dataset.park; drawFood(); } else { RF.park = b.dataset.park; drawRides(); } return; }
  if ((b = t.closest('[data-act]'))) {
    var a = b.dataset.act;
    if (a === 'next') return goNext();
    if (a === 'fit') { var r = Engine.autofit(stops(), ctx()); if (!r.moved.length) return toast('Todo cabe: no hace falta mover nada.'); S.skipped = r.skipped; changed('skipped'); return toast('Pasé a Pendientes: ' + r.moved.map(function (i) { return byId[i].n; }).join(', ')); }
    if (a === 'lladd') {
      var id = $('llSel').value, at = hm($('llAt').value), wa = hm($('llA').value), wb = hm($('llB').value);
      if (at == null) at = nowLA().min;
      if (wa == null || wb == null || wb <= wa) return toast('Escribe la franja: hora de inicio y hora de fin.');
      S.llr = S.llr.filter(function (x) { return !(x.id === id && x.date === TRIP.date); }); S.llr.push({ id: id, date: TRIP.date, at: at, a: wa, b: wb });
      changed('llr'); return toast('Anotada. Siguiente reserva a las ' + Engine.fmt(llNext({ at: at })) + ' o al usar esta.');
    }
    if (a === 'reset') { delete S.order[planKey()]; stops().forEach(function (s) { delete S.skipped[s[0]]; }); changed('order'); return toast('Plan original restaurado.'); }
    if (a === 'name') { var v = $('nameIn').value.trim().slice(0, 16); if (v) { S.names[S.me] = v; S.picked = 1; changed('names'); } return; }
    if (a === 'delloc') { S.checkins = {}; S.live = {}; S.shareGps = false; changed('delloc'); return toast('Ubicaciones borradas.'); }
    if (a === 'gnew') { S.picked = 1; save(); Sync.join(Sync.fresh()).then(function (ok) { if (ok) toast('Grupo creado. Copia el enlace y envíalo a tus hermanas.'); }); return; }
    if (a === 'gleave') { Sync.leave(); return toast('Saliste del grupo. Tu progreso sigue en este teléfono.'); }
    if (a === 'gcopy') { var gl = location.href.split('#')[0] + '#g=' + Sync.code(); if (navigator.share) { navigator.share({ title: 'Disney Sisters Adventure 2027', url: gl }).catch(function () {}); return; } try { navigator.clipboard.writeText(gl).then(function () { toast('Enlace del grupo copiado.'); }, function () { toast('No se pudo copiar aquí.'); }); } catch (x) { toast('No se pudo copiar aquí.'); } return; }
    if (a === 'link') { try { navigator.clipboard.writeText(location.href.split('#')[0]).then(function () { toast('Enlace copiado.'); }, function () { toast('Copia la dirección desde la barra del navegador.'); }); } catch (x) { toast('Copia la dirección desde la barra del navegador.'); } return; }
    if (a === 'sendloc') {
      if (!gps) return toast('Primero enciende el GPS con el botón ◎ del mapa.');
      var msg = (S.names[S.me] || 'Yo') + ' está aquí: https://www.google.com/maps?q=' + gps.lat.toFixed(5) + ',' + gps.lng.toFixed(5);
      if (navigator.share) { navigator.share({ text: msg }).catch(function () {}); return; }
      try { navigator.clipboard.writeText(msg).then(function () { toast('Ubicación copiada. Pégala en un mensaje.'); }, function () { toast('No se pudo compartir aquí.'); }); } catch (x) { toast('No se pudo compartir aquí.'); } return;
    }
    if (a === 'copy') { var txt = summary(); try { navigator.clipboard.writeText(txt).then(function () { toast('Resumen copiado. Pégalo en un mensaje.'); }, function () { toast('No se pudo copiar aquí.'); }); } catch (x) { toast('No se pudo copiar aquí.'); } return; }
    if (a === 'wipe') { var nm = S.names, me = S.me; S = JSON.parse(JSON.stringify(DEF)); S.names = nm; S.me = me; changed('wipe'); return toast('Progreso borrado en este teléfono.'); }
  }
});
document.querySelector('main').addEventListener('toggle', function (e) { var k = e.target && e.target.dataset && e.target.dataset.k; if (k) OPEN[k] = e.target.open; }, true);
document.querySelector('main').addEventListener('change', function (e) {
  if (e.target.id === 'meetSel') { S.meet = e.target.value; changed('meet'); }
  if (e.target.id === 'liveCk') { S.shareGps = e.target.checked; save(); if (S.shareGps) { if (gpsWatch == null) toggleGps(); else Sync.loc(gps); toast('Compartiendo tu GPS con el grupo.'); } else { Sync.locOff(); toast('Dejaste de compartir tu GPS.'); } return; }
  if (e.target.id === 'shareCk') { S.share = e.target.checked; changed('checkins'); toast(S.share ? 'Tus «Estoy aquí» se compartirán.' : 'Tus «Estoy aquí» quedan solo en este teléfono.'); }
});
function fitDay() { if (!map.clientWidth) { needFit = true; return; } fit(POIS.filter(function (p) { return p.p === TRIP.p || p.p === 'out'; }).map(function (p) { return p.id; })); }
function goNext() {
  var n = nextRow(); if (!n) return toast('¡Completaron el plan de este día!');
  go('mapa'); centerOn(n.id); openSheet(n.id);
  var from = myPlace(); if (from && from.id !== n.id) toast('Unos ' + Engine.walk(from, n.poi) + ' min a pie desde ' + from.n + '.');
}
$('nextBtn').onclick = goNext;
$('whoBtn').onclick = function () { go('favoritos'); };
var needFit = false;
var TABS = ['mapa', 'itinerario', 'atracciones', 'comida', 'favoritos'];
function grpHash() { var m = /^#g=([A-Za-z0-9-]{10,40})$/.exec(location.hash || ''); if (!m) return false; try { history.replaceState(null, '', location.pathname + location.search + '#favoritos'); } catch (e) {} Sync.join(m[1]).then(function (ok) { if (ok) toast('Te uniste al grupo. Elige tu perfil.'); }); return true; }
function go(t, quiet) {
  if (TABS.indexOf(t) < 0) t = 'mapa';
  TABS.forEach(function (x) { $('v-' + x).classList.toggle('on', x === t); });
  Array.prototype.forEach.call($('tabs').children, function (b) { b.classList.toggle('on', b.dataset.t === t); });
  if (t !== 'mapa') closeSheet(); else { apply(); if (needFit) { needFit = false; fitDay(); } }
  if (!quiet) { try { history.replaceState(null, '', '#' + t); } catch (e) { location.hash = t; } }
}
$('tabs').addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (b) go(b.dataset.t); });
window.addEventListener('hashchange', function () { if (grpHash()) return go('favoritos', true); go(location.hash.slice(1), true); });

/* ---------- Sincronización del grupo: mensajes cifrados en el teléfono (AES-GCM) enviados por ntfy.sh ----------
   El servicio solo ve texto cifrado. La clave sale del código del grupo, que viaja en el enlace después de «#» y nunca se envía a ningún servidor. */
var Sync = (function () {
  var HOST = 'https://ntfy.sh/', cur = '', key = null, topic = null, es = null, queue = [], sending = false, lastT = 0, lastLoc = null, lastLocAt = 0;
  var dev = (function () { try { var d = localStorage.getItem(KEY + '-dev'); if (!d) { d = Math.random().toString(36).slice(2, 10); localStorage.setItem(KEY + '-dev', d); } return d; } catch (e) { return Math.random().toString(36).slice(2, 10); } })();
  function code() { try { return localStorage.getItem(KEY + '-grp') || ''; } catch (e) { return ''; } }
  function setState(s) { if (syncState !== s) { syncState = s; drawFavs(); } }
  function b64(buf) { var s = '', u = new Uint8Array(buf); for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }
  function unb64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function derive(c) {
    var enc = new TextEncoder();
    return Promise.all([
      crypto.subtle.importKey('raw', enc.encode(c), 'PBKDF2', false, ['deriveKey']).then(function (k) { return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: enc.encode('dsa2027-clave'), iterations: 150000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }),
      crypto.subtle.digest('SHA-256', enc.encode('dsa2027-canal:' + c))
    ]).then(function (r) { key = r[0]; topic = 'dsa27-' + hex(r[1]).slice(0, 28); });
  }
  function seal(obj) { var iv = crypto.getRandomValues(new Uint8Array(12)); return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, new TextEncoder().encode(JSON.stringify(obj))).then(function (ct) { var out = new Uint8Array(12 + ct.byteLength); out.set(iv); out.set(new Uint8Array(ct), 12); return b64(out); }); }
  function open(txt) { var u = unb64(txt); return crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, key, u.slice(12)).then(function (pt) { return JSON.parse(new TextDecoder().decode(pt)); }); }
  function send(obj) { if (!key) return; obj.d = dev; obj.at = obj.at || Date.now(); queue.push(obj); if (queue.length > 60) queue.shift(); pump(); }
  function pump() {
    if (sending || !queue.length || !key) return; sending = true; var m = queue[0];
    seal(m).then(function (body) { return fetch(HOST + topic, { method: 'POST', body: body }); }).then(function (r) { if (!r.ok) throw 0; queue.shift(); sending = false; setState('on'); pump(); }, function () { sending = false; setState('off'); setTimeout(pump, 20000); });
  }
  function newer(k, at) { if (!S.ts) S.ts = {}; if ((S.ts[k] || 0) >= at) return false; S.ts[k] = at; return true; }
  function applyMsg(m) {
    if (!m || m.d === dev || typeof m.at !== 'number') return false;
    var i = m.p;
    if (m.t === 'done' && byId[m.id] && newer('d' + m.id, m.at)) { if (m.v) S.done[m.id] = { by: +m.by || 0, at: m.at }; else delete S.done[m.id]; return true; }
    if (i !== 0 && i !== 1 && i !== 2) { if (m.t !== 'meta') return false; } else if (i === S.me && m.t !== 'name') return false;
    if (m.t === 'fav' && Array.isArray(m.ids) && newer('f' + i, m.at)) { S.favs[i] = m.ids.filter(function (x) { return byId[x]; }); return true; }
    if (m.t === 'name' && typeof m.name === 'string' && i !== S.me && newer('n' + i, m.at)) { S.names[i] = m.name.slice(0, 16) || S.names[i]; return true; }
    if (m.t === 'here' && newer('h' + i, m.at)) { if (byId[m.poi]) S.checkins[i] = { poi: m.poi, at: m.at }; else delete S.checkins[i]; return true; }
    if (m.t === 'loc' && newer('l' + i, m.at)) { if (!S.live) S.live = {}; if (m.off) delete S.live[i]; else if (isFinite(m.lat) && isFinite(m.lng)) S.live[i] = { lat: +m.lat, lng: +m.lng, at: m.at }; return true; }
    if (m.t === 'meta' && newer('meta', m.at)) {
      if (m.tv === 2 && TRIPS[m.trip]) S.trip = m.trip;
      if (byId[m.meet]) S.meet = m.meet;
      if (m.skipped && typeof m.skipped === 'object') { S.skipped = {}; Object.keys(m.skipped).forEach(function (k) { if (byId[k]) S.skipped[k] = 1; }); }
      if (m.waits && typeof m.waits === 'object') { S.waits = {}; Object.keys(m.waits).forEach(function (k) { var n = +m.waits[k]; if (byId[k] && n >= 0 && n <= 300) S.waits[k] = n; }); }
      return true;
    }
    return false;
  }
  function take(line) {
    var j; try { j = JSON.parse(line); } catch (e) { return Promise.resolve(false); }
    if (!j || j.event !== 'message' || !j.message) return Promise.resolve(false);
    if (j.time) lastT = Math.max(lastT, j.time);
    return open(j.message).then(applyMsg, function () { return false; });
  }
  function catchUp() {
    return fetch(HOST + topic + '/json?poll=1&since=' + (lastT ? lastT : '12h')).then(function (r) { return r.ok ? r.text() : ''; }).then(function (txt) {
      var p = Promise.resolve(false), any = false;
      txt.split('\n').forEach(function (ln) { if (ln.trim()) p = p.then(function () { return take(ln); }).then(function (c) { any = any || c; }); });
      return p.then(function () { if (any) { save(); renderAll(); } setState('on'); });
    }).catch(function () { setState('off'); });
  }
  function listen() {
    if (es) { try { es.close(); } catch (e) {} }
    es = new EventSource(HOST + topic + '/sse');
    es.onopen = function () { setState('on'); };
    es.onmessage = function (e) { take(e.data).then(function (c) { if (c) { save(); renderAll(); } }); };
    es.onerror = function () { setState('off'); };
  }
  function join(c) {
    c = String(c || '').trim().replace(/[^A-Za-z0-9-]/g, '').slice(0, 40);
    if (c.length < 10) { toast('El código debe tener al menos 10 letras o números.'); return Promise.resolve(false); }
    if (!window.crypto || !crypto.subtle) { toast('Este navegador no permite el cifrado. Abre la página por https.'); return Promise.resolve(false); }
    if (cur === c) return Promise.resolve(true); cur = c;
    try { localStorage.setItem(KEY + '-grp', c); } catch (e) {}
    return derive(c).then(function () { lastT = 0; return catchUp(); }).then(function () { listen(); hello(); drawFavs(); return true; });
  }
  function hello() { if (!S.picked) return; send({ t: 'name', p: S.me, name: S.names[S.me] }); if (S.favs[S.me].length) send({ t: 'fav', p: S.me, ids: S.favs[S.me].slice(0, 80) }); }
  function leave() { if (S.shareGps) send({ t: 'loc', p: S.me, off: 1 }); setTimeout(function () { if (es) { try { es.close(); } catch (e) {} es = null; } key = null; topic = null; cur = ''; queue = []; try { localStorage.removeItem(KEY + '-grp'); } catch (e) {} S.live = {}; S.shareGps = false; save(); syncState = 'local'; renderAll(); }, 400); }
  function push(what, id) {
    if (!key) return;
    if (what === 'done' && id) return send({ t: 'done', id: id, v: S.done[id] ? 1 : 0, by: S.me });
    if (what === 'favs') return send({ t: 'fav', p: S.me, ids: S.favs[S.me].slice(0, 80) });
    if (what === 'names') return send({ t: 'name', p: S.me, name: S.names[S.me] });
    if (what === 'me') { lastT = 0; catchUp(); return hello(); }
    if (what === 'checkins') { var c = S.checkins[S.me]; return send({ t: 'here', p: S.me, poi: c ? c.poi : '' }); }
    if (what === 'delloc') { send({ t: 'here', p: S.me, poi: '' }); return send({ t: 'loc', p: S.me, off: 1 }); }
    if (what === 'meet' || what === 'waits' || what === 'skipped' || what === 'order' || what === 'trip') return send({ t: 'meta', tv: 2, trip: S.trip, meet: S.meet, skipped: S.skipped, waits: S.waits });
  }
  /* GPS en vivo: como mucho un envío cada 4 minutos y solo si se movió más de 30 m (el servicio gratuito limita los mensajes diarios). */
  function loc(g) {
    if (!key || !S.shareGps || !g) return;
    var now = Date.now(); if (now - lastLocAt < 240000) return;
    if (lastLoc && Engine.dist(lastLoc, g) < 30 && now - lastLocAt < 900000) return;
    lastLoc = { lat: g.lat, lng: g.lng }; lastLocAt = now; send({ t: 'loc', p: S.me, lat: +g.lat.toFixed(5), lng: +g.lng.toFixed(5) });
  }
  function locOff() { lastLocAt = 0; lastLoc = null; send({ t: 'loc', p: S.me, off: 1 }); }
  function start() { var c = code(); if (c) join(c); document.addEventListener('visibilitychange', function () { if (!document.hidden && key) { catchUp(); if (!es || es.readyState === 2) listen(); } }); }
  function fresh() { var u = crypto.getRandomValues(new Uint8Array(16)), abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = ''; for (var i = 0; i < 16; i++) s += abc[u[i] % 32]; return s; }
  return { push: push, start: start, join: join, leave: leave, code: code, loc: loc, locOff: locOff, fresh: fresh, _apply: applyMsg };
})();

/* ---------- Inicio ---------- */
function boot(hot) {
  load(hot); buildMap(); drawChips(); renderAll();
  var joined = grpHash();
  go(joined ? 'favoritos' : ((location.hash || '').slice(1) || 'mapa'), true);
  setInterval(tick, 30000);
  setTimeout(fitDay, 80);
  Sync.start();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () {});
}
boot({});
})();
