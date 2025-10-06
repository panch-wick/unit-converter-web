/**************
 * Utilities  *
 **************/

function show(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Convert DMS parts to signed decimal degrees.
 * Any of min/sec may be blank/NaN -> treated as 0.
 * Hemisphere N/E positive, S/W negative.
 */
function dmsPartsToDecimal(deg, min, sec, hem) {
  const D = Number(deg);
  const M = Number.isFinite(Number(min)) ? Number(min) : 0;
  const S = Number.isFinite(Number(sec)) ? Number(sec) : 0;

  if (!Number.isFinite(D)) throw new Error("Degrees must be a number.");

  // basic sanity checks
  if (!Number.isFinite(M) || M < 0) throw new Error("Minutes must be ≥ 0.");
  if (!Number.isFinite(S) || S < 0) throw new Error("Seconds must be ≥ 0.");
  if (!["N","S","E","W"].includes(String(hem).toUpperCase())) {
    throw new Error("Hemisphere must be N/S/E/W.");
  }

  const abs = Math.abs(D) + M/60 + S/3600;
  const sign = (hem === "S" || hem === "W") ? -1 : 1;
  return sign * abs;
}

/** Convert decimal degrees to DMS string with hemisphere */
function decimalToDmsParts(decimal, axis) {
  const isLat = axis === "lat";
  const hemPos = isLat ? "N" : "E";
  const hemNeg = isLat ? "S" : "W";

  const sign = Math.sign(decimal) || 1;
  const hem = sign >= 0 ? hemPos : hemNeg;
  let v = Math.abs(decimal);

  const deg = Math.floor(v);
  v = (v - deg) * 60;
  const min = Math.floor(v);
  const sec = (v - min) * 60;

  return {deg, min, sec, hem};
}

/** Haversine distance in kilometers */
function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371.0088; // mean Earth radius (km)
  const toRad = x => x * Math.PI / 180;

  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const Δφ = toRad(lat2 - lat1);
  const Δλ = toRad(lon2 - lon1);

  const a = Math.sin(Δφ/2)**2 +
            Math.cos(φ1)*Math.cos(φ2) *
            Math.sin(Δλ/2)**2;
  const c = 2 * Math.asin(Math.min(1, Math.sqrt(a)));

  return R * c;
}

/***********************
 * Map ⇄ Ground scale  *
 ***********************/
function mapToGround() {
  const scale = Number(document.getElementById("scale").value);
  const mapDistance = Number(document.getElementById("mapDistance").value);
  const mapUnit = document.getElementById("mapUnit").value;

  if (!scale || !mapDistance) {
    show("groundResult", "Please enter scale and distance.");
    return;
  }

  // convert map distance to meters
  let map_m;
  if (mapUnit === "cm") map_m = mapDistance / 100;
  else if (mapUnit === "mm") map_m = mapDistance / 1000;
  else map_m = mapDistance;

  const ground_m = map_m * scale;
  const ground_km = ground_m / 1000;
  const ground_nm = ground_m / 1852;

  show("groundResult",
    `Ground distance ≈ ${ground_km.toFixed(3)} km | ${ground_nm.toFixed(3)} NM | ${ground_m.toFixed(2)} m`);
}

function groundToMap() {
  const scale = Number(document.getElementById("scale").value);
  const groundDistance = Number(document.getElementById("groundDistance").value);
  const groundUnit = document.getElementById("groundUnit").value;

  if (!scale || !groundDistance) {
    show("mapResult", "Please enter scale and distance.");
    return;
  }

  // convert ground to meters
  let ground_m;
  if (groundUnit === "km") ground_m = groundDistance * 1000;
  else if (groundUnit === "m") ground_m = groundDistance;
  else if (groundUnit === "nm") ground_m = groundDistance * 1852;

  // map distance in meters on paper
  const map_m = ground_m / scale;
  const map_cm = map_m * 100;
  const map_mm = map_m * 1000;

  show("mapResult",
    `Map distance ≈ ${map_cm.toFixed(2)} cm | ${map_mm.toFixed(1)} mm`);
}

/***********************
 * Feet ⇄ Meters       *
 ***********************/
function feetToMeters() {
  const feet = Number(document.getElementById("feetInput").value);
  if (!Number.isFinite(feet)) {
    show("feetToMetersResult", "Enter a valid feet value.");
    return;
  }
  const meters = feet * 0.3048;
  show("feetToMetersResult", `${feet} ft = ${meters.toFixed(2)} m`);
}

function metersToFeet() {
  const meters = Number(document.getElementById("metersInput").value);
  if (!Number.isFinite(meters)) {
    show("metersToFeetResult", "Enter a valid meters value.");
    return;
  }
  const feet = meters / 0.3048;
  show("metersToFeetResult", `${meters} m = ${feet.toFixed(2)} ft`);
}

/***************************
 * DMS ⇄ Decimal Degrees   *
 ***************************/
function dmsToDecimal() {
  try {
    const deg = Number(document.getElementById("dmsDeg").value);
    const min = document.getElementById("dmsMin").value;
    const sec = document.getElementById("dmsSec").value;
    const hem = document.getElementById("dmsHemisphere").value;

    const dec = dmsPartsToDecimal(deg, min, sec, hem);
    show("dmsToDecimalResult", `Decimal degrees: ${dec.toFixed(8)}°`);
  } catch (e) {
    show("dmsToDecimalResult", e.message);
  }
}

function decimalToDms() {
  const dec = Number(document.getElementById("decimalInput").value);
  const axis = document.getElementById("decimalAxis").value; // lat or lon
  if (!Number.isFinite(dec)) {
    show("decimalToDmsResult", "Enter a valid decimal degree.");
    return;
  }
  const isLat = axis === "lat";
  // quick bounds guard
  const bounded = isLat ? clamp(dec, -90, 90) : clamp(dec, -180, 180);
  const {deg, min, sec, hem} = decimalToDmsParts(bounded, axis);
  show("decimalToDmsResult",
      `${bounded.toFixed(8)}° = ${deg}° ${min}′ ${sec.toFixed(3)}″ ${hem}`);
}

/**************************************
 * Distance between two DMS positions *
 **************************************/
function distanceDmsToDms() {
  try {
    // Point A
    const aLat = dmsPartsToDecimal(
      document.getElementById("aLatDeg").value,
      document.getElementById("aLatMin").value,
      document.getElementById("aLatSec").value,
      document.getElementById("aLatHem").value
    );
    const aLon = dmsPartsToDecimal(
      document.getElementById("aLonDeg").value,
      document.getElementById("aLonMin").value,
      document.getElementById("aLonSec").value,
      document.getElementById("aLonHem").value
    );

    // Point B
    const bLat = dmsPartsToDecimal(
      document.getElementById("bLatDeg").value,
      document.getElementById("bLatMin").value,
      document.getElementById("bLatSec").value,
      document.getElementById("bLatHem").value
    );
    const bLon = dmsPartsToDecimal(
      document.getElementById("bLonDeg").value,
      document.getElementById("bLonMin").value,
      document.getElementById("bLonSec").value,
      document.getElementById("bLonHem").value
    );

    // Simple bounds check (useful for typos)
    if (Math.abs(aLat) > 90 || Math.abs(bLat) > 90) throw new Error("Latitude must be between 0–90°.");
    if (Math.abs(aLon) > 180 || Math.abs(bLon) > 180) throw new Error("Longitude must be between 0–180°.");

    const km = haversineKm(aLat, aLon, bLat, bLon);
    const nm = km / 1.852;
    const m  = km * 1000;

    show("distanceResult",
      `Distance ≈ ${km.toFixed(3)} km | ${nm.toFixed(3)} NM | ${m.toFixed(0)} m
       (A: ${aLat.toFixed(6)}°, ${aLon.toFixed(6)}° → B: ${bLat.toFixed(6)}°, ${bLon.toFixed(6)}°)`);
  } catch (e) {
    show("distanceResult", e.message);
  }
}

/**************
 * Expose     *
 **************/
window.mapToGround = mapToGround;
window.groundToMap = groundToMap;
window.feetToMeters = feetToMeters;
window.metersToFeet = metersToFeet;
window.dmsToDecimal = dmsToDecimal;
window.decimalToDms = decimalToDms;
window.distanceDmsToDms = distanceDmsToDms;
