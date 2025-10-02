const NM_TO_METERS = 1852;
const FT_TO_METERS = 0.3048;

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

// Map → Ground
function mapToGround() {
  const scale = getScale();
  const d = parseFloat(document.getElementById("mapDistance").value);
  const unit = document.getElementById("mapUnit").value;
  if (isNaN(d)) { alert("Enter map distance"); return; }

  // convert map cm/mm to ground meters
  let meters = 0;
  if (unit === "cm") meters = (d * scale) / 100;
  else if (unit === "mm") meters = (d * scale) / 1000;

  const text =
    `${meters.toFixed(2)} m  |  ${(meters/1000).toFixed(3)} km  |  ${(meters/NM_TO_METERS).toFixed(3)} NM`;
  document.getElementById("groundResult").innerText = text;
}

// Ground (m/km/NM) → Map
function groundToMap() {
  const scale = getScale();
  const d = parseFloat(document.getElementById("groundDistance").value);
  const unit = document.getElementById("groundUnit").value;
  if (isNaN(d)) { alert("Enter ground distance"); return; }

  let meters = 0;
  if (unit === "km") meters = d * 1000;
  else if (unit === "m") meters = d;
  else if (unit === "nm") meters = d * NM_TO_METERS;

  const cm = (meters * 100) / scale;
  const mm = (meters * 1000) / scale;
  document.getElementById("mapResult").innerText =
    `${cm.toFixed(2)} cm on map  |  ${mm.toFixed(2)} mm`;
}

// Feet → Meters
function feetToMeters() {
  const feet = parseFloat(document.getElementById("feetInput").value);
  if (isNaN(feet)) return;
  const meters = feet * FT_TO_METERS;
  document.getElementById("feetToMetersResult").innerText =
    `${feet} ft = ${meters.toFixed(3)} m`;
}

// Meters → Feet
function metersToFeet() {
  const meters = parseFloat(document.getElementById("metersInput").value);
  if (isNaN(meters)) return;
  const feet = meters / FT_TO_METERS;
  document.getElementById("metersToFeetResult").innerText =
    `${meters} m = ${feet.toFixed(3)} ft`;
}
