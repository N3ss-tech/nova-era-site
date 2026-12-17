/*
 * Nova Era — portal 3D do hero.
 * Three.js 0.187.0, geometria procedural, sem modelos externos.
 * Carregado apenas quando há WebGL e o movimento não está reduzido.
 */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.187.0/+esm";

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    mat2 turn = mat2(1.6, 1.2, -1.2, 1.6);
    for (int i = 0; i < 4; i++) {
      value += amplitude * noise(p);
      p = turn * p;
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    vec2 p = vUv - 0.5;
    p.x *= 0.64;

    float r = length(p);
    float angle = atan(p.y, p.x);
    float t = uTime * 0.22;

    float swirlA = sin(angle * 4.0 + r * 20.0 - uTime * 0.85);
    float swirlB = sin(angle * 9.0 - r * 31.0 + uTime * 0.55);
    float cloud = fbm(vec2(p.x * 4.2 + t, p.y * 5.6 - t * 1.35) + vec2(sin(angle * 2.0 + uTime * 0.2) * 0.3));

    float energy = clamp(cloud * 0.98 + 0.16 * swirlA + 0.08 * swirlB + 0.06, 0.0, 1.4);

    vec3 deep = vec3(0.11, 0.052, 0.014);
    vec3 amber = vec3(0.82, 0.47, 0.12);
    vec3 gold = vec3(0.99, 0.81, 0.4);
    vec3 white = vec3(1.0, 0.96, 0.82);

    vec3 color = mix(deep, amber, smoothstep(0.12, 0.58, energy));
    color = mix(color, gold, smoothstep(0.48, 0.9, energy));

    float center = 1.0 - smoothstep(0.0, 0.42, r);
    float core = smoothstep(0.6, 0.95, energy + center * 0.42);
    color = mix(color, white, core);

    float edge = smoothstep(0.02, 0.56, r);
    color *= mix(1.0, 0.38, edge);

    float veins = smoothstep(0.84, 1.0, swirlA * 0.5 + 0.5 + cloud * 0.3) * (1.0 - smoothstep(0.2, 0.58, r));
    color += vec3(1.0, 0.9, 0.64) * veins * 0.55;

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function seededRandom(seed) {
  let state = seed >>> 0;
  return function random() {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function makeGlowTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(255, 246, 216, 1)");
  gradient.addColorStop(0.22, "rgba(250, 220, 148, 0.82)");
  gradient.addColorStop(0.55, "rgba(226, 176, 82, 0.24)");
  gradient.addColorStop(1, "rgba(226, 176, 82, 0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function addFrame(scene, random) {
  const blockSize = 0.48;
  const frameMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 0.35,
    roughness: 0.58
  });
  const frameGeometry = new THREE.BoxGeometry(blockSize, blockSize, 0.72);
  const cells = [];

  for (let row = 0; row <= 10; row += 1) {
    for (let column = -4; column <= 4; column += 1) {
      const isFrame = row === 0 || row === 10 || Math.abs(column) >= 3;
      if (isFrame) cells.push({ column, row });
    }
  }

  const frame = new THREE.InstancedMesh(frameGeometry, frameMaterial, cells.length);
  const dummy = new THREE.Object3D();
  const palette = [0x181614, 0x211d18, 0x121110, 0x2a231a, 0x1c1a18];
  const color = new THREE.Color();
  const warm = new THREE.Color(0x4a3719);

  cells.forEach(function (cell, index) {
    dummy.position.set(cell.column * 0.5, 0.55 + (cell.row + 0.5) * 0.5, 0);
    dummy.updateMatrix();
    frame.setMatrixAt(index, dummy.matrix);

    color.setHex(palette[Math.floor(random() * palette.length)]);
    if (Math.abs(cell.column) === 3) color.lerp(warm, 0.22 + random() * 0.16);
    frame.setColorAt(index, color);
  });
  frame.instanceMatrix.needsUpdate = true;
  if (frame.instanceColor) frame.instanceColor.needsUpdate = true;
  scene.add(frame);

  const goldMaterial = new THREE.MeshStandardMaterial({
    color: 0xd7ac54,
    metalness: 0.9,
    roughness: 0.28,
    emissive: 0x3d2909,
    emissiveIntensity: 0.55
  });
  const goldGeometry = new THREE.BoxGeometry(0.54, 0.54, 0.8);
  const goldPositions = [
    [-1.97, 0.8], [1.97, 0.8],
    [-1.97, 5.8], [1.97, 5.8],
    [-1.75, 3.3], [1.75, 3.3]
  ];
  const goldAccents = new THREE.InstancedMesh(goldGeometry, goldMaterial, goldPositions.length);
  goldPositions.forEach(function (position, index) {
    dummy.position.set(position[0], position[1], 0.02);
    dummy.updateMatrix();
    goldAccents.setMatrixAt(index, dummy.matrix);
  });
  goldAccents.instanceMatrix.needsUpdate = true;
  scene.add(goldAccents);

  const trimMaterial = new THREE.MeshStandardMaterial({
    color: 0xe0b75f,
    metalness: 0.85,
    roughness: 0.24,
    emissive: 0x8a5a18,
    emissiveIntensity: 0.9
  });

  const verticalTrim = new THREE.BoxGeometry(0.08, 4.64, 0.86);
  const horizontalTrim = new THREE.BoxGeometry(2.66, 0.08, 0.86);
  const leftTrim = new THREE.Mesh(verticalTrim, trimMaterial);
  leftTrim.position.set(-1.29, 3.3, 0.03);
  scene.add(leftTrim);

  const rightTrim = new THREE.Mesh(verticalTrim, trimMaterial);
  rightTrim.position.set(1.29, 3.3, 0.03);
  scene.add(rightTrim);

  const topTrim = new THREE.Mesh(horizontalTrim, trimMaterial);
  topTrim.position.set(0, 5.59, 0.03);
  scene.add(topTrim);

  const bottomTrim = new THREE.Mesh(horizontalTrim, trimMaterial);
  bottomTrim.position.set(0, 1.01, 0.03);
  scene.add(bottomTrim);
}

function addGround(scene, random, compact) {
  const rangeX = compact ? 6 : 7;
  const minZ = -2;
  const maxZ = compact ? 3 : 4;
  const cells = [];

  // Ilha em losango: fica dentro do enquadramento e evita arestas retas no canvas.
  for (let x = -rangeX; x <= rangeX; x += 1) {
    for (let z = minZ; z <= maxZ; z += 1) {
      const across = Math.abs(x) * 0.5;
      const front = Math.max(0, z) * 0.5;
      const back = Math.max(0, -z) * 0.5;
      if (across + front * 0.5 > 3.25) continue;
      if (across + back * 0.15 > 3.45) continue;
      cells.push({ x, z });
    }
  }

  const geometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 0.16,
    roughness: 0.86
  });
  const ground = new THREE.InstancedMesh(geometry, material, cells.length);
  const dummy = new THREE.Object3D();
  const palette = [0x151412, 0x1b1916, 0x11100e, 0x201d18, 0x17140f];
  const color = new THREE.Color();
  const warm = new THREE.Color(0x604619);

  cells.forEach(function (cell, index) {
    dummy.position.set(cell.x * 0.5, 0.3, cell.z * 0.5);
    dummy.updateMatrix();
    ground.setMatrixAt(index, dummy.matrix);

    color.setHex(palette[Math.floor(random() * palette.length)]);
    const worldX = cell.x * 0.5;
    const worldZ = cell.z * 0.5;
    const nearPortal = Math.abs(worldX) < 3.6 && worldZ > -1.6 && worldZ < 3.4;
    if (nearPortal) color.lerp(warm, 0.12 + random() * 0.2);
    if (random() < 0.018) color.setHex(0x6f5323);
    ground.setColorAt(index, color);
  });
  ground.instanceMatrix.needsUpdate = true;
  if (ground.instanceColor) ground.instanceColor.needsUpdate = true;
  scene.add(ground);

  // Monólitos ao fundo: dão profundidade e silhueta de mundo em blocos.
  const monolithGeometry = new THREE.BoxGeometry(1, 1, 1);
  const monolithMaterial = new THREE.MeshStandardMaterial({
    color: 0x171614,
    metalness: 0.22,
    roughness: 0.92
  });
  const monolithCount = compact ? 12 : 18;
  const monoliths = new THREE.InstancedMesh(monolithGeometry, monolithMaterial, monolithCount);

  for (let index = 0; index < monolithCount; index += 1) {
    const side = index % 2 === 0 ? -1 : 1;
    const width = 0.6 + random() * 0.85;
    const depth = 0.6 + random() * 0.85;
    const height = 2.2 + random() * 5.2;
    const x = side * (3.9 + random() * 2.2);
    const z = -2.4 - random() * 6.4;

    dummy.position.set(x, 0.55 + height / 2, z);
    dummy.scale.set(width, height, depth);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    monoliths.setMatrixAt(index, dummy.matrix);
  }
  dummy.scale.set(1, 1, 1);
  monoliths.instanceMatrix.needsUpdate = true;
  scene.add(monoliths);
}

function addFloatingBlocks(scene, random) {
  const geometry = new THREE.BoxGeometry(0.34, 0.34, 0.34);
  const darkMaterial = new THREE.MeshStandardMaterial({
    color: 0x221f1b,
    metalness: 0.45,
    roughness: 0.48
  });
  const goldMaterial = new THREE.MeshStandardMaterial({
    color: 0xd9af58,
    metalness: 0.9,
    roughness: 0.26,
    emissive: 0x3d2909,
    emissiveIntensity: 0.6
  });
  const specs = [
    [-2.85, 4.72, 0.65], [2.76, 4.28, 0.5], [2.92, 2.38, 0.85], [-2.92, 1.92, 0.6],
    [2.38, 5.86, -0.4], [-2.28, 5.96, -0.5], [2.62, 0.96, 1.35], [-2.68, 5.62, 0.2]
  ];

  return specs.map(function (spec, index) {
    const mesh = new THREE.Mesh(geometry, index % 3 === 0 ? goldMaterial : darkMaterial);
    const scale = index % 3 === 0 ? 0.86 : 0.95 + random() * 0.35;
    mesh.position.set(spec[0], spec[1], spec[2]);
    mesh.rotation.set(random() * 0.7, random() * Math.PI, random() * 0.5);
    mesh.scale.setScalar(scale);
    scene.add(mesh);

    return {
      mesh: mesh,
      baseY: spec[1],
      phase: random() * Math.PI * 2,
      speed: 0.32 + random() * 0.26,
      drift: 0.12 + random() * 0.08,
      spin: (index % 2 === 0 ? 1 : -1) * (0.16 + random() * 0.24)
    };
  });
}

function addParticles(scene, glowTexture, random, compact) {
  const count = compact ? 64 : 140;
  const positions = new Float32Array(count * 3);
  const data = [];

  for (let index = 0; index < count; index += 1) {
    const x = (random() - 0.5) * 8.4;
    const y = 0.7 + random() * 6.5;
    const z = -1.4 + random() * 4.8;
    positions[index * 3] = x;
    positions[index * 3 + 1] = y;
    positions[index * 3 + 2] = z;
    data.push({
      x: x,
      y: y,
      z: z,
      speed: 0.16 + random() * 0.34,
      sway: 0.05 + random() * 0.1,
      phase: random() * Math.PI * 2
    });
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    map: glowTexture,
    color: 0xffd98d,
    size: compact ? 0.11 : 0.13,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const points = new THREE.Points(geometry, material);
  scene.add(points);

  return { points: points, data: data, positions: positions, attribute: geometry.attributes.position };
}

export function createPortalScene(options) {
  const canvas = options.canvas;
  const container = options.container;
  const onReady = typeof options.onReady === "function" ? options.onReady : function () {};

  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance"
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050505, 0.026);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
  const random = seededRandom(187);
  const glowTexture = makeGlowTexture();

  let compact = false;
  let baseCameraZ = 12.2;
  let baseCameraY = 3.15;
  let targetY = 2.95;

  scene.add(new THREE.HemisphereLight(0xffe2ad, 0x0a0a08, 0.95));

  const keyLight = new THREE.DirectionalLight(0xffdfa0, 2.5);
  keyLight.position.set(4.6, 8.2, 6.4);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xfff3d8, 1.35);
  rimLight.position.set(-5.2, 5.4, -4.2);
  scene.add(rimLight);

  const portalLight = new THREE.PointLight(0xffc35a, 32, 14, 2);
  portalLight.position.set(0, 3.25, 1.7);
  scene.add(portalLight);

  const floorLight = new THREE.PointLight(0xffb347, 11, 8, 2);
  floorLight.position.set(0, 0.9, 2.7);
  scene.add(floorLight);

  addFrame(scene, random);
  addGround(scene, random, false);

  const portalMaterial = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    toneMapped: true
  });
  const portalPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 4.5, 1, 1), portalMaterial);
  portalPlane.position.set(0, 3.3, 0.02);
  scene.add(portalPlane);

  const backGlowMaterial = new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0xf2c66b,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const backGlow = new THREE.Sprite(backGlowMaterial);
      backGlow.position.set(0, 3.3, -0.7);
    backGlow.scale.set(7.2, 7.2, 1);
  scene.add(backGlow);

  const frontGlowMaterial = new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0xffd88a,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending
  });
  const frontGlow = new THREE.Sprite(frontGlowMaterial);
      frontGlow.position.set(0, 3.3, 1.1);
    frontGlow.scale.set(3.8, 3.8, 1);
  frontGlow.renderOrder = 6;
  scene.add(frontGlow);

  let floaters = addFloatingBlocks(scene, random);
  let particles = addParticles(scene, glowTexture, random, false);

  const pointer = { x: 0, y: 0 };
  const pointerTarget = { x: 0, y: 0 };
  const timer = new THREE.Timer();
  timer.connect(document);

  let elapsed = 0;
  let running = false;
  let inView = true;
  let pageVisible = !document.hidden;
  let destroyed = false;

  function rebuildForWidth(width) {
    const nextCompact = width < 720;
    if (nextCompact === compact && floaters.length) return;
    compact = nextCompact;

    floaters.forEach(function (item) {
      scene.remove(item.mesh);
    });
    scene.remove(particles.points);
    particles.points.geometry.dispose();
    particles.points.material.dispose();

    floaters = addFloatingBlocks(scene, random);
    particles = addParticles(scene, glowTexture, random, compact);
  }

  function resize() {
    if (destroyed) return;
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const aspect = width / height;

    rebuildForWidth(width);

    if (width < 720) {
      compact = true;
      baseCameraZ = aspect < 0.74 ? 13.2 : 12.6;
      baseCameraY = 3.2;
      targetY = 3.05;
      camera.fov = 38;
    } else if (aspect < 0.78) {
      baseCameraZ = 12.9;
      baseCameraY = 3.18;
      targetY = 3.0;
      camera.fov = 36;
    } else {
      baseCameraZ = 12.2;
      baseCameraY = 3.15;
      targetY = 2.95;
      camera.fov = 34;
    }

    const pixelRatio = Math.min(window.devicePixelRatio || 1, compact ? 1.3 : 1.65);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);

    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  }

  function update(time, delta) {
    portalMaterial.uniforms.uTime.value = time;
    portalLight.intensity = 32 + Math.sin(time * 1.35) * 4;
    backGlowMaterial.opacity = 0.5 + Math.sin(time * 1.1) * 0.05;
    frontGlowMaterial.opacity = 0.12 + Math.sin(time * 1.5 + 0.6) * 0.03;

    pointer.x = THREE.MathUtils.damp(pointer.x, pointerTarget.x, 3.2, delta);
    pointer.y = THREE.MathUtils.damp(pointer.y, pointerTarget.y, 3.2, delta);

    camera.position.set(
      pointer.x * (compact ? 0.22 : 0.42),
      baseCameraY + pointer.y * (compact ? 0.1 : 0.17),
      baseCameraZ
    );
    camera.lookAt(0, targetY, 0);

    floaters.forEach(function (item) {
      item.mesh.position.y = item.baseY + Math.sin(time * item.speed * 1.6 + item.phase) * item.drift;
      item.mesh.rotation.y += item.spin * delta;
      item.mesh.rotation.x += item.spin * 0.35 * delta;
    });

    const positions = particles.positions;
    const data = particles.data;
    for (let index = 0; index < data.length; index += 1) {
      const item = data[index];
      item.y += item.speed * delta;
      if (item.y > 7.3) {
        item.y = 0.65;
        item.x = (random() - 0.5) * 8.4;
        item.z = -1.4 + random() * 4.8;
      }
      positions[index * 3] = item.x + Math.sin(time * 0.45 + item.phase) * item.sway;
      positions[index * 3 + 1] = item.y;
      positions[index * 3 + 2] = item.z;
    }
    particles.attribute.needsUpdate = true;
  }

  function frame() {
    if (!running || destroyed) return;
    timer.update();
    const delta = Math.min(timer.getDelta(), 0.05);
    elapsed += delta;
    update(elapsed, delta);
    renderer.render(scene, camera);
  }

  function syncRunning() {
    const shouldRun = inView && pageVisible && !destroyed;
    if (shouldRun === running) return;
    running = shouldRun;
    if (running) {
      timer.update();
      renderer.setAnimationLoop(frame);
    } else {
      renderer.setAnimationLoop(null);
    }
  }

  function onPointerMove(event) {
    if (event.pointerType === "touch") return;
    pointerTarget.x = THREE.MathUtils.clamp((event.clientX / window.innerWidth) * 2 - 1, -1, 1);
    pointerTarget.y = THREE.MathUtils.clamp(-((event.clientY / window.innerHeight) * 2 - 1), -1, 1);
  }

  function onPointerLeave() {
    pointerTarget.x = 0;
    pointerTarget.y = 0;
  }

  function onVisibilityChange() {
    pageVisible = !document.hidden;
    syncRunning();
  }

  function onContextLost(event) {
    event.preventDefault();
    running = false;
    renderer.setAnimationLoop(null);
    container.classList.remove("has-webgl");
  }

  function onContextRestored() {
    resize();
    update(elapsed, 0);
    renderer.render(scene, camera);
    container.classList.add("has-webgl");
    running = false;
    syncRunning();
  }

  const resizeObserver = "ResizeObserver" in window
    ? new ResizeObserver(function () {
        resize();
      })
    : null;

  const intersectionObserver = "IntersectionObserver" in window
    ? new IntersectionObserver(
        function (entries) {
          inView = entries.some(function (entry) {
            return entry.isIntersecting;
          });
          syncRunning();
        },
        { threshold: 0.02 }
      )
    : null;

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    running = false;
    renderer.setAnimationLoop(null);

    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("pointerleave", onPointerLeave);
    window.removeEventListener("blur", onPointerLeave);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    canvas.removeEventListener("webglcontextlost", onContextLost);
    canvas.removeEventListener("webglcontextrestored", onContextRestored);

    if (resizeObserver) resizeObserver.disconnect();
    if (intersectionObserver) intersectionObserver.disconnect();
    timer.disconnect();

    scene.traverse(function (object) {
      if (object.geometry) object.geometry.dispose();
      if (object.material) {
        if (Array.isArray(object.material)) object.material.forEach(function (material) { material.dispose(); });
        else object.material.dispose();
      }
    });
    glowTexture.dispose();
    renderer.dispose();
  }

  // Primeira pintura antes de revelar o canvas.
  resize();
  update(0, 0);
  renderer.render(scene, camera);
  onReady();

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerleave", onPointerLeave, { passive: true });
  window.addEventListener("blur", onPointerLeave);
  document.addEventListener("visibilitychange", onVisibilityChange);
  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", onContextRestored);

  if (resizeObserver) resizeObserver.observe(container);
  if (intersectionObserver) intersectionObserver.observe(container);

  syncRunning();

  return { destroy: destroy };
}
