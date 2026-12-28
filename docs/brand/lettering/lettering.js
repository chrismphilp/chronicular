const inputs = document.querySelectorAll("input");
const phone = document.querySelector('input[value="mobile"]');
const wordmark = document.querySelector("#wordmark");
const scenery = document.querySelector("#scenery");
const download = document.querySelector("#download");
const localFile = location.protocol === "file:";

if (!localFile) {
  download.textContent = "Download SVG";
}

if (window.matchMedia("(max-width: 690px)").matches) {
  phone.checked = true;
}

for (const input of inputs) {
  if (input.name === "design" && input.value === location.hash.slice(1)) {
    input.checked = true;
  }
}

function selected(name) {
  return document.querySelector('input[name="' + name + '"]:checked').value;
}

function updatePreview() {
  const design = selected("design");
  const theme = selected("theme");
  const device = selected("device");

  document.body.dataset.theme = theme;
  document.body.dataset.device = device;
  scenery.src = `../${device}-${theme}.png`;
  wordmark.src = `${design}.svg`;
  download.href = wordmark.src;

  if (!localFile) {
    download.download = `chronicular-${design}.svg`;
  }

  history.replaceState(null, "", "#" + design);
}

document.addEventListener("change", updatePreview);
updatePreview();
