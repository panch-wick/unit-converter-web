// Constants
const NM_TO_METERS = 1852;
const FT_TO_METERS = 0.3048;

// Remember scale between sessions
(function init() {
  const saved = localStorage.getItem("scale");
  if (saved) document.getElementById("scale").value = saved;
  document.getElementById("scale").addEventListener("input", (e) => {
    const v = parseFloat(e.target.value);
    if (!isNaN(v) && v > 0) localStorage.setItem("scale", v);
  });
})();

function getScale() {
  const v = parseFloat(document.getElementById("scale").value);
  return isNaN(v) || v <= 0 ? 250000 : v;
}

/* ---------- Map (cm/mm) → Ground (m/km/NM) ---------- */
function mapToGround() {
  const scale = getScale();
  const d = parseFloat(document.getElementById("mapDistance").value);
  const unit = document.getElementById("mapUnit").value;
  if (isNaN(d)) { alert("Enter map distance"); return; }

  // Convert map cm/mm to ground meters
  let meters;
  if (unit === "cm") meters = (d * scale) / 100;
  else if (unit === "mm") meters = (d * scale) / 1000;

  document.getElementById("groundResult").innerText =
    `${meters.toFixed(2)} m  |  ${(meters/1000).toFixed(3)} km  |  ${(meters/NM_TO_METERS).toFixed(3)} NM`;
}

/* ---------- Ground (km/m/NM) → Map (m/cm/mm) ---------- */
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

  // meters on map, then cm and mm
  const mapMeters = metersGround / scale;
  const mapCm = mapMeters * 100;
  const mapMm = mapMeters * 1000;

  document.getElementById("mapResult").innerHTML =
    `Map meters: ${mapMeters.toFixed(6)} m<br>` +
    `Map centimeters: ${mapCm.toFixed(2)} cm<br>` +
    `Map millimeters: ${mapMm.toFixed(2)} mm`;
}

/* ---------- Feet ⇄ Meters ---------- */
function feetToMeters() {
  const feet = parseFloat(document.getElementById("feetInput").value);
  if (isNaN(feet)) return;
  const meters = feet * FT_TO_METERS;
  document.getElementById("feetToMetersResult").innerText =
    `${feet} ft = ${meters.toFixed(3)} m`;
}

function metersToFeet() {
  const meters = parseFloat(document.getElementById("metersInput").value);
  if (isNaN(meters)) return;
  const feet = meters / FT_TO_METERS;
  document.getElementById("metersToFeetResult").innerText =
    `${meters} m = ${feet.toFixed(3)} ft`;
}

/* ---------- DMS ⇄ Decimal Degrees ---------- */
function dmsToDecimal() {
  const deg = parseFloat(document.getElementById("dmsDeg").value);
  const min = parseFloat(document.getElementById("dmsMin").value);
  const sec = parseFloat(document.getElementById("dmsSec").value);
  const hemi = document.getElementById("dmsHemisphere").value; // N/S/E/W

  if ([deg, min, sec].some(v => isNaN(v))) {
    alert("Please enter Degrees, Minutes, and Seconds.");
    return;
  }
  if (min < 0 || min >= 60 || sec < 0 || sec >= 60) {
    alert("Minutes and seconds must be between 0 and 59.999…");
    return;
  }

  const abs = Math.abs(deg) + (min / 60) + (sec / 3600);
  let decimal = abs;
  if (hemi === "S" || hemi === "W") decimal = -abs;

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

  const sign = dec < 0 ? -1 : 1;
  const hemi = sign < 0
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
