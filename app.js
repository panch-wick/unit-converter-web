const NM_TO_METERS = 1852;
const FT_TO_METERS = 0.3048;

// remember scale between sessions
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

/* Map (cm/mm) → Ground (m/km/NM) */
function mapToGround() {
  const scale = getScale();
  const d = parseFloat(document.getElementById("mapDistance").value);
  const unit = document.getElementById("mapUnit").value;
  if (isNaN(d)) { alert("Enter map distance"); return; }

  let meters;
  if (unit === "cm") meters = (d * scale) / 100;
  else /* mm */       meters = (d * scale) / 1000;

  document.getElementById("groundResult").innerText =
    `${meters.toFixed(2)} m  |  ${(meters/1000).toFixed(3)} km  |  ${(meters/NM_TO_METERS).toFixed(3)} NM`;
}

/* Ground (km/m/NM) → Map (m/cm/mm) */
function groundToMap() {
  const scale = getScale();
  const d = parseFloat(document.getElementById("groundDistance").value);
  const unit = document.getElementById("groundUnit").value;
  if (isNaN(d)) { alert("Enter ground distance"); return; }

  let metersGround = 0;
  if (unit === "km") metersGround = d * 1000;
  else if (unit === "m") metersGround = d;
  else if (unit === "nm") metersGround = d * NM_TO_METERS;

  const mapMeters = metersGround / scale;
  const mapCm = mapMeters * 100;
  const mapMm = mapMeters * 1000;

  document.getElementById("mapResult").innerHTML =
    `Map meters: ${mapMeters.toFixed(6)} m<br>` +
    `Map centimeters: ${mapCm.toFixed(2)} cm<br>` +
    `Map millimeters: ${mapMm.toFixed(2)} mm`;
}

/* Feet ⇄ Meters */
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

/* ---------- DMS ⇄ Decimal ---------- */

// DMS → Decimal
function dmsToDecimal() {
  const deg = parseFloat(document.getElementById('dDeg').value);
  const min = parseFloat(document.getElementById('dMin').value);
  const sec = parseFloat(document.getElementById('dSec').value);
  const hem = document.getElementById('dHem').value;

  if ([deg, min, sec].some(v => isNaN(v))) { alert('Enter D, M, and S'); return; }
  if (min < 0 || min >= 60 || sec < 0 || sec >= 60) { alert('Minutes/seconds must be 0–59.999'); return; }

  let decimal = Math.abs(deg) + (min / 60) + (sec / 3600);
  if (hem === 'S' || hem === 'W') decimal *= -1;

  document.getElementById('dmsToDecResult').innerText =
    `Decimal: ${decimal.toFixed(6)}°`;
}

// Decimal → DMS
function decimalToDms() {
  const dec = parseFloat(document.getElementById('decInput').value);
  const axis = document.getElementById('axisSelect').value; // 'lat' or 'lon'
  if (isNaN(dec)) { alert('Enter decimal degrees'); return; }

  const sign = Math.sign(dec);
  let abs = Math.abs(dec);
  const deg = Math.floor(abs);
  abs = (abs - deg) * 60;
  const min = Math.floor(abs);
  const sec = (abs - min) * 60;

  let hem;
  if (axis === 'lat') hem = sign >= 0 ? 'N' : 'S';
  else                hem = sign >= 0 ? 'E' : 'W';

  document.getElementById('decToDmsResult').innerText =
    `DMS: ${deg}° ${min}' ${sec.toFixed(2)}" ${hem}`;
}
