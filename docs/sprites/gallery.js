const library = document.querySelector("ul");
const template = document.querySelector("template");
const search = document.querySelector("input");
const theme = document.querySelector("#theme");

function sourceLink(card, base, pose) {
  const link = card.querySelector("." + pose);

  link.href = base + "-" + pose + ".png";
  link.querySelector("img").src = link.href;
}

function replay(image) {
  for (const animation of image.getAnimations()) {
    animation.cancel();
  }

  image.animate([{ transform: "translateX(0)" }, { transform: "var(--last-frame)" }], {
    duration: 1100,
    easing: "steps(15)",
  });
}

function addGesture(card, base, name) {
  const link = card.querySelector(".strip");
  const button = card.querySelector(".gesture");
  const image = button.querySelector("img");

  link.href = base + "-placement.webp";
  // Double each source pixel, including the original frame padding.
  image.onload = () => {
    button.style.setProperty("--cell", image.naturalHeight * 2 + "px");
  };

  image.src = link.href;
  button.setAttribute("aria-label", "Replay " + name);
  button.onclick = () => replay(image);
}

function addFigure({ id, sprite, name, animated }) {
  const card = template.content.firstElementChild.cloneNode(true);
  const base = "../../public/art/figures/" + sprite;

  card.id = id;
  card.querySelector("h2").textContent = name;
  card.querySelector("code").textContent = id;
  sourceLink(card, base, "standing");
  sourceLink(card, base, "seated");

  if (animated) {
    addGesture(card, base, name);
  } else {
    card.querySelector(".gesture").remove();
    card.querySelector(".strip").remove();
  }

  library.append(card);
}

function normalise(text) {
  return text
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Mark}/gu, "");
}

function filterFigures() {
  const query = normalise(search.value);
  const exact = document.getElementById(query);

  for (const card of library.children) {
    const name = card.querySelector("h2").textContent;

    card.hidden = !normalise(name + " " + card.id).includes(query);

    if (exact?.parentElement === library) {
      card.hidden = card !== exact;
    }
  }

  const visible = library.querySelectorAll("li:not([hidden])").length;

  document.querySelector("[role=status]").textContent = `${visible} of ${library.children.length} figures`;
}

window.chronicularSprites.forEach(addFigure);
search.oninput = filterFigures;
filterFigures();
theme.onclick = () => {
  const night = document.body.classList.toggle("night");

  theme.textContent = "Night";

  if (night) {
    theme.textContent = "Day";
  }
};

document.querySelector("#replay").onclick = () => {
  for (const image of library.querySelectorAll("li:not([hidden]) .gesture img")) {
    replay(image);
  }
};
