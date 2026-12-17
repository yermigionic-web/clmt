/* Low-poly paper-doll viewer. Uses the Three.js r128 global (UMD), not modules. */
const OstraAvatar3D = (() => {
  const SKIN = 0xfff5f3;
  const BLUSH = 0xffb7c5;
  const LEMON = 0xfff176;
  const INK = 0x3a3344;
  const DRESSES = [0xe7dfff, 0xd7e6ff, 0xeef3fb, 0x2c3a52, 0xf3d5de, 0xc9d6f0];
  const HAIR_STYLES = ["bob", "long", "twin", "hime", "drill"];
  const PROPS = ["tiara", "ribbon", "monocle", "gem", "cape"];

  let host = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let actor = null;
  let figure = null;
  let head = null;
  let spin = null;
  let raf = 0;
  let running = false;
  let popFrom = 0;
  let popUntil = 0;
  let popBase = 0;
  let observer = null;

  function mat(color) {
    return new THREE.MeshStandardMaterial({
      color,
      flatShading: true,
      roughness: 0.85,
      metalness: 0.05,
    });
  }

  function paint(hex, fallback) {
    const color = new THREE.Color(fallback);
    if (hex) color.set(hex);
    return color;
  }

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function add(parent, geometry, color, x, y, z, rx, ry, rz) {
    const mesh = new THREE.Mesh(geometry, mat(color));
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx || 0, ry || 0, rz || 0);
    parent.add(mesh);
    return mesh;
  }

  function moodOf(text) {
    const line = String(text || "");
    if (/나른|올빼미|퇴폐|병약|도자기/.test(line)) return "sleepy";
    if (/고양이|여우|뱀|매|냉소|족제비/.test(line)) return "sly";
    if (/토끼|사슴|다람쥐|리트리버|수달/.test(line)) return "cute";
    return "soft";
  }

  function eyePair(eyes) {
    const name = eyes && eyes.name ? eyes.name : "";
    const left = paint(eyes && eyes.hex, "#23262C");
    const right = name.indexOf("오드아이") !== -1 ? paint(eyes.hex2 || eyes.hex, "#23262C") : left.clone();
    return [left, right];
  }

  function disposeObject(object) {
    object.traverse((node) => {
      if (node.geometry) node.geometry.dispose();
      if (node.material) node.material.dispose();
    });
  }

  function clearFigure() {
    if (!figure) return;
    figure.children.slice().forEach((child) => {
      figure.remove(child);
      disposeObject(child);
    });
    head = null;
  }

  function bangs(parent, color, streak) {
    [-0.2, -0.07, 0.08, 0.22].forEach((x, index) => {
      add(parent, new THREE.ConeGeometry(0.1, 0.24, 5), index === 2 ? streak : color, x, 0.22, 0.4, Math.PI, 0, x * -0.35);
    });
  }

  function hairStyle(parent, style, color, streak) {
    if (style === "bob") {
      add(parent, new THREE.BoxGeometry(0.18, 0.5, 0.4), color, -0.5, -0.12, 0.02);
      add(parent, new THREE.BoxGeometry(0.18, 0.5, 0.4), streak, 0.5, -0.12, 0.02);
      return;
    }
    if (style === "long") {
      add(parent, new THREE.BoxGeometry(0.72, 1.15, 0.1), color, 0, -0.42, -0.34);
      add(parent, new THREE.BoxGeometry(0.16, 0.7, 0.12), streak, 0.34, -0.2, -0.2);
      return;
    }
    if (style === "twin") {
      [-1, 1].forEach((side, index) => {
        const tone = index === 1 ? streak : color;
        add(parent, new THREE.IcosahedronGeometry(0.2, 0), tone, side * 0.62, 0.08, 0.02);
        add(parent, new THREE.ConeGeometry(0.08, 0.16, 6), LEMON, side * 0.62, 0.28, 0.02);
      });
      return;
    }
    if (style === "hime") {
      add(parent, new THREE.BoxGeometry(0.12, 0.72, 0.14), color, -0.4, -0.28, 0.16);
      add(parent, new THREE.BoxGeometry(0.12, 0.72, 0.14), streak, 0.4, -0.28, 0.16);
      add(parent, new THREE.BoxGeometry(0.62, 0.85, 0.1), color, 0, -0.36, -0.32);
      return;
    }
    [-1, 1].forEach((side, index) => {
      const tone = index === 1 ? streak : color;
      [0, 1, 2].forEach((step) => {
        add(parent, new THREE.ConeGeometry(0.16 - step * 0.03, 0.16, 6), tone, side * 0.58, -0.02 - step * 0.12, 0.02, 0, 0, side * 0.9);
      });
    });
  }

  function face(parent, eyes, impression) {
    const mood = moodOf(impression);
    const [leftColor, rightColor] = eyePair(eyes);
    const eyeScale = mood === "cute" ? 1.15 : 1;
    [-1, 1].forEach((side) => {
      const group = new THREE.Group();
      group.position.set(side * 0.2, 0.06, 0.5);
      group.scale.setScalar(eyeScale);
      if (mood === "sly") group.rotation.z = side * -0.42;
      const gem = add(group, new THREE.CylinderGeometry(0.084, 0.084, 0.045, 6), side < 0 ? leftColor : rightColor, 0, 0, 0, Math.PI / 2, 0, 0);
      gem.rotation.y = Math.PI / 6;
      add(group, new THREE.BoxGeometry(0.028, 0.028, 0.02), 0xffffff, -0.02, 0.028, 0.03);
      if (mood === "sleepy") add(group, new THREE.BoxGeometry(0.18, 0.07, 0.05), SKIN, 0, 0.028, 0.03);
      if (mood === "sly") add(group, new THREE.BoxGeometry(0.12, 0.03, 0.03), INK, 0, 0.12, 0, 0, 0, side * 0.35);
      parent.add(group);
    });
    add(parent, new THREE.CylinderGeometry(0.08, 0.08, 0.02, 6), BLUSH, -0.28, -0.14, 0.46, Math.PI / 2, 0, 0.35);
    add(parent, new THREE.CylinderGeometry(0.08, 0.08, 0.02, 6), BLUSH, 0.28, -0.14, 0.46, Math.PI / 2, 0, -0.35);
    if (mood === "cute") add(parent, new THREE.ConeGeometry(0.05, 0.07, 3), 0xe38a9a, 0, -0.28, 0.5, Math.PI / 2, 0, Math.PI);
    else if (mood === "sly") add(parent, new THREE.BoxGeometry(0.1, 0.028, 0.03), 0xe38a9a, 0.02, -0.28, 0.5, 0, 0, -0.45);
    else add(parent, new THREE.BoxGeometry(mood === "sleepy" ? 0.12 : 0.08, 0.025, 0.03), 0xe38a9a, 0, -0.28, 0.5);
  }

  function accessory(parent, kind) {
    if (kind === "tiara") {
      [-0.12, 0, 0.12].forEach((x, index) => {
        add(parent, new THREE.ConeGeometry(index === 1 ? 0.07 : 0.05, index === 1 ? 0.16 : 0.11, 5), LEMON, x, 0.62, 0.08);
      });
      return;
    }
    if (kind === "ribbon") {
      add(parent, new THREE.BoxGeometry(0.1, 0.08, 0.06), LEMON, -0.55, 0.18, 0.08);
      add(parent, new THREE.ConeGeometry(0.08, 0.16, 5), LEMON, -0.66, 0.08, 0.08, 0, 0, 0.8);
      add(parent, new THREE.ConeGeometry(0.08, 0.16, 5), LEMON, -0.46, 0.06, 0.08, 0, 0, -0.5);
      return;
    }
    if (kind === "monocle") {
      add(parent, new THREE.TorusGeometry(0.095, 0.016, 5, 6), 0xe2c15a, 0.2, 0.06, 0.58);
      add(parent, new THREE.BoxGeometry(0.02, 0.16, 0.02), 0xe2c15a, 0.28, -0.08, 0.5);
      return;
    }
    if (kind === "gem") {
      add(parent, new THREE.IcosahedronGeometry(0.07, 0), 0xb7d4f5, 0, -0.78, 0.22);
      return;
    }
    add(parent, new THREE.BoxGeometry(0.78, 0.42, 0.08), 0x2c3a52, 0, -0.7, -0.28);
    add(parent, new THREE.BoxGeometry(0.7, 0.08, 0.16), 0xe7dfff, 0, -0.48, 0.02);
  }

  function buildDoll(data) {
    const hair = data.hair || {};
    const color = paint(hair.hex, "#2C313A");
    const streak = paint(hair.hex2 || hair.hex, "#2C313A");
    const dress = pick(DRESSES);
    const style = pick(HAIR_STYLES);
    const prop = pick(PROPS);
    const height = Number(data.height) || 167;
    const span = Math.min(1, Math.max(0, (height - 150) / 35));

    add(figure, new THREE.ConeGeometry(0.5, 0.78, 8), dress, 0, 0.5, 0);
    add(figure, new THREE.CylinderGeometry(0.18, 0.22, 0.24, 6), dress, 0, 1.0, 0);
    add(figure, new THREE.BoxGeometry(0.14, 0.07, 0.07), LEMON, 0, 0.84, 0.16);
    add(figure, new THREE.ConeGeometry(0.06, 0.12, 5), LEMON, -0.12, 0.78, 0.16, 0, 0, 0.9);
    add(figure, new THREE.ConeGeometry(0.06, 0.12, 5), LEMON, 0.12, 0.78, 0.16, 0, 0, -0.9);
    [-1, 1].forEach((side) => {
      add(figure, new THREE.CylinderGeometry(0.065, 0.07, 0.28, 6), SKIN, side * 0.32, 0.98, 0.04, 0, 0, side * -0.42);
      add(figure, new THREE.IcosahedronGeometry(0.075, 0), SKIN, side * 0.42, 0.86, 0.08);
    });

    head = new THREE.Group();
    head.position.set(0, 1.72, 0);
    figure.add(head);
    add(head, new THREE.IcosahedronGeometry(0.58, 1), SKIN, 0, 0, 0);
    const cap = add(head, new THREE.IcosahedronGeometry(0.66, 1), color, 0, 0.5, -0.08);
    cap.scale.set(1.06, 0.46, 1.02);
    bangs(head, color, streak);
    hairStyle(head, style, color, streak);
    face(head, data.eyes || {}, data.impression);
    accessory(head, prop);
    figure.scale.set(1, 0.92 + span * 0.16, 1);
  }

  function resize() {
    if (!host || !renderer || !camera) return;
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }

  function frame(now) {
    if (!running) return;
    raf = window.requestAnimationFrame(frame);
    const popping = now < popUntil;
    if (popping && !spin.dragging()) {
      const t = Math.min(1, (now - popFrom) / 350);
      actor.rotation.y = popBase + (1 - (1 - t) ** 3) * Math.PI * 2;
      actor.position.y = Math.sin(t * Math.PI) * 0.32;
    } else {
      spin.nudge();
      actor.position.y = Math.sin(now * 0.0016) * 0.045;
    }
    if (head) {
      head.rotation.z = Math.sin(now * 0.0011) * 0.05;
      head.rotation.x = -0.06 + Math.sin(now * 0.0008) * 0.035;
    }
    renderer.render(scene, camera);
  }

  function bindSpin(canvas) {
    let drag = false, px = 0, vel = 0.005;
    const on = (e) => {
      if (e.type === "pointerdown") { drag = true; px = e.clientX; vel = 0; host.classList.add("is-grabbing"); try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointers */ } }
      else if (e.type === "pointermove" && drag) { vel = (e.clientX - px) * 0.012; px = e.clientX; actor.rotation.y += vel; }
      else if (e.type !== "pointermove") { drag = false; host.classList.remove("is-grabbing"); }
    };
    ["pointerdown", "pointermove", "pointerup", "pointercancel"].forEach((type) => canvas.addEventListener(type, on));
    return { dragging: () => drag, nudge() { if (!drag) { actor.rotation.y += vel; vel += (0.005 - vel) * 0.045; } } };
  }

  function mount(node) {
    if (!node || renderer || !window.THREE) return;
    host = node;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch (err) {
      renderer = null;
      return;
    }
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    host.appendChild(renderer.domElement);
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
    camera.position.set(0.42, 1.42, 4.15);
    camera.lookAt(0, 1.02, 0);
    scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    const sun = new THREE.DirectionalLight(0xffffff, 0.65);
    sun.position.set(-2.6, 4.4, 2.4);
    scene.add(sun);
    const rim = new THREE.PointLight(0xe7dfff, 0.35, 12);
    rim.position.set(2.4, 1.8, -1.6);
    scene.add(rim);
    add(scene, new THREE.CylinderGeometry(0.72, 0.78, 0.08, 6), 0xe4f0ff, 0, 0.04, 0);
    actor = new THREE.Group();
    actor.rotation.y = 0.42;
    scene.add(actor);
    figure = new THREE.Group();
    actor.add(figure);
    spin = bindSpin(renderer.domElement);
    observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();
  }

  function update(data, options) {
    if (!figure || !data) return;
    clearFigure();
    buildDoll(data);
    const pop = !options || options.pop !== false;
    popBase = actor.rotation.y;
    popFrom = performance.now();
    popUntil = pop ? popFrom + 350 : popFrom;
  }

  function resume() {
    if (!renderer || running) return;
    running = true;
    resize();
    raf = window.requestAnimationFrame(frame);
  }

  function pause() {
    running = false;
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
  }

  return { mount, update, resume, pause };
})();

window.OstraAvatar3D = OstraAvatar3D;
