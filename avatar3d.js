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

  function drawEye(g, cx, cy, color, mood, outer) {
    const dark = darker(color);
    let w = 26;
    let h = 20;
    if (mood === "cute") { w = 28; h = 26; }
    else if (mood === "sleepy") { w = 28; h = 14; }
    else if (mood === "sly") { w = 26; h = 16; }
    g.save();
    g.translate(cx, cy);
    if (mood === "sly") g.rotate(outer * -0.4);
    g.fillStyle = cssHex(color);
    if (mood === "sleepy") {
      g.beginPath();
      g.moveTo(-w / 2, 0);
      g.lineTo(w / 2, 0);
      g.quadraticCurveTo(w / 2, h * 0.95, 0, h * 0.95);
      g.quadraticCurveTo(-w / 2, h * 0.95, -w / 2, 0);
      g.closePath();
      g.fill();
      g.fillStyle = cssHex(dark);
      g.fillRect(-w / 2, -2, w, 3);
    } else {
      roundRect(g, -w / 2, -h / 2, w, h, 7);
      g.fill();
      g.lineWidth = 2;
      g.strokeStyle = cssHex(darker(dark));
      g.stroke();
      g.fillStyle = cssHex(dark);
      g.fillRect(-w / 2 + 2, -h / 2, w - 4, 4);
      g.fillStyle = "#FFFFFF";
      g.fillRect(-w * 0.22, -h * 0.28, 6, 5);
      if (mood === "cute") g.fillRect(w * 0.1, 0, 3, 3);
    }
    g.restore();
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
    // Increasing canvas x faces the character's right after the head yaw.
    drawEye(g, 142, 78, pair[0], mood, -1);
    drawEye(g, 114, 78, pair[1], mood, 1);
    g.fillStyle = "#FFB7C5";
    g.fillRect(128, 98, 8, 5);
    g.fillRect(112, 98, 8, 5);
    g.fillStyle = "#E7A0AE";
    if (mood === "sly") {
      g.save();
      g.translate(130, 104);
      g.rotate(-0.45);
      g.fillRect(0, 0, 9, 2);
      g.restore();
    } else if (mood === "cute") {
      g.fillRect(126, 104, 4, 3);
    } else {
      g.fillRect(122, 103, mood === "sleepy" ? 12 : 8, 2);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    return texture;
  }

  function bangs(parent, color, streak) {
    [
      { x: -0.24, y: 0.26, h: 0.2, r: 0.08, tone: color },
      { x: -0.12, y: 0.22, h: 0.26, r: 0.075, tone: streak },
      { x: 0, y: 0.16, h: 0.34, r: 0.065, tone: color },
      { x: 0.12, y: 0.22, h: 0.26, r: 0.075, tone: color },
      { x: 0.24, y: 0.26, h: 0.2, r: 0.08, tone: color },
    ].forEach((spec) => {
      const cone = add(parent, new THREE.ConeGeometry(spec.r, spec.h, 4), spec.tone, spec.x, spec.y, 0.7, Math.PI - 0.22, 0, spec.x * -0.45);
      cone.scale.z = 0.42;
    });
  }

  function sideLocks(parent, color, dark, long) {
    [-1, 1].forEach((side, index) => {
      const lock = add(
        parent,
        new THREE.ConeGeometry(long ? 0.14 : 0.12, long ? 0.86 : 0.64, 4),
        index === 0 ? dark : color,
        side * 0.62,
        long ? -0.32 : -0.2,
        0.24,
        Math.PI,
        0,
        side * 0.12
      );
      lock.scale.set(long ? 1.05 : 0.9, 1, 0.55);
    });
  }

  function backHair(parent, style, color, dark) {
    if (style === "bob") {
      const outer = add(parent, new THREE.SphereGeometry(0.48, 10, 8), color, 0, -0.2, -0.12);
      outer.scale.set(1.12, 0.58, 0.72);
      const inner = add(parent, new THREE.SphereGeometry(0.4, 8, 6), dark, 0, -0.16, -0.16);
      inner.scale.set(0.95, 0.42, 0.55);
      return;
    }
    if (style === "long") {
      const under = add(parent, new THREE.ConeGeometry(0.32, 1.05, 6), dark, 0, -0.55, -0.16, Math.PI, 0, 0);
      under.scale.set(1.35, 1, 0.55);
      const outer = add(parent, new THREE.ConeGeometry(0.36, 1.2, 6), color, 0, -0.62, -0.28, Math.PI, 0, 0);
      outer.scale.set(1.45, 1, 0.48);
      [-1, 1].forEach((side) => {
        const sideSheet = add(parent, new THREE.ConeGeometry(0.16, 0.9, 4), side < 0 ? dark : color, side * 0.4, -0.48, -0.02, Math.PI, 0, side * 0.15);
        sideSheet.scale.z = 0.6;
      });
      return;
    }
    if (style === "twin") {
      [-1, 1].forEach((side, index) => {
        const tone = index === 1 ? color : dark;
        add(parent, new THREE.SphereGeometry(0.13, 7, 6), tone, side * 0.58, 0.05, 0.1);
        const tail = add(parent, new THREE.ConeGeometry(0.16, 0.92, 5), tone, side * 0.64, -0.48, 0.06, Math.PI, 0, side * 0.16);
        tail.scale.z = 0.7;
      });
      return;
    }
    if (style === "hime") {
      const back = add(parent, new THREE.ConeGeometry(0.32, 0.7, 6), color, 0, -0.28, -0.26, Math.PI, 0, 0);
      back.scale.set(1.2, 1, 0.3);
      const under = add(parent, new THREE.ConeGeometry(0.26, 0.58, 5), dark, 0, -0.22, -0.2, Math.PI, 0, 0);
      under.scale.set(1.05, 1, 0.26);
      return;
    }
    [-1, 1].forEach((side, index) => {
      const tone = index === 1 ? color : dark;
      [0, 1, 2].forEach((step) => {
        const curl = add(
          parent,
          new THREE.ConeGeometry(0.15 - step * 0.025, 0.16, 6),
          tone,
          side * 0.68,
          0.06 - step * 0.15,
          0.02,
          Math.PI,
          0,
          side * (0.4 + step * 0.25)
        );
        curl.scale.z = 0.7;
      });
    });
  }

  function accessory(parent, kind, dress) {
    if (kind === "crown") {
      [-0.12, 0, 0.12].forEach((x, index) => {
        add(parent, new THREE.ConeGeometry(index === 1 ? 0.07 : 0.05, index === 1 ? 0.16 : 0.11, 4), LEMON, x, 0.6, 0.02);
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
    const skull = new THREE.Group();
    skull.scale.set(1.04, 0.92, 0.96);
    head.add(skull);

    const texture = faceTexture(data.eyes || {}, data.impression);
    const skullMesh = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), mat(0xffffff, { map: texture }));
    skullMesh.rotation.y = -Math.PI / 2;
    skull.add(skullMesh);

    const cap = add(skull, new THREE.SphereGeometry(0.67, 12, 10), hairHex, 0, 0.34, -0.05);
    cap.scale.set(1.06, 0.5, 0.92);
    const capDark = add(skull, new THREE.SphereGeometry(0.64, 10, 8), dark, 0, 0.26, -0.12);
    capDark.scale.set(0.98, 0.42, 0.8);
    bangs(skull, hairHex, streak);
    sideLocks(skull, hairHex, dark, style === "hime");
    backHair(skull, style, hairHex, dark);
    accessory(skull, prop, dress);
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
