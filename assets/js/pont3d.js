// Autodiagnostic 3D : le rendu WebGL est facultatif, les contrôles restent utilisables sans lui.
const pillarsNames = ["finances", "marche", "equipe", "gouvernance", "strategie"];
const pillarsLabels = {
  finances: "finances",
  marche: "marché",
  equipe: "équipe",
  gouvernance: "gouvernance",
  strategie: "stratégie"
};
const pillarTitles = {
  finances: "Finances",
  marche: "Marché",
  equipe: "Équipe",
  gouvernance: "Gouvernance",
  strategie: "Stratégie"
};
const pillarExplanations = {
  finances: "Regardez les comptes disponibles, les hypothèses de prévision, les principaux coûts et le besoin de trésorerie.",
  marche: "Précisez les clients visés, leurs besoins, les solutions concurrentes et les éléments qui confirment la demande.",
  equipe: "Présentez les rôles clés, les compétences réunies, les responsabilités et les éventuels besoins de recrutement.",
  gouvernance: "Clarifiez la répartition des rôles, les règles de décision, le suivi de l’activité et les responsabilités.",
  strategie: "Reliez le positionnement, les priorités, les étapes prévues et les moyens nécessaires pour les atteindre."
};
const adviceByPillar = {
  finances: "Clarifiez vos hypothèses financières et reliez chaque prévision à ses éléments justificatifs.",
  marche: "Précisez vos segments, la demande visée et les éléments qui étayent votre lecture du marché.",
  equipe: "Présentez les responsabilités clés, les compétences réunies et les besoins de l’équipe.",
  gouvernance: "Rendez visibles les rôles, les règles de décision et les étapes de pilotage.",
  strategie: "Reliez votre positionnement, vos priorités et les moyens nécessaires à votre plan."
};
const pillarInputs = pillarsNames.map(name => document.querySelector("#" + name));
const pillarButtons = [...document.querySelectorAll("[data-pillar]")];
const defaultPillarValues = Object.fromEntries(pillarInputs.map(input => [input.id, Number(input.defaultValue)]));
const canvas = document.querySelector("#three-canvas");
const fallback = document.querySelector("#three-fallback");
let updatePillars = () => {};

function selectPillar(name) {
  if (!pillarExplanations[name]) return;

  pillarButtons.forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.pillar === name));
  });
  document.querySelector("#pillar-explanation-title").textContent = pillarTitles[name];
  document.querySelector("#pillar-explanation-text").textContent = pillarExplanations[name];
}

function recommendationFor(score) {
  if (score < 40) return "Diagnostic";
  if (score < 75) return "Dossier investisseur";
  return "Accompagnement levée";
}

function updateAssessment() {
  const values = Object.fromEntries(pillarsNames.map(name => [name, Number(document.querySelector("#" + name).value)]));
  const score = Math.round(Object.values(values).reduce((sum, value) => sum + value, 0) * 2);
  const weakest = pillarsNames.reduce((weak, name) => values[name] < values[weak] ? name : weak, pillarsNames[0]);
  const bridgeOpen = pillarsNames.every(name => values[name] >= 5);
  const recommendation = recommendationFor(score);

  document.querySelector("#score").textContent = score;
  document.querySelector("#weak-point").textContent = "Point à renforcer : " + pillarsLabels[weakest];
  document.querySelector("#advice").textContent = adviceByPillar[weakest];
  document.querySelector("#recommendation").textContent = recommendation;
  document.querySelector("#bridge-status").textContent = bridgeOpen ? "Pont continu" : "Pont interrompu";
  pillarInputs.forEach((input, index) => {
    document.querySelector('output[for="' + input.id + '"]').textContent = input.value;
    input.setAttribute("aria-valuetext", input.value + " sur 10");
  });

  const subject = encodeURIComponent("Mon diagnostic GUEZ CONSULTING");
  const body = encodeURIComponent(
    "Bonjour,\n\nVoici mon autodiagnostic GUEZ CONSULTING.\nScore : " + score + "/100\n" +
    "Point à renforcer : " + pillarsLabels[weakest] + "\n" +
    "Formule recommandée : " + recommendation + "\n"
  );
  const mailLink = document.querySelector("#score-mail");
  if (mailLink) mailLink.href = "mailto:mohamedtahaguezri@gmail.com?subject=" + subject + "&body=" + body;
  updatePillars(values);
}

pillarInputs.forEach(input => input.addEventListener("input", updateAssessment));
pillarButtons.forEach(button => {
  button.addEventListener("click", () => selectPillar(button.dataset.pillar));
});
const profiles = {
  fragile: { finances: 2, marche: 3, equipe: 3, gouvernance: 2, strategie: 3 },
  ready: { finances: 8, marche: 8, equipe: 9, gouvernance: 8, strategie: 9 }
};
document.querySelectorAll("[data-profile]").forEach(button => {
  button.addEventListener("click", () => {
    const values = profiles[button.dataset.profile];
    pillarInputs.forEach(input => {
      input.value = values[input.id];
    });
    updateAssessment();
  });
});
document.querySelector("#reset-assessment").addEventListener("click", () => {
  pillarInputs.forEach(input => {
    input.value = defaultPillarValues[input.id];
  });
  updateAssessment();
});
document.querySelector("#recommendation-cta").addEventListener("click", () => {
  document.querySelector("#home-plan").value = document.querySelector("#recommendation").textContent;
  const message = document.querySelector("#home-message");
  const context = `Autodiagnostic indicatif : ${document.querySelector("#score").textContent}/100. Pilier à renforcer : ${document.querySelector("#weak-point").textContent.replace("Point à renforcer : ", "")}.`;
  const previousContext = message.dataset.diagnosticContext;
  const existingMessage = previousContext
    ? message.value.replace(previousContext, "").trim()
    : message.value.trim();
  message.value = [existingMessage, context].filter(Boolean).join("\n\n");
  message.dataset.diagnosticContext = context;
});
updateAssessment();

try {
  const T = window.THREE;
  if (!T || !canvas) throw new Error("Three.js indisponible");
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  const scene = new T.Scene();
  scene.background = new T.Color(0x0f2b33);
  scene.fog = new T.Fog(0x0f2b33, 22, 48);
  const camera = new T.PerspectiveCamera(36, 1, .1, 100);
  scene.add(new T.HemisphereLight(0xcfe8ff, 0x0b2a2e, .9));
  const sun = new T.DirectionalLight(0xffd9a0, 1.3);
  sun.position.set(-6, 10, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 8, bottom: -8 });
  scene.add(sun);

  const mat = (color, extra) => new T.MeshStandardMaterial({ color, roughness: .55, ...extra });
  const add = (geometry, material, x, y, z, parent = scene) => {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const box = (w, h, d) => new T.BoxGeometry(w, h, d);

  const waterGeo = new T.PlaneGeometry(60, 40, 60, 40);
  const water = add(waterGeo, mat(0x14505a, { roughness: .25, metalness: .35, flatShading: true }), 0, -.6, 0);
  water.rotation.x = -Math.PI / 2;
  water.castShadow = false;

  // Rives : entreprise à gauche, investisseurs à droite
  [-5.2, 5.2].forEach(x => add(new T.CylinderGeometry(1.7, 2.1, 1.9, 7), mat(0x3d6b5c, { flatShading: true }), x, .25, 0));
  [[-5.8, .9, -.4], [-5, 1.5, .1], [-4.6, .7, .7]].forEach(([x, h, z]) => {
    add(box(.6, h, .6), mat(0xe8eee9), x, 1.2 + h / 2, z);
    add(box(.62, .08, .62), mat(0xdda85a), x, 1.24 + h, z);
  });
  const coins = [0, 1, 2].map(i => add(new T.CylinderGeometry(.45, .45, .16, 32),
    mat(0xf0bd62, { metalness: .3, roughness: .3, emissive: 0x6b4710 }), 5.3, 1.6 + i * .3, 0));

  function label(x, y, z, width = 1.7) {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 150;
    const texture = new T.CanvasTexture(c);
    const sprite = new T.Sprite(new T.SpriteMaterial({ map: texture, depthTest: false }));
    sprite.position.set(x, y, z);
    sprite.scale.set(width, width * 150 / 512, 1);
    scene.add(sprite);
    sprite.write = (text, color) => {
      const g = c.getContext("2d");
      g.clearRect(0, 0, 512, 150);
      g.fillStyle = "rgba(6,24,29,.85)";
      g.fillRect(0, 20, 512, 110);
      g.fillStyle = color;
      g.fillRect(0, 122, 512, 8);
      g.fillStyle = "#fff";
      g.font = "bold 54px system-ui, sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(text, 256, 74, 480);
      texture.needsUpdate = true;
    };
    return sprite;
  }
  label(-5.2, 3.6, 0, 2.4).write("Votre entreprise", "#e8eee9");
  label(5.2, 3.6, 0, 2.4).write("Investisseurs", "#f0bd62");

  const deckY = 1.2;
  [-3.25, 3.25].forEach(x => add(box(.9, .14, 1.2), mat(0xd9dfda), x, deckY, 0));
  const parts = pillarsNames.map((name, i) => {
    const x = -2.24 + i * 1.12;
    const material = mat(0xb5c8b6);
    const pylon = new T.Group();
    pylon.position.x = x;
    scene.add(pylon);
    [-.72, .72].forEach(z => add(box(.2, 1, .2), material, 0, .5, z, pylon));
    add(box(.24, .14, 1.64), material, 0, 1, 0, pylon);
    pylon.children.forEach(m => m.userData.pillarName = name);
    const deck = add(box(1.08, .14, 1.2), mat(0xd9dfda), x, deckY, 0);
    add(box(1.08, .02, .08), mat(0xdda85a), 0, .08, 0, deck);
    const tag = label(x, 3, i % 2 ? .9 : -.9, 1.25);
    return { name, x, pylon, material, deck, tag, value: 0, height: .2 };
  });

  // La bille représente le projet : elle s'arrête au premier pilier trop faible
  const orb = add(new T.SphereGeometry(.22, 24, 16), mat(0xffd27a, { emissive: 0xdd8a20 }), -3.5, 1.5, 0);
  orb.add(new T.PointLight(0xffc266, 1.2, 3.5));
  let travel = -3.5, limit = -3.5, selected = null;

  updatePillars = values => {
    parts.forEach(p => {
      p.value = values[p.name];
      const color = p.value < 5 ? "#ff7a62" : p.value >= 8 ? "#f0bd62" : "#9fd3b4";
      p.material.color.set(color);
      p.tag.write(pillarTitles[p.name] + "  " + p.value + "/10", color);
    });
    const weak = parts.find(p => p.value < 5);
    limit = weak ? weak.x - .75 : 3.5;
    if (travel > limit) travel = -3.5;
  };

  const views = { "Vue 3D": [-.45, .42, 14], "Face": [0, .14, 14], "Dessus": [0, 1.35, 15] };
  let goal = [...views["Vue 3D"]], now = [-1.1, .7, 20], focus = 0, focusNow = 0;
  const bar = document.createElement("div");
  bar.className = "view-bar";
  Object.keys(views).forEach(name => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = name;
    button.onclick = () => { goal = [...views[name]]; focus = 0; selected = null; };
    bar.append(button);
  });
  canvas.parentElement.append(bar);
  const focusOn = name => {
    selected = parts.find(p => p.name === name);
    focus = selected.x;
    goal[2] = 11;
  };
  pillarButtons.forEach(b => b.addEventListener("click", () => focusOn(b.dataset.pillar)));

  let start = null, last = null;
  const ray = new T.Raycaster();
  canvas.addEventListener("pointerdown", e => {
    start = last = [e.clientX, e.clientY];
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", e => {
    if (!last) return;
    goal[0] -= (e.clientX - last[0]) * .007;
    goal[1] = Math.max(.08, Math.min(1.35, goal[1] + (e.clientY - last[1]) * .005));
    last = [e.clientX, e.clientY];
  });
  canvas.addEventListener("pointerup", e => {
    if (start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 8) {
      const r = canvas.getBoundingClientRect();
      ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, camera);
      const hit = ray.intersectObjects(parts.flatMap(p => [...p.pylon.children, p.deck]))[0];
      if (hit) {
        const name = hit.object.userData.pillarName || parts.find(p => p.deck === hit.object).name;
        selectPillar(name);
        focusOn(name);
      }
    }
    start = last = null;
  });
  canvas.addEventListener("pointercancel", () => start = last = null);

  new ResizeObserver(() => {
    const { width, height } = canvas.parentElement.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }).observe(canvas.parentElement);

  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function render(ms) {
    requestAnimationFrame(render);
    const t = calm ? 0 : ms / 1000;
    const k = calm ? 1 : .07;
    now = now.map((v, i) => v + (goal[i] - v) * k);
    focusNow += (focus - focusNow) * k;
    const distance = now[2] * Math.max(1, 1.65 / camera.aspect);
    camera.position.set(focusNow + Math.sin(now[0]) * Math.cos(now[1]) * distance,
      1.2 + Math.sin(now[1]) * distance, Math.cos(now[0]) * Math.cos(now[1]) * distance);
    camera.lookAt(focusNow, 1.1, 0);
    parts.forEach(p => {
      p.height += (.25 + p.value * .2 - p.height) * (calm ? 1 : .1);
      p.pylon.scale.y = p.height;
      p.pylon.position.y = -.1;
      p.tag.visible = camera.aspect > 1.1;
      const ok = p.value >= 5;
      p.deck.position.y += ((ok ? deckY : -.75) - p.deck.position.y) * k;
      p.deck.rotation.z += ((ok ? 0 : .45) - p.deck.rotation.z) * k;
      p.material.emissive.set(p === selected ? 0x444444 : 0x000000);
    });
    const pos = waterGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 1.3 + t) * Math.cos(pos.getY(i) + t * .7) * .07);
    pos.needsUpdate = true;
    coins.forEach((c, i) => c.rotation.y = t + i);
    travel = calm ? limit : Math.min(limit, travel + .025);
    if (!calm && limit === 3.5 && travel >= 3.5) travel = -3.5;
    orb.position.set(travel, 1.5 + Math.abs(Math.sin(t * 4)) * .08, 0);
    renderer.render(scene, camera);
  }
  updateAssessment();
  requestAnimationFrame(render);
} catch (error) {
  fallback.hidden = false;
  canvas.setAttribute("aria-label", "La 3D est indisponible ; utilisez les curseurs du diagnostic.");
}

