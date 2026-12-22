/* Cálculo del itinerario: funciones puras, sin DOM. */
var Engine = (function () {
  var R = 6371000, LAT0 = 33.810, LNG0 = -117.9195, K = Math.cos(LAT0 * Math.PI / 180);
  function proj(lat, lng) { // metros respecto al centro del resort
    return [(lng - LNG0) * Math.PI / 180 * R * K, -(lat - LAT0) * Math.PI / 180 * R];
  }
  function dist(a, b) {
    var p = proj(a.lat, a.lng), q = proj(b.lat, b.lng);
    return Math.hypot(p[0] - q[0], p[1] - q[1]);
  }
  // Caminata estimada: línea recta x 1.35 de rodeo, a 65 m/min (paso tranquilo con gente). Cambio de parque: +10 min.
  function walk(a, b) {
    if (!a || !b) return 0;
    var m = Math.ceil(dist(a, b) * 1.35 / 65);
    if (a.p !== b.p) m += 10;
    return Math.max(1, m);
  }
  function fmt(min) {
    min = Math.round(min);
    var h = Math.floor(min / 60) % 24, m = min % 60, ap = h >= 12 ? 'p. m.' : 'a. m.';
    var h12 = h % 12 || 12;
    return h12 + ':' + (m < 10 ? '0' : '') + m + ' ' + ap;
  }
  /* stops: [[id, opts]]; ctx: {byId, start, from, done:{}, skipped:{}, waits:{}, live}
     Devuelve filas con hora de llegada, inicio y fin; marca conflictos con horas fijas. */
  function schedule(stops, ctx) {
    var t = ctx.start, prev = ctx.from || null, rows = [];
    stops.forEach(function (s, idx) {
      var id = s[0], o = s[1] || {}, poi = ctx.byId[id];
      if (!poi) return;
      var row = { id: id, idx: idx, poi: poi, o: o, done: !!ctx.done[id], skipped: !!ctx.skipped[id] };
      if (row.done || row.skipped) { rows.push(row); return; }
      if (ctx.live && o.fx != null && o.fx + (o.d || poi.d || 0) < t) { row.missed = true; rows.push(row); return; }
      var wk = walk(prev, poi), arrive = t + wk;
      var manual = ctx.waits[id];
      var wait = o.fx != null ? 0 : (manual != null ? manual : (o.w != null ? o.w : (poi.k === 'ride' ? poi.w || 0 : 0)));
      // Filas estimadas: suben con la afluencia; Lightning Lane, la mitad de esa subida. Lo anotado a mano no se toca.
      if (manual == null && ctx.wm && ctx.wm !== 1) wait = Math.round(wait * (o.ll ? 1 + (ctx.wm - 1) / 2 : ctx.wm));
      var dur = o.d != null ? o.d : (poi.d || 5);
      row.walk = wk; row.arrive = arrive; row.wait = wait; row.dur = dur; row.manual = manual != null;
      if (o.fx != null) {
        row.start = o.fx; row.slack = o.fx - arrive; row.late = arrive > o.fx + 5;
        row.end = Math.max(arrive, o.fx) + dur - Math.max(0, arrive - o.fx);
        if (row.late) row.end = o.fx + dur;
      } else {
        row.start = arrive + wait; row.end = row.start + dur;
        var close = ctx.hours[poi.p][1];
        if (arrive > close) row.closed = true;
      }
      t = Math.max(row.end, arrive); prev = poi; rows.push(row);
    });
    return rows;
  }
  /* Si no se llega a un espectáculo con hora fija, aparta la parada menos prioritaria que esté antes. */
  function autofit(stops, ctx) {
    var moved = [], skipped = Object.assign({}, ctx.skipped);
    for (var n = 0; n < 20; n++) {
      var rows = schedule(stops, Object.assign({}, ctx, { skipped: skipped }));
      var bad = -1;
      for (var i = 0; i < rows.length; i++) if (rows[i].late || rows[i].closed) { bad = i; break; }
      if (bad < 0) break;
      var pick = null;
      for (var j = 0; j < bad + (rows[bad].closed ? 1 : 0); j++) {
        var r = rows[j];
        if (r.done || r.skipped || r.missed || r.o.fx != null) continue;
        var score = (r.o.x || 0) * 1000 + (r.poi.k === 'ride' ? (r.poi.t || 3) * 100 : (r.poi.k === 'food' ? 50 : 900)) + r.wait + r.dur;
        if (!pick || score > pick.score) pick = { id: r.id, score: score };
      }
      if (!pick) break;
      skipped[pick.id] = 1; moved.push(pick.id);
    }
    return { skipped: skipped, moved: moved };
  }
  return { proj: proj, dist: dist, walk: walk, fmt: fmt, schedule: schedule, autofit: autofit };
})();
if (typeof module !== 'undefined') module.exports = Engine;
