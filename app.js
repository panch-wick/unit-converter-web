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
 * - deg must be provided (number)
 * - min/sec can be blank -> treated as 0
 * - Hemisphere N/E positive, S/W negative
 */
function dmsPartsToDecimal(deg, min, sec, hem) {
  const D = parseFloat(deg);
  const M = (min === "" || min == null) ? 0 : parseFloat(min);
  const S = (sec === "" || sec == null) ? 0 : parseFloat(sec);

  if (!Number.isFinite(D)) throw new Error("Degrees must be a number.");
  if (!Number.isFinite(M) || M < 0) throw new Error("Minutes must be ≥ 0.");
  if (!Number.isFinite(S) || S < 0) throw new Error("Seconds must be ≥ 0.");

  const H = String(hem).trim().toUpperCase();
  if (!["N","S","E","W"].includes(H)) throw new Error("Hemisphere must be N/S/E/W.");

  const abs = Math.abs(D) + M/60 + S/3600;
  const sign = (H === "S" || H === "W") ? -1 : 1;
  return sign * abs;
}

/** Convert decimal degrees to DMS parts + hemisphere */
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

/*************************
 * Map ⇄ Ground (unchanged)
 *************************/
function mapToGround() {
  const scale = Number(document.getElementById("scale").value);
  const mapDistance = Number(document.getElementById("mapDistance").value);
  const mapUnit = document.getElementById("mapUnit").value;

  if (!scale || !Number.isFinite(mapDistance)) {
    show("groundResult", "Please enter scale and map distance.");
    return;
  }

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

  if (!scale || !Number.isFinite(groundDistance)) {
    show("mapResult", "Please enter scale and ground distance.");
    return;
  }

  let ground_m;
  if (groundUnit === "km") ground_m = groundDistance * 1000;
  else if (groundUnit === "m") ground_m = groundDistance;
  else if (groundUnit === "nm") ground_m = groundDistance * 1852;

  const map_m = ground_m / scale;
  const map_cm = map_m * 100;
  const map_mm = map_m * 1000;

  show("mapResult",
    `Map distance ≈ ${map_cm.toFixed(2)} cm | ${map_mm.toFixed(1)} mm`);
}

/*************************
 * Universal Converter UI
 *************************/
function onCategoryChange() {
  const cat = document.getElementById("convCategory").value;
  document.getElementById("lengthPanel").style.display = (cat === "length") ? "" : "none";
  document.getElementById("anglePanel").style.display  = (cat === "angle")  ? "" : "none";
}

/* Show/hide angle input controls based on the 'from' selection */
function refreshAngleInputs() {
  const from = document.getElementById("angleFrom").value;
  const dec = document.getElementById("angleInputDecimal");
  const dms = document.getElementById("angleInputDms");
  if (from === "decimal") {
    dec.style.display = "";
    dms.style.display = "none";
  } else {
    dec.style.display = "none";
    dms.style.display = "";
  }
}

/***********************
 * Length conversions  *
 ***********************/
const LENGTH_TO_METERS = {
  mm: 0.001,
  cm: 0.01,
  m: 1,
  km: 1000,
  ft: 0.3048,
  nm: 1852
};

function convertLengthFlow() {
  const val = parseFloat(document.getElementById("lengthValue").value);
  const from = document.getElementById("lengthFrom").value;
  const to   = document.getElementById("lengthTo").value;

  if (!Number.isFinite(val)) {
    show("lengthResult", "Enter a valid number.");
    return;
  }

  const meters = val * LENGTH_TO_METERS[from];
  const outVal = meters / LENGTH_TO_METERS[to];

  // dynamic precision: more decimals for small results
  const digits = Math.abs(outVal) < 1 ? 6 : 4;
  show("lengthResult", `${val} ${from} = ${outVal.toFixed(digits)} ${to}`);
}

/***********************
 * Angle conversions   *
 ***********************/
function convertAngleFlow() {
  const from = document.getElementById("angleFrom").value;
  const to   = document.getElementById("angleTo").value;

  let decimal;
  if (from === "decimal") {
    decimal = parseFloat(document.getElementById("angleDecimalInput").value);
    if (!Number.isFinite(decimal)) {
      show("angleResult", "Enter a valid decimal degree.");
      return;
    }
  } else {
    // from DMS
    decimal = dmsPartsToDecimal(
      document.getElementById("angleDeg").value,
      document.getElementById("angleMin").value,
      document.getElementById("angleSec").value,
      document.getElementById("angleHem").value
    );
  }

  // Output
  if (to === "decimal") {
    show("angleResult", `Decimal degrees: ${decimal.toFixed(8)}°`);
  } else {
    const axis = (to === "dms_lat") ? "lat" : "lon";
    const {deg, min, sec, hem} = decimalToDmsParts(decimal, axis);
    show("angleResult", `${decimal.toFixed(8)}° = ${deg}° ${min}′ ${sec.toFixed(3)}″ ${hem}`);
  }
}

/***********************
 * Dispatch by category
 ***********************/
function convertUniversal() {
  const cat = document.getElementById("convCategory").value;
  if (cat === "length") convertLengthFlow();
  else convertAngleFlow();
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
 * Init       *
 **************/
window.addEventListener("DOMContentLoaded", () => {
  onCategoryChange();
  refreshAngleInputs();
});

/**************
 * Expose     *
 **************/
window.mapToGround = mapToGround;
window.groundToMap = groundToMap;
window.convertUniversal = convertUniversal;
window.onCategoryChange = onCategoryChange;
window.refreshAngleInputs = refreshAngleInputs;
window.distanceDmsToDms = distanceDmsToDms;
