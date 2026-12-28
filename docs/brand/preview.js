const device = document.querySelector('[name="device"][value="mobile"]');

if (window.matchMedia("(max-width: 690px)").matches) {
  device.checked = true;
}

function selected(name) {
  return document.querySelector('input[name="' + name + '"]:checked').value;
}

function preview() {
  const design = selected("design");
  const theme = selected("theme");
  const device = selected("device");

  document.body.dataset.device = device;
  document.body.dataset.theme = theme;

  document.querySelector("#scenery").src = device + "-" + theme + ".png";
  document.querySelector("#logo").src = design + "/logo.svg";
  document.querySelector("#icon").src = design + "/favicon.svg";
  document.querySelector('link[rel="icon"]').href = design + "/favicon.svg";

  for (const link of document.querySelectorAll("[data-file]")) {
    const asset = link.dataset.file;

    link.href = design + "/" + asset + ".svg";
    link.download = "chronicular-" + design + "-" + asset + ".svg";
  }
}

document.addEventListener("change", preview);
preview();
