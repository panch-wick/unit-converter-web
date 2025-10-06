/* ===== Utility helpers ===== */
const toFixedSmart = (num, digits = 3) => {
  if (!isFinite(num)) return "—";
  // pick a sensible number of decimals
  if (Math.abs(num) >= 1000) return num.toFixed(0);
  if (Math.abs(num) >= 100) return num.toFixed(1);
  return num.toFixed(digits);
};

const show = (id, text) => {
  document.getElementById(id).textContent = text;
};

const deg2rad = (deg) => deg * Math.PI / 180;
const rad2deg = (rad) => rad * 180 / Math.PI;

/* ===== Map ⇄ Ground ===== */
function mapToGround() {
  const scale = parseFloat(document.getElementById("scale").value);
  const mapDist = parseFloat(document.getElementById("mapDistance").value);
  const unit = document.getElementById("mapUnit").value;

  if (!(scale > 0) || !(mapDist >= 0)) {
    show("groundResult", "Please enter valid numbers.");
    return;
  }

  // Convert map distance to centimeters
  let cm = mapDist;
  if (unit === "mm") cm = mapDist / 10;

  // Ground distance in cm = map cm × scale
  const groundCm = cm * scale;

  // Report in meters / kilometers / NM
  const meters = groundCm / 100;
  const km = meters / 1000;
  const nm = meters / 1852;

  show("groundResult",
    `Ground distance ≈ ${toFixedSmart(km)} km (${toFixedSmart(meters)} m, ${toFixedSmart(nm)} NM)`);
}

function groundToMap() {
  const scale = parseFloat(document.getElementById("scale").value);
  const ground = parseFloat(document.getElementById("groundDistance").value);
  const unit = document.getElementById("groundUnit").value;

  if (!(scale > 0) || !(ground >= 0)) {
    show("mapResult", "Please enter valid numbers.");
    return;
  }

  // Convert ground distance to cm
  let meters;
  if (unit === "km") meters = ground * 1000;
  else if (unit === "m") meters = ground;
  else if (unit === "nm") meters = ground * 1852;
  const cm = meters * 100;

  // Map distance in cm = ground cm / scale
  const mapCm = cm / scale;
  const mapMm = mapCm * 10;

  show("mapResult",
    `Map distance ≈ ${toFixedSmart(mapCm)} cm (${toFixedSmart(mapMm)} mm)`);
}

/* ===== Feet ⇄ Meters ===== */
function feetToMeters() {
  const ft = parseFloat(document.getElementById("feetInput").value);
  if (!isFinite(ft)) {
    show("feetToMetersResult", "Enter feet as a number.");
    return;
  }
  const m = ft * 0.3048;
  show("feetToMetersResult", `${toFixedSmart(ft)} ft = ${toFixedSmart(m)} m`);
}

function metersToFeet() {
  const m = parseFloat(document.getElementById("metersInput").value);
  if (!isFinite(m)) {
    show("metersToFeetResult", "Enter meters as a number.");
    return;
  }
  const ft = m / 0.3048;
  show("metersToFeetResult", `${toFixedSmart(m)} m = ${toFixedSmart(ft)} ft`);
}

/* ===== DMS ⇄ Decimal ===== */
function dmsToDecimal() {
  const deg = parseFloat(document.getElementById("dmsDeg").value);
  const min = parseFloat(document.getElementById("dmsMin").value) || 0;
  const sec = parseFloat(document.getElementById("dmsSec").value) || 0;
  const hemi = document.getElementById("dmsHemisphere").value;

  if (!isFinite(deg) || min < 0 || sec < 0) {
    show("dmsToDecimalResult", "Enter valid DMS values.");
    return;
  }
  let dec = Math.abs(deg) + (min / 60) + (sec / 3600);
  // apply sign from hemisphere or negative degrees
  if (["S", "W"].includes(hemi)) dec = -dec;
  if (deg < 0) dec = -Math.abs(dec);

  show("dmsToDecimalResult", `Decimal degrees: ${toFixedSmart(dec, 6)}°`);
}

function decimalToDms() {
  const dec = parseFloat(document.getElementById("decimalInput").value);
  const axis = document.getElementById("decimalAxis").value;
  if (!isFinite(dec)) {
    show("decimalToDmsResult", "Enter a decimal degree value.");
    return;
  }

  const sign = dec < 0 ? -1 : 1;
  const abs = Math.abs(dec);
  const d = Math.floor(abs);
  const mFloat = (abs - d) * 60;
  const m = Math.floor(mFloat);
  const s = (mFloat - m) * 60;

  let hemi;
  if (axis === "lat") hemi = sign < 0 ? "S" : "N";
  else hemi = sign < 0 ? "W" : "E";

  show("decimalToDmsResult",
    `${d}° ${m}' ${toFixedSmart(s, 2)}" ${hemi}`);
}

/* ===== NEW: Coordinate Distance (Haversine) ===== */
function haversineDistanceKm(lat1, lon1, lat2, lon2) {
  // Mean Earth radius (WGS-84 mean): 6371.0088 km
  const R = 6371.0088;
  const φ1 = deg2rad(lat1), λ1 = deg2rad(lon1);
  const φ2 = deg2rad(lat2), λ2 = deg2rad(lon2);
  const dφ = φ2 - φ1;
  const dλ = λ2 - λ1;

  const a = Math.sin(dφ / 2) ** 2 +
            Math.cos(φ1) * Math.cos(φ2) * Math.sin(dλ / 2) ** 2;
  const c = 2 * Math.asin(Math.min(1, Math.sqrt(a)));
  return R * c; // km
}

function computeCoordDistance() {
  const lat1 = parseFloat(document.getElementById("lat1").value);
  const lon1 = parseFloat(document.getElementById("lon1").value);
  const lat2 = parseFloat(document.getElementById("lat2").value);
  const lon2 = parseFloat(document.getElementById("lon2").value);
  const unit = document.getElementById("coordUnit").value;

  // basic validation of ranges
  const valid =
    isFinite(lat1) && isFinite(lon1) &&
    isFinite(lat2) && isFinite(lon2) &&
    Math.abs(lat1) <= 90 && Math.abs(lat2) <= 90 &&
    Math.abs(lon1) <= 180 && Math.abs(lon2) <= 180;

  if (!valid) {
    show("coordDistanceResult", "Please enter valid coordinates (lat ±90°, lon ±180°).");
    return;
  }

  const km = haversineDistanceKm(lat1, lon1, lat2, lon2);
  let out, extras;

  if (unit === "km") {
    out = `${toFixedSmart(km)} km`;
  } else if (unit === "m") {
    out = `${toFixedSmart(km * 1000)} m`;
  } else {
    const nm = km * 1000 / 1852;
    out = `${toFixedSmart(nm)} NM`;
  }

  // Always include all units for convenience
  const nmAll = km * 1000 / 1852;
  extras = ` | ${toFixedSmart(km)} km • ${toFixedSmart(km * 1000)} m • ${toFixedSmart(nmAll)} NM`;

  show("coordDistanceResult", `Great-circle distance: ${out}${extras}`);
}

/* Expose functions to global for inline onclick handlers */
window.mapToGround = mapToGround;
window.groundToMap = groundToMap;
window.feetToMeters = feetToMeters;
window.metersToFeet = metersToFeet;
window.dmsToDecimal = dmsToDecimal;
window.decimalToDms = decimalToDms;
window.computeCoordDistance = computeCoordDistance;
