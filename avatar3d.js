/* PS1 / NDS big-head chibi. Three.js r128 UMD global, not modules. */
const OstraAvatar3D = (() => {
  const SKIN = 0xfaf3f0;
  const LEMON = 0xfff176;
  const BOOT = 0x4a5568;
  const CUFF = 0xf4f7fb;
  const DRESSES = [0xe7dfff, 0xd7e6ff, 0xeef3fb, 0x2c3a52, 0xf3d5de, 0xc9d6f0];
  const HAIR_STYLES = ["bob", "long", "twin", "hime", "drill"];
  const PROPS = ["crown", "pin", "muffler"];
  const NECK_TOP = 1.17;

  let host = null;
  let renderer = null;
  let scene = null;
  let camera = null;
  let actor = null;
  let figure = null;
  let body = null;
  let head = null;
  let spin = null;
  let raf = 0;
  let running = false;
  let popFrom = 0;
  let popUntil = 0;
  let popBase = 0;
  let observer = null;

  function mat(color, extra) {
    return new THREE.MeshLambertMaterial(Object.assign({ color: color, flatShading: false }, extra || {}));
  }

  function paint(hex, fallback) {
    const color = new THREE.Color(fallback);
    if (hex) color.set(hex);
    return color;
  }

  function darker(color) {
    const next = color.clone();
    const hsl = { h: 0, s: 0, l: 0 };
    next.getHSL(hsl);
    next.setHSL(hsl.h, hsl.s, Math.max(0, hsl.l * 0.8));
    return next;
  }

  function cssHex(color) {
    return "#" + color.getHexString();
  }

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function add(parent, geometry, color, x, y, z, rx, ry, rz) {
    const mesh = new THREE.Mesh(geometry, mat(color));
    mesh.position.set(x || 0, y || 0, z || 0);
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
    const right = name.indexOf("오드아이") !== -1 ? paint(eyes && (eyes.hex2 || eyes.hex), "#23262C") : left.clone();
    return [left, right];
  }

  function roundRect(g, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + radius, y);
    g.arcTo(x + w, y, x + w, y + h, radius);
    g.arcTo(x + w, y + h, x, y + h, radius);
    g.arcTo(x, y + h, x, y, radius);
    g.arcTo(x, y, x + w, y, radius);
    g.closePath();
  }

  function eyePath(g, left, top, mood, inner) {
    const w = 12;
    const h = 15;
    const right = left + w;
    const bottom = top + h;
    g.beginPath();
    if (mood === "sleepy") {
      const lid = top + 6;
      g.moveTo(left, lid);
      g.lineTo(right, lid);
      g.quadraticCurveTo(right, bottom, left + w / 2, bottom);
      g.quadraticCurveTo(left, bottom, left, lid);
      g.closePath();
      return;
    }
    if (mood === "sly") {
      const outerX = left + (inner > 0 ? 0 : w);
      const innerX = left + (inner > 0 ? w : 0);
      g.moveTo(outerX, top + 1);
      g.lineTo(innerX, top + 5);
      g.quadraticCurveTo(innerX, bottom, left + w / 2, bottom - 1);
      g.quadraticCurveTo(outerX, bottom, outerX, top + 1);
      g.closePath();
      return;
    }
    roundRect(g, left, top, w, h, mood === "cute" ? 6 : 4);
  }

  function drawEye(g, cx, color, mood, inner) {
    const left = cx - 6;
    const top = 65;
    const dark = darker(color);
    g.fillStyle = cssHex(color);
    eyePath(g, left, top, mood, inner);
    g.fill();
    g.save();
    eyePath(g, left, top, mood, inner);
    g.clip();
    g.fillStyle = cssHex(dark);
    g.fillRect(left, top, 12, 3);
    g.restore();
    g.fillStyle = "#FFFFFF";
    const hx = inner > 0 ? left + 7 : left + 3;
    g.fillRect(hx, mood === "sleepy" ? top + 6 : top + 1, 2, 2);
  }

  function faceTexture(eyes, impression) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 128;
    const g = canvas.getContext("2d");
    const mood = moodOf(impression);
    const pair = eyePair(eyes);
    g.fillStyle = "#FAF3F0";
    g.fillRect(0, 0, 256, 128);
    // Canvas x=114 is the viewer's left, which is the character's right eye.
    drawEye(g, 114, pair[1], mood, 1);
    drawEye(g, 142, pair[0], mood, -1);
    g.fillStyle = "rgba(255, 160, 180, 0.55)";
    g.fillRect(104, 82, 5, 3);
    g.fillRect(152, 82, 5, 3);
    if (mood === "cute" || mood === "sly") {
      g.fillStyle = "rgba(210, 150, 160, 0.85)";
      g.fillRect(127, 86, 3, 1);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    return texture;
  }

  function bangs(parent, color, streak) {
    const center = add(parent, new THREE.ConeGeometry(0.2, 0.56, 4), color, 0, 0.24, 0.54, Math.PI, 0, 0);
    center.scale.z = 0.32;
    [-1, 1].forEach((side) => {
      const wing = add(
        parent,
        new THREE.ConeGeometry(0.18, 0.48, 4),
        side < 0 ? streak : color,
        side * 0.26,
        0.27,
        0.46,
        Math.PI,
        side * 0.35,
        0
      );
      wing.scale.z = 0.32;
    });
  }

  function sideLocks(parent, color, dark) {
    [-1, 1].forEach((side, index) => {
      const lock = add(
        parent,
        new THREE.ConeGeometry(0.14, 0.72, 4),
        index === 0 ? dark : color,
        side * 0.52,
        -0.08,
        0.22,
        Math.PI,
        0,
        side * -0.12
      );
      lock.scale.z = 0.55;
    });
  }

  function longHair(parent, color, dark) {
    const inner = add(parent, new THREE.CylinderGeometry(0.52, 0.46, 1.05, 8), dark, 0, -0.62, -0.18);
    inner.scale.set(1.05, 1, 0.48);
    const outer = add(parent, new THREE.CylinderGeometry(0.62, 0.54, 1.2, 8), color, 0, -0.7, -0.32);
    outer.scale.set(1.08, 1, 0.42);
  }

  function backHair(parent, style, color, dark) {
    if (style === "bob") {
      [
        { x: 0, y: -0.36, z: -0.34, rz: 0, ry: 0 },
        { x: -0.3, y: -0.28, z: -0.2, rz: 0.28, ry: 0.35 },
        { x: 0.3, y: -0.28, z: -0.2, rz: -0.28, ry: -0.35 },
      ].forEach((chunk, index) => {
        const mesh = add(parent, new THREE.CylinderGeometry(0.26, 0.3, 0.4, 8), index === 1 ? dark : color, chunk.x, chunk.y, chunk.z, 0.35, chunk.ry, chunk.rz);
        mesh.scale.set(1.15, 1, 0.7);
      });
      return;
    }
    if (style === "long" || style === "hime") {
      longHair(parent, color, dark);
      if (style === "hime") {
        [-1, 1].forEach((side) => {
          add(parent, new THREE.BoxGeometry(0.16, 0.58, 0.18), color, side * 0.5, -0.2, 0.16);
        });
      }
      return;
    }
    if (style === "twin") {
      [-1, 1].forEach((side, index) => {
        const tone = index === 1 ? color : dark;
        const tail = add(parent, new THREE.ConeGeometry(0.2, 0.95, 4), tone, side * 0.62, 0.15 - 0.475, -0.25, Math.PI, 0, side * 0.22);
        tail.scale.z = 0.72;
        add(parent, new THREE.SphereGeometry(0.07, 6, 5), LEMON, side * 0.62, 0.2, -0.18);
        add(parent, new THREE.ConeGeometry(0.06, 0.12, 4), LEMON, side * 0.62 - 0.08, 0.12, -0.12, 0, 0, 0.8);
        add(parent, new THREE.ConeGeometry(0.06, 0.12, 4), LEMON, side * 0.62 + 0.08, 0.12, -0.12, 0, 0, -0.8);
      });
      return;
    }
    [-1, 1].forEach((side, index) => {
      const tone = index === 1 ? color : dark;
      [0, 1, 2].forEach((step) => {
        const curl = add(
          parent,
          new THREE.ConeGeometry(0.2 - step * 0.03, 0.24, 6),
          tone,
          side * 0.56,
          -0.15 - step * 0.14,
          -0.05,
          Math.PI,
          0,
          side * (0.3 + step * 0.18)
        );
        curl.scale.z = 0.85;
      });
    });
  }

  function accessory(parent, kind, dress) {
    if (kind === "crown") {
      [-0.12, 0, 0.12].forEach((x, index) => {
        add(parent, new THREE.ConeGeometry(index === 1 ? 0.07 : 0.05, index === 1 ? 0.16 : 0.11, 4), LEMON, x, 0.74, 0.04);
      });
      return;
    }
    if (kind === "pin") {
      add(parent, new THREE.SphereGeometry(0.045, 6, 5), LEMON, 0.48, 0.22, 0.22);
      add(parent, new THREE.ConeGeometry(0.07, 0.14, 4), LEMON, 0.4, 0.16, 0.24, 0, 0, 0.9);
      add(parent, new THREE.ConeGeometry(0.07, 0.14, 4), LEMON, 0.56, 0.16, 0.2, 0, 0, -0.7);
      return;
    }
    const scarf = dress.clone();
    scarf.offsetHSL(0, 0, scarf.getHSL({ h: 0, s: 0, l: 0 }).l > 0.7 ? -0.08 : 0.12);
    add(parent, new THREE.TorusGeometry(0.17, 0.042, 5, 8), scarf, 0, -0.52, 0.02, Math.PI / 2, 0, 0);
    add(parent, new THREE.ConeGeometry(0.055, 0.11, 4), LEMON, -0.07, -0.6, 0.16, 0, 0, 0.8);
    add(parent, new THREE.ConeGeometry(0.055, 0.11, 4), LEMON, 0.07, -0.6, 0.16, 0, 0, -0.8);
  }

  function collarColor(dress) {
    const hsl = { h: 0, s: 0, l: 0 };
    dress.getHSL(hsl);
    return hsl.l < 0.45 ? new THREE.Color(0xf7f4ff) : new THREE.Color(0x2c3a52);
  }

  function buildBody(dress) {
    body = new THREE.Group();
    figure.add(body);
    [-1, 1].forEach((side) => {
      add(body, new THREE.CylinderGeometry(0.17, 0.18, 0.07, 6), LEMON, side * 0.12, 0.035, 0.04);
      add(body, new THREE.CylinderGeometry(0.08, 0.16, 0.42, 6), BOOT, side * 0.12, 0.28, 0.04);
    });
    add(body, new THREE.CylinderGeometry(0.19, 0.42, 0.65, 8), dress, 0, 0.685, 0);
    add(body, new THREE.CylinderGeometry(0.4, 0.44, 0.06, 8), darker(dress), 0, 0.39, 0);
    add(body, new THREE.CylinderGeometry(0.22, 0.24, 0.055, 8), LEMON, 0, 0.6, 0);
    add(body, new THREE.ConeGeometry(0.045, 0.09, 4), LEMON, -0.07, 0.56, 0.22, 0, 0, 0.9);
    add(body, new THREE.ConeGeometry(0.045, 0.09, 4), LEMON, 0.07, 0.56, 0.22, 0, 0, -0.9);
    add(body, new THREE.CylinderGeometry(0.15, 0.2, 0.08, 8), collarColor(dress), 0, 0.98, 0);
    add(body, new THREE.CylinderGeometry(0.11, 0.13, 0.18, 6), SKIN, 0, 1.08, 0);
    [-1, 1].forEach((side) => {
      const arm = new THREE.Group();
      arm.position.set(side * 0.24, 0.9, 0.2);
      arm.rotation.z = side * 0.26;
      arm.rotation.x = 0.42;
      body.add(arm);
      add(arm, new THREE.CylinderGeometry(0.062, 0.068, 0.58, 6), darker(dress), 0, -0.29, 0);
      add(arm, new THREE.CylinderGeometry(0.078, 0.08, 0.08, 6), CUFF, 0, -0.5, 0);
      add(arm, new THREE.SphereGeometry(0.074, 8, 6), SKIN, 0, -0.62, 0.02);
    });
  }

  function buildDoll(data) {
    const hairHex = paint(data.hair && data.hair.hex, "#2C313A");
    const streak = paint(data.hair && (data.hair.hex2 || data.hair.hex), "#2C313A");
    const dark = darker(hairHex);
    const dress = new THREE.Color(pick(DRESSES));
    const style = pick(HAIR_STYLES);
    const prop = pick(PROPS);
    const height = Number(data.height) || 167;
    const span = Math.min(1, Math.max(0, (height - 150) / 35));
    const bodyScale = 0.9 + span * 0.18;

    buildBody(dress);
    body.scale.y = bodyScale;

    head = new THREE.Group();
    head.position.y = NECK_TOP * bodyScale + 0.49;
    figure.add(head);

    const volume = add(head, new THREE.SphereGeometry(0.67, 14, 12), hairHex, 0, 0.05, -0.14);
    volume.scale.set(1.03, 0.98, 1.02);
    const nape = add(head, new THREE.CylinderGeometry(0.36, 0.44, 0.32, 8), hairHex, 0, -0.32, -0.25);
    nape.scale.set(1.15, 0.8, 0.62);

    const texture = faceTexture(data.eyes || {}, data.impression);
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.6, 14, 12), mat(0xffffff, { map: texture }));
    face.scale.set(1.02, 0.92, 0.96);
    face.rotation.y = -Math.PI / 2;
    head.add(face);

    bangs(head, hairHex, streak);
    if (style !== "hime") sideLocks(head, hairHex, dark);
    backHair(head, style, hairHex, dark);
    accessory(head, prop, dress);
  }

  function disposeObject(object) {
    object.traverse((node) => {
      if (node.geometry) node.geometry.dispose();
      if (node.material) {
        if (node.material.map) node.material.map.dispose();
        node.material.dispose();
      }
    });
  }

  function clearFigure() {
    if (!figure) return;
    figure.children.slice().forEach((child) => {
      figure.remove(child);
      disposeObject(child);
    });
    body = null;
    head = null;
  }

  function resize() {
    if (!host || !renderer || !camera) return;
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(1);
    renderer.setSize(Math.max(64, Math.round(width / 2.5)), Math.max(64, Math.round(height / 2.5)), false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
  }

  function frame(now) {
    if (!running) return;
    raf = window.requestAnimationFrame(frame);
    const popping = now < popUntil;
    if (popping && !spin.dragging()) {
      const t = Math.min(1, (now - popFrom) / 350);
      actor.rotation.y = popBase + (1 - (1 - t) ** 3) * Math.PI * 2;
      actor.position.y = Math.sin(t * Math.PI) * 0.08;
    } else {
      spin.nudge();
      actor.position.y = Math.sin(now * 0.0016) * 0.035;
    }
    if (head) {
      head.rotation.z = Math.sin(now * 0.0011) * 0.04;
      head.rotation.x = Math.sin(now * 0.0008) * 0.025;
    }
    renderer.render(scene, camera);
  }

  function bindSpin(canvas) {
    let drag = false, px = 0, vel = 0.004;
    const on = (e) => {
      if (e.type === "pointerdown") { drag = true; px = e.clientX; vel = 0; host.classList.add("is-grabbing"); try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointers */ } }
      else if (e.type === "pointermove" && drag) { vel = (e.clientX - px) * 0.012; px = e.clientX; actor.rotation.y += vel; }
      else if (e.type !== "pointermove") { drag = false; host.classList.remove("is-grabbing"); }
    };
    ["pointerdown", "pointermove", "pointerup", "pointercancel"].forEach((type) => canvas.addEventListener(type, on));
    return { dragging: () => drag, nudge() { if (!drag) { actor.rotation.y += vel; vel += (0.004 - vel) * 0.045; } } };
  }

  function mount(node) {
    if (!node || renderer || !window.THREE) return;
    host = node;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false });
    } catch (err) {
      renderer = null;
      return;
    }
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(1);
    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    host.appendChild(canvas);
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0.25, 6.2);
    camera.lookAt(0, 0.1, 0);
    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const sun = new THREE.DirectionalLight(0xffffff, 0.35);
    sun.position.set(0.4, 2.4, 3.6);
    scene.add(sun);
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.52, 12),
      mat(0xd5e4fb, { transparent: true, opacity: 0.95, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -1.17;
    scene.add(shadow);
    actor = new THREE.Group();
    actor.rotation.y = 0.2;
    scene.add(actor);
    figure = new THREE.Group();
    figure.position.y = -1.18;
    figure.scale.setScalar(1.12);
    actor.add(figure);
    spin = bindSpin(canvas);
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
