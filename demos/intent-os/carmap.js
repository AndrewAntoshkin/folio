/* Intent OS · car map on a real city.
   MapLibre GL JS (BSD-3, vendored) draws OpenFreeMap vector tiles (OpenStreetMap data):
   real Moscow streets and extruded buildings, a heading-up 3D camera that follows the car,
   a north-up 2D view and a route overview. The route is a fixed polyline (car-route.js).
   Everything loads lazily the first time the car map is shown. If the script, the style or
   WebGL fails, CarMap.ok stays false and the host keeps its built-in SVG map. */
(() => {
  "use strict";
  const R = window.CAR_ROUTE;
  if (!R || !R.coords || R.coords.length < 2) return;

  const BASE = "/demos/intent-os/vendor/";
  const STYLE = { day: "https://tiles.openfreemap.org/styles/positron", night: "https://tiles.openfreemap.org/styles/dark" };
  const ZOOM = { "2d": [14.7, 15.3, 15.9, 16.5], "3d": [15.5, 16.1, 16.7, 17.3] };
  const PITCH = 62;

  /* ---------- the route: cumulative metres, point and heading at a fraction ---------- */
  const C = R.coords, D2R = Math.PI / 180;
  const hav = (a, b) => { const p1 = a[1] * D2R, p2 = b[1] * D2R, dp = p2 - p1, dl = (b[0] - a[0]) * D2R, h = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2; return 2 * 6371000 * Math.asin(Math.sqrt(h)); };
  const cum = [0]; for (let i = 1; i < C.length; i++) cum.push(cum[i - 1] + hav(C[i - 1], C[i]));
  const TOTAL = cum[cum.length - 1];
  function pointAtM(d) {
    d = Math.max(0, Math.min(TOTAL, d));
    let lo = 0, hi = cum.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= d) lo = m; else hi = m; }
    const t = (d - cum[lo]) / ((cum[hi] - cum[lo]) || 1);
    return { lng: C[lo][0] + (C[hi][0] - C[lo][0]) * t, lat: C[lo][1] + (C[hi][1] - C[lo][1]) * t, i: hi };
  }
  const bearing = (a, b) => { const p1 = a.lat * D2R, p2 = b.lat * D2R, dl = (b.lng - a.lng) * D2R; return (Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)) / D2R + 360) % 360; };
  const headingAt = (f) => bearing(pointAtM(f * TOTAL - 12), pointAtM(f * TOTAL + 30));
  const remaining = (f) => { const p = pointAtM(f * TOTAL); return { type: "Feature", geometry: { type: "LineString", coordinates: [[p.lng, p.lat], ...C.slice(p.i)] } }; };

  /* ---------- state ---------- */
  const S = { ok: false, state: "idle", map: null, stage: null, box: null, me: null, dst: null, dstLabel: null, marker: null, last: null, styleKey: "", routeF: -1, mode: "", W: 0, H: 0, cache: {} };
  const CarMap = { ok: false, onChange: null, update, resize: () => S.map && S.map.resize(), map: () => S.map, rot: () => S.meMarker && S.meMarker.getRotation() };
  window.CarMap = CarMap;

  const load = (tag, attrs) => new Promise((res, rej) => { const e = document.createElement(tag); Object.assign(e, attrs); e.onload = res; e.onerror = () => rej(new Error("load " + (attrs.src || attrs.href))); document.head.appendChild(e); });
  const cssColor = (host, v) => { const e = document.createElement("i"); e.style.cssText = "position:absolute;width:0;height:0;color:" + v; host.appendChild(e); const c = getComputedStyle(e).color; host.removeChild(e); return c; };
  const fail = (e) => { console.warn("CarMap disabled:", e); S.state = "failed"; CarMap.ok = false; try { S.map && S.map.remove(); } catch (_) {} S.map = null; if (S.box) S.box.style.display = "none"; CarMap.onChange && CarMap.onChange(); };

  async function baseStyle(night) {
    const k = night ? "night" : "day";
    if (!S.cache[k]) { const r = await fetch(STYLE[k]); if (!r.ok) throw new Error("style " + r.status); S.cache[k] = await r.json(); }
    return JSON.parse(JSON.stringify(S.cache[k]));
  }

  function themed(st, night, en) {
    const h = S.stage, ground = cssColor(h, "var(--m-block)"), street = cssColor(h, "var(--m-street)"), water = cssColor(h, "var(--water)"), park = cssColor(h, "var(--park)"), accent = cssColor(h, "var(--accent)");
    for (const l of st.layers) {
      if (l.id === "background") l.paint["background-color"] = ground;
      if (l.id === "park" || l.id === "landcover_wood") l.paint["fill-color"] = park;
      if (l.id === "water") l.paint["fill-color"] = water;
      if (l.id === "waterway") l.paint["line-color"] = water;
      if (l.id === "landuse_residential") l.paint["fill-color"] = ground;
      if (l.type === "symbol" && l.layout && l.layout["text-field"]) l.layout["text-field"] = en ? ["coalesce", ["get", "name_en"], ["get", "name:latin"], ["get", "name"]] : ["coalesce", ["get", "name"], ["get", "name:latin"]];
    }
    st.layers = st.layers.filter((l) => l.id !== "building");
    st.light = { anchor: "viewport", color: night ? "#9aa4c8" : "#ffffff", intensity: night ? .38 : .42, position: [1.2, 205, 38] };
    st.sources.route = { type: "geojson", data: remaining(Math.max(0, S.routeF)) };
    const firstSymbol = st.layers.findIndex((l) => l.type === "symbol");
    const at = firstSymbol < 0 ? st.layers.length : firstSymbol;
    const w = (a, b) => ["interpolate", ["exponential", 1.6], ["zoom"], 12, a, 17.5, b];
    const extra = [
      { id: "route-case", type: "line", source: "route", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": street, "line-width": w(5, 30), "line-opacity": 1 } },
      { id: "route-line", type: "line", source: "route", layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": accent, "line-width": w(2.6, 16) } },
      { id: "b3d", type: "fill-extrusion", source: "openmaptiles", "source-layer": "building", minzoom: 13.5,
        paint: {
          "fill-extrusion-color": night
            ? ["interpolate", ["linear"], ["coalesce", ["get", "render_height"], 6], 0, "#33353d", 60, "#3d4049", 160, "#4b4f5c"]
            : ["interpolate", ["linear"], ["coalesce", ["get", "render_height"], 6], 0, "#fbfaf7", 50, "#f1f0ec", 140, "#e1e2e6"],
          "fill-extrusion-height": ["coalesce", ["get", "render_height"], 6],
          "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
          "fill-extrusion-vertical-gradient": true,
          "fill-extrusion-opacity": 1
        } }
    ];
    st.layers.splice(at, 0, ...extra);
    return st;
  }

  const meSVG = '<svg viewBox="-40 -40 80 80" width="80" height="80" aria-hidden="true"><circle r="28" fill="var(--accent)" opacity=".16"/><circle r="16" fill="var(--accent)" stroke="#fff" stroke-width="3.5"/><path d="M0-7.5 6.5 5.5 0 3-6.5 5.5z" fill="#fff"/></svg>';

  async function start() {
    if (S.state !== "idle") return;
    S.state = "loading";
    try {
      S.stage = document.querySelector("#carMap .cm-stage"); if (!S.stage) { S.state = "idle"; return; }
      const box = S.box = document.createElement("div"); box.className = "cm-gl"; box.setAttribute("aria-hidden", "true"); S.stage.appendChild(box);
      const me = S.me = document.createElement("div"); me.className = "cm-me3d"; me.innerHTML = meSVG;
      await Promise.all([load("link", { rel: "stylesheet", href: BASE + "maplibre-gl.css" }), window.maplibregl ? 0 : load("script", { src: BASE + "maplibre-gl.js" })]);
      const L = S.last, night = L.night, en = L.en;
      const style = themed(await baseStyle(night), night, en); S.styleKey = night + "|" + en;
      const end = pointAtM(TOTAL), p0 = pointAtM(L.f * TOTAL);
      const map = S.map = new maplibregl.Map({ container: box, style, center: [p0.lng, p0.lat], zoom: 15.5, pitch: 0, bearing: 0, interactive: false, attributionControl: false, fadeDuration: 0, pixelRatio: Math.min(window.devicePixelRatio || 1, 2), maxPitch: 75 });
      map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-left");
      const dst = S.dst = document.createElement("div"); dst.className = "cm-dst3d"; dst.innerHTML = "<b></b><i></i>";
      S.dstLabel = dst.firstChild;
      /* the car lies flat on the road: the marker is aligned to the map plane, so it tilts and turns with the city */
      S.meMarker = new maplibregl.Marker({ element: S.me, pitchAlignment: "map", rotationAlignment: "map", anchor: "center" }).setLngLat([p0.lng, p0.lat]).addTo(map);
      map.on("move", () => { if (!S.ovMode) S.meMarker.setLngLat(map.getCenter()); });
      S.marker = new maplibregl.Marker({ element: dst, anchor: "bottom", pitchAlignment: "viewport" }).setLngLat([end.lng, end.lat]).addTo(map);
      await new Promise((res, rej) => { const t = setTimeout(() => rej(new Error("map load timeout")), 15000); map.once("load", () => { clearTimeout(t); res(); }); map.on("error", (e) => { if (e && e.error && /style|Failed to fetch/i.test(String(e.error.message)) && S.state === "loading") { clearTimeout(t); rej(e.error); } }); });
      S.state = "ready"; CarMap.ok = true; S.mode = ""; apply(S.last, true);
      CarMap.onChange && CarMap.onChange();
    } catch (e) { fail(e); }
  }

  function update(o) {
    S.last = o;
    if (S.state === "idle") { start(); return; }
    if (S.state !== "ready") return;
    apply(o, false);
  }

  function apply(o, snap) {
    const map = S.map, box = S.box;
    if (!map) return;
    const W = box.clientWidth, H = box.clientHeight;
    if (W && (W !== S.W || H !== S.H)) { S.W = W; S.H = H; map.resize(); }
    const key = o.night + "|" + o.en;
    if (key !== S.styleKey) { S.styleKey = key; baseStyle(o.night).then((s) => map.setStyle(themed(s, o.night, o.en))).catch(() => {}); }
    if (S.dstLabel && S.dstLabel.textContent !== o.label) S.dstLabel.textContent = o.label;
    if (Math.abs(o.f - S.routeF) > .0006) { S.routeF = o.f; const src = map.getSource("route"); src && src.setData(remaining(o.f)); }
    const p = pointAtM(o.f * TOTAL), hd = headingAt(o.f), mode = o.mode, changed = mode !== S.mode; S.mode = mode;
    const d3 = mode === "3d", ov = mode === "ov";
    /* the car marker follows the camera centre (or the route in the overview); it always points along the route */
    S.meMarker.setRotation(hd);
    S.ovMode = ov;
    if (ov) S.meMarker.setLngLat([p.lng, p.lat]); /* in the overview the camera stands still, so the car is placed on the route itself */
    const dur = snap || changed ? 800 : 520;
    const ease = snap || changed ? (t) => 1 - Math.pow(1 - t, 3) : (t) => t;
    if (ov) {
      let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9; for (const c of C) { minx = Math.min(minx, c[0]); maxx = Math.max(maxx, c[0]); miny = Math.min(miny, c[1]); maxy = Math.max(maxy, c[1]); }
      if (changed || snap) map.fitBounds([[minx, miny], [maxx, maxy]], { padding: { top: 80, bottom: 90, left: 70, right: 120 }, pitch: 0, bearing: 0, duration: 800, essential: true, maxZoom: 16 });
      return;
    }
    const pad = d3 ? { top: Math.round(H * .44), bottom: 0, left: 0, right: 0 } : { top: Math.round(H * .44), bottom: 0, left: 0, right: Math.round(W * .18) };
    map.easeTo({ center: [p.lng, p.lat], zoom: ZOOM[d3 ? "3d" : "2d"][o.zi] ?? 15.5, pitch: d3 ? PITCH : 0, bearing: d3 ? hd : 0, padding: pad, duration: dur, easing: ease, essential: true });
  }
})();
