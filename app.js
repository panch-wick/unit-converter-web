// ===== Constants =====
const NM_TO_METERS = 1852;
const FT_TO_METERS = 0.3048;

// ===== Persist scale =====
(function () {
  const scaleEl = document.getElementById("scale");
  const saved = localStorage.getItem("scale");
  if (saved) scaleEl.value = saved;
  scaleEl.addEventListener("input", (e) => {
    const v = parseFloat(e.target.value);
    if (!isNaN(v) && v > 0) localStorage.setItem("scale", v);
  });
})();

function getScale() {
  const v = parseFloat(document.getElementById("scale").value);
  if (isNaN(v) || v <= 0) {
    alert("Please enter a valid positive scale (e.g., 250000).");
    throw new Error("Invalid scale");
  }
  return v;
}

// ===== Map → Ground =====
function mapToGround() {
  const scale = getScale();
  const d = parseFloat(document.getElementById("mapDistance").value);
  const unit = document.getElementById("mapUnit").value;
  if (isNaN(d)) { alert("Enter map distance"); return; }

  // Map cm/mm → ground meters
  let meters;
  if (unit === "cm") meters = (d * scale) / 100;
  else if (unit === "mm") meters = (d * scale) / 1000;
  else { alert("Unknown map unit"); return; }

  document.getElementById("groundResult").innerText =
    `${meters.toFixed(2)} m  |  ${(meters/1000).toFixed(3)} km  |  ${(meters/NM_TO_METERS).toFixed(3)} NM`;
}

// ===== Ground → Map =====
function groundToMap() {
  const scale = getScale();
  const d = parseFloat(document.getElementById("groundDistance").value);
  const unit = document.getElementById("groundUnit").value;
  if (isNaN(d)) { alert("Enter ground distance"); return; }

  // Ground → meters
  let metersGround = 0;
  if (unit === "km") metersGround = d * 1000;
  else if (unit === "m") metersGround = d;
  else if (unit === "nm") metersGround = d * NM_TO_METERS;
  else { alert("Unknown ground unit"); return; }

  // meters on map, then cm and mm
  const mapMeters = metersGround / scale;
  const mapCm = mapMeters * 100;
  const mapMm = mapMeters * 1000;

  document.getElementById("mapResult").innerHTML =
    `Map meters: ${mapMeters.toFixed(6)} m<br>` +
    `Map centimeters: ${mapCm.toFixed(2)} cm<br>` +
    `Map millimeters: ${mapMm.toFixed(2)} mm`;
}

// ===== Feet ⇄ Meters =====
function feetToMeters() {
  const feet = parseFloat(document.getElementById("feetInput").value);
  if (isNaN(feet)) { alert("Enter feet"); return; }
  const meters = feet * FT_TO_METERS;
  document.getElementById("feetToMetersResult").innerText =
    `${feet} ft = ${meters.toFixed(3)} m`;
}

function metersToFeet() {
  const meters = parseFloat(document.getElementById("metersInput").value);
  if (isNaN(meters)) { alert("Enter meters"); return; }
  const feet = meters / FT_TO_METERS;
  document.getElementById("metersToFeetResult").innerText =
    `${meters} m = ${feet.toFixed(3)} ft`;
}

// ===== DMS ⇄ Decimal Degrees =====

// Tolerant parser: empty minutes/seconds default to 0; validates ranges.
function dmsToDecimal() {
  const deg = parseFloat(document.getElementById("dmsDeg").value);
  const minRaw = document.getElementById("dmsMin").value;
  const secRaw = document.getElementById("dmsSec").value;
  const hemi = document.getElementById("dmsHemisphere").value; // N/S/E/W

  if (isNaN(deg)) {
    alert("Enter degrees (°).");
    return;
  }

  const min = minRaw === "" ? 0 : parseFloat(minRaw);
  const sec = secRaw === "" ? 0 : parseFloat(secRaw);

  if (isNaN(min) || isNaN(sec)) {
    alert("Minutes/seconds must be numbers.");
    return;
  }
  if (min < 0 || min >= 60 || sec < 0 || sec >= 60) {
    alert("Minutes and seconds must be between 0 and 60 (non-inclusive).");
    return;
  }

  const sign = (hemi === "S" || hemi === "W") ? -1 : 1;
  const decimal = sign * (Math.abs(deg) + (min / 60) + (sec / 3600));

  document.getElementById("dmsToDecimalResult").innerText =
    `Decimal degrees: ${decimal.toFixed(6)}`;
}

function decimalToDms() {
  const dec = parseFloat(document.getElementById("decimalInput").value);
  const axis = document.getElementById("decimalAxis").value; // 'lat' or 'lon'

  if (isNaN(dec)) {
    alert("Enter a decimal degree value.");
    return;
  }

  // Axis-aware validation + hemisphere
  const limit = axis === "lat" ? 90 : 180;
  if (Math.abs(dec) > limit) {
    alert(`${axis === "lat" ? "Latitude" : "Longitude"} must be between -${limit} and ${limit}.`);
    return;
  }

  const hemi = dec < 0
    ? (axis === "lat" ? "S" : "W")
    : (axis === "lat" ? "N" : "E");

  let n = Math.abs(dec);
  const deg = Math.floor(n);
  n = (n - deg) * 60;
  const min = Math.floor(n);
  const sec = (n - min) * 60;

  document.getElementById("decimalToDmsResult").innerText =
    `${deg}° ${min}′ ${sec.toFixed(2)}″ ${hemi}`;
}

// Expose for inline onclick
window.mapToGround   = mapToGround;
window.groundToMap   = groundToMap;
window.feetToMeters  = feetToMeters;
window.metersToFeet  = metersToFeet;
window.dmsToDecimal  = dmsToDecimal;
window.decimalToDms  = decimalToDms;
