import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildArtifact, type Artifact, type Kit } from './artifacts';
import { artifactPosition, LATTICE_Z, RING_C, RING_R, type Shot } from './path';

/**
 * O palco do universo ATS: um único canvas fixo atrás do site inteiro.
 * - Câmera amortecida rumo ao plano pedido pela rolagem (sem sequestrar a rolagem).
 * - Qualidade adaptativa: DPR limitado e reduzido se o FPS cair; partículas reduzidas em aparelho fraco.
 * - Pausa com a aba oculta; `dispose()` libera geometrias, materiais, texturas e o contexto WebGL.
 */

export interface UniverseOptions {
  tier: 'high' | 'low';
  products: { id: string; accent: string }[];
  onFirstFrame?: () => void;
}

export interface Universe {
  setShot(shot: Shot): void;
  setHighlight(id: string | null): void;
  resize(): void;
  /** Para o loop enquanto outra camada (o filme) cobre a cena inteira; retoma sem saltos. */
  setPaused(paused: boolean): void;
  dispose(): void;
  stats(): { fps: number; dpr: number; calls: number; triangles: number };
}

/** Azul da marca ATS (o A oficial). */
const ATS_BLUE = '#2E8BFF';

function makeGlowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.25, 'rgba(255,255,255,0.45)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** "ATS" desenhado num canvas, para a face frontal da esfera. */
function makeAtsTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d')!;
  g.font = '800 190px "IBM Plex Sans", "Segoe UI", Arial, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.shadowColor = 'rgba(46,139,255,0.9)';
  g.shadowBlur = 28;
  g.fillStyle = '#cfe4ff';
  g.fillText('ATS', 256, 136);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * A esfera ATS (o símbolo da marca, como no filme original): placas metálicas separadas por
 * frestas, o núcleo de energia azul por dentro e "ATS" na frente. As placas "respiram"
 * (abrem e fecham um pouco), revelando o núcleo.
 */
function buildLogo(kit: Kit) {
  const R = 1.35;
  const g = new THREE.Group();
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#0a2a66', emissive: ATS_BLUE, emissiveIntensity: 1.1, roughness: 0.5, metalness: 0 });
  // placas em metal escuro (como a esfera original), não no cromo claro dos artefatos
  const shell = new THREE.MeshStandardMaterial({ color: '#3a414b', metalness: 1, roughness: 0.28 });
  g.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.82, 40, 24), eyeMat));
  const plates: THREE.Mesh[] = [];
  const cols = 6;
  const rows = 4;
  const gap = 0.035;
  const phiLen = (Math.PI * 2) / cols;
  const thLen = Math.PI / rows;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      const geo = new THREE.SphereGeometry(R, 14, 8, i * phiLen + gap, phiLen - gap * 2, j * thLen + gap, thLen - gap * 2);
      const m = new THREE.Mesh(geo, shell);
      const ph = i * phiLen + phiLen / 2;
      const th = j * thLen + thLen / 2;
      // mesma parametrização do SphereGeometry: direção do centro da placa, para abrir "para fora"
      m.userData.dir = new THREE.Vector3(-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th));
      plates.push(m);
      g.add(m);
    }
  }
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(R * 1.25, R * 0.62),
    new THREE.MeshBasicMaterial({ map: makeAtsTexture(), transparent: true, depthWrite: false, toneMapped: false }),
  );
  label.position.set(0, 0.02, R * 1.16);
  g.add(label);
  g.userData.plates = plates;
  return { group: g, eyeMat };
}

/** Abre as placas da esfera: 0 = fechada, 1 = frestas largas mostrando o núcleo. */
function openSphere(group: THREE.Group, amount: number) {
  for (const m of group.userData.plates as THREE.Mesh[]) m.position.copy(m.userData.dir as THREE.Vector3).multiplyScalar(amount * 0.09);
}

export function createUniverse(canvas: HTMLCanvasElement, opts: UniverseOptions): Universe {
  const low = opts.tier === 'low';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !low, alpha: false, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor('#060709');

  const maxDpr = low ? 1.25 : 1.75;
  let dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#060709', low ? 0.024 : 0.019);
  const pmrem = new THREE.PMREMGenerator(renderer);
  // Mapa de ambiente pequeno: só alimenta reflexos do metal (256 px custa ~4x mais e não se vê).
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04, 0.1, 100, { size: low ? 64 : 128 }).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.9;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 160);

  // Luz: chave fria, recorte por trás e um ponto de luz que acompanha o produto em destaque.
  scene.add(new THREE.HemisphereLight('#9aa6b4', '#050607', 0.45));
  const key = new THREE.DirectionalLight('#ffffff', 2.1);
  key.position.set(6, 10, 8);
  const rim = new THREE.DirectionalLight('#88a0b8', 0.9);
  rim.position.set(-8, 5, -12);
  scene.add(key, rim);
  const focusLight = new THREE.PointLight(ATS_BLUE, 0, 9, 1.6);
  scene.add(focusLight);

  const kit: Kit = {
    metal: new THREE.MeshStandardMaterial({ color: '#d3d8de', metalness: 1, roughness: 0.22 }),
    graphite: new THREE.MeshStandardMaterial({ color: '#2b3036', metalness: 0.7, roughness: 0.42 }),
    dark: new THREE.MeshStandardMaterial({ color: '#101317', metalness: 0.5, roughness: 0.6 }),
    glowTexture: makeGlowTexture(),
  };

  // Piso: grade técnica que se apaga com a distância (shader barato, sem textura).
  const floorMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uColor: { value: new THREE.Color('#8fa3b6') } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 uColor; varying vec3 vW;
      float grid(vec2 p, float s){ vec2 g = abs(fract(p/s - 0.5) - 0.5)/fwidth(p/s); return 1.0 - min(min(g.x,g.y),1.0); }
      void main(){
        float d = length(vW.xz - vec2(0.0, -17.0));
        float fade = smoothstep(60.0, 8.0, d);
        float l = grid(vW.xz, 2.0)*0.22 + grid(vW.xz, 10.0)*0.35;
        gl_FragColor = vec4(uColor, l*fade*0.32);
      }`,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.6;
  scene.add(floor);

  // ── Núcleo ATS ────────────────────────────────────────────────────────────
  const core = new THREE.Group();
  const logo = buildLogo(kit);
  core.add(logo.group);
  const rings = [3.1, 3.75, 4.4].map((r, i) => {
    const ring = new THREE.Group();
    ring.add(new THREE.Mesh(new THREE.TorusGeometry(r, i === 1 ? 0.035 : 0.018, 10, 160), kit.metal));
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 16, 16),
      new THREE.MeshStandardMaterial({ color: ATS_BLUE, emissive: ATS_BLUE, emissiveIntensity: 2 }),
    );
    bead.position.x = r;
    ring.add(bead);
    ring.rotation.set(Math.PI / 2 + (i - 1) * 0.35, i * 0.6, 0);
    core.add(ring);
    return ring;
  });
  const coreGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: kit.glowTexture, color: ATS_BLUE, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  coreGlow.scale.set(9, 9, 1);
  coreGlow.position.z = -1.2;
  core.add(coreGlow);
  core.position.y = 0.2;
  scene.add(core);

  // ── Treliça de engenharia ─────────────────────────────────────────────────
  const lattice = new THREE.Group();
  const nx = 5, ny = 4, nz = 4, sp = 2.1;
  const bars: THREE.Matrix4[] = [];
  const nodes: THREE.Vector3[] = [];
  const v = (x: number, y: number, z: number) => new THREE.Vector3((x - (nx - 1) / 2) * sp, (y - (ny - 1) / 2) * sp, (z - (nz - 1) / 2) * sp);
  const tmp = new THREE.Object3D();
  const addBar = (a: THREE.Vector3, b: THREE.Vector3) => {
    tmp.position.copy(a).lerp(b, 0.5);
    tmp.lookAt(b);
    tmp.rotateX(Math.PI / 2);
    tmp.scale.set(1, a.distanceTo(b), 1);
    tmp.updateMatrix();
    bars.push(tmp.matrix.clone());
  };
  const segments: [THREE.Vector3, THREE.Vector3][] = [];
  for (let x = 0; x < nx; x++)
    for (let y = 0; y < ny; y++)
      for (let z = 0; z < nz; z++) {
        // Treliça incompleta (estrutura em construção): menos barras, mais leitura.
        if ((x + y * 2 + z * 3) % 5 === 0) continue;
        const p = v(x, y, z);
        nodes.push(p);
        if (x < nx - 1 && (y + z) % 2 === 0) { addBar(p, v(x + 1, y, z)); segments.push([p, v(x + 1, y, z)]); }
        if (y < ny - 1 && (x + z) % 2 === 1) { addBar(p, v(x, y + 1, z)); segments.push([p, v(x, y + 1, z)]); }
        if (z < nz - 1 && (x + y) % 2 === 0) { addBar(p, v(x, y, z + 1)); segments.push([p, v(x, y, z + 1)]); }
      }
  const barMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 6), kit.metal, bars.length);
  bars.forEach((m, i) => barMesh.setMatrixAt(i, m));
  const nodeMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.11, 0.11, 0.11), kit.graphite, nodes.length);
  nodes.forEach((p, i) => {
    tmp.position.copy(p);
    tmp.rotation.set(0, 0, 0);
    tmp.scale.set(1, 1, 1);
    tmp.updateMatrix();
    nodeMesh.setMatrixAt(i, tmp.matrix);
  });
  const pulseMat = new THREE.MeshStandardMaterial({ color: ATS_BLUE, emissive: ATS_BLUE, emissiveIntensity: 2.2 });
  const pulseCount = low ? 6 : 12;
  const pulses = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 10, 10), pulseMat, pulseCount);
  lattice.add(barMesh, nodeMesh, pulses);
  lattice.position.set(-1.5, 0.4, LATTICE_Z);
  lattice.rotation.y = 0.5;
  scene.add(lattice);

  // ── Anel do ecossistema ───────────────────────────────────────────────────
  const ring = new THREE.Group();
  const track = new THREE.Mesh(new THREE.TorusGeometry(RING_R, 0.02, 8, 256), kit.graphite);
  track.rotation.x = Math.PI / 2;
  track.position.set(RING_C[0], -2.45, RING_C[2]);
  ring.add(track);
  const beacon = new THREE.Group();
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 4.2, 16), kit.metal);
  mast.position.y = -0.5;
  const beaconLogo = buildLogo(kit);
  beaconLogo.group.scale.setScalar(0.32);
  beaconLogo.group.position.y = 1.95;
  const beaconGlow = new THREE.Sprite(coreGlow.material.clone());
  beaconGlow.scale.set(3.5, 3.5, 1);
  beaconGlow.position.y = 1.95;
  beacon.add(mast, beaconLogo.group, beaconGlow);
  beacon.position.set(RING_C[0], 0, RING_C[2]);
  ring.add(beacon);

  const artifacts: { id: string; a: Artifact; pos: THREE.Vector3; accent: THREE.Color; focus: number; spoke: THREE.Line }[] = [];
  opts.products.forEach((p, i) => {
    const a = buildArtifact(p.id, kit, p.accent);
    const [x, y, z] = artifactPosition(i, opts.products.length);
    a.group.position.set(x, y, z);
    a.group.lookAt(RING_C[0] + (x - RING_C[0]) * 3, y, RING_C[2] + (z - RING_C[2]) * 3);
    ring.add(a.group);
    // Raio de luz até o farol: a mesma engenharia ATS na origem de cada produto (não é integração entre eles).
    const spokeGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, -2.44, z), new THREE.Vector3(RING_C[0], -2.44, RING_C[2])]);
    const spoke = new THREE.Line(spokeGeo, new THREE.LineBasicMaterial({ color: p.accent, transparent: true, opacity: 0.18 }));
    ring.add(spoke);
    artifacts.push({ id: p.id, a, pos: new THREE.Vector3(x, y, z), accent: new THREE.Color(p.accent), focus: 0, spoke });
  });
  scene.add(ring);

  // ── Poeira de luz ─────────────────────────────────────────────────────────
  const dustCount = low ? 260 : 700;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 40;
    dustPos[i * 3 + 1] = Math.random() * 14 - 2.4;
    dustPos[i * 3 + 2] = 12 - Math.random() * 62;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ size: low ? 0.07 : 0.05, map: kit.glowTexture, color: '#aebccb', transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  scene.add(dust);

  // ── Câmera e estado ───────────────────────────────────────────────────────
  const intro = { pos: new THREE.Vector3(0, 2.8, 30), look: new THREE.Vector3(0, -1, 0) };
  const cur = { pos: intro.pos.clone(), look: intro.look.clone(), fov: 44 };
  const target = { pos: new THREE.Vector3(0, 0.35, 9), look: new THREE.Vector3(0, 0.15, 0), fov: 38 };
  let highlight: string | null = null;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener('pointermove', onPointer, { passive: true });

  const resize = () => {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();

  // ── Loop com qualidade adaptativa ─────────────────────────────────────────
  const clock = new THREE.Clock();
  let raf = 0;
  let running = true;
  let paused = false;
  let looping = false;
  let compiled = false;
  let frames = 0;
  let fpsWindow = 0;
  let fps = 60;
  let first = true;
  let lowStrikes = 0;
  const lattPulse = segments.map((_, i) => i);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const one = new THREE.Vector3(1, 1, 1);
  const pp = new THREE.Vector3();

  const frame = () => {
    if (!running || paused) {
      looping = false;
      return;
    }
    looping = true;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.1);
    const t = clock.elapsedTime;

    // Câmera amortecida (criticamente) rumo ao plano da rolagem; leve paralaxe do mouse no desktop.
    const k = 1 - Math.exp(-dt * 2.6);
    pointer.sx += (pointer.x - pointer.sx) * k;
    pointer.sy += (pointer.y - pointer.sy) * k;
    cur.pos.lerp(target.pos, k);
    cur.look.lerp(target.look, k);
    cur.fov += (target.fov - cur.fov) * k;
    camera.position.set(cur.pos.x + pointer.sx * 0.35, cur.pos.y - pointer.sy * 0.2, cur.pos.z);
    camera.lookAt(cur.look);
    if (Math.abs(camera.fov - cur.fov) > 0.01) {
      camera.fov = cur.fov;
      camera.updateProjectionMatrix();
    }

    // Núcleo
    logo.group.rotation.y = Math.sin(t * 0.35) * 0.22;
    logo.group.position.y = Math.sin(t * 0.8) * 0.06;
    logo.eyeMat.emissiveIntensity = 1.0 + Math.sin(t * 1.6) * 0.35;
    openSphere(logo.group, 0.5 + 0.5 * Math.sin(t * 0.45));
    rings.forEach((r, i) => (r.rotation.z = t * (0.12 + i * 0.05) * (i % 2 ? -1 : 1)));

    // Pulsos correndo pela treliça
    for (let i = 0; i < pulseCount; i++) {
      const seg = segments[lattPulse[(i * 7) % lattPulse.length]];
      const p = (t * 0.45 + i * 0.37) % 1;
      pp.copy(seg[0]).lerp(seg[1], p);
      m4.compose(pp, q, one);
      pulses.setMatrixAt(i, m4);
    }
    pulses.instanceMatrix.needsUpdate = true;

    // Artefatos: só animam os que podem estar na tela (economia em celular).
    for (const it of artifacts) {
      const want = highlight === it.id ? 1 : 0;
      it.focus += (want - it.focus) * k;
      if (it.pos.distanceToSquared(camera.position) < 900) it.a.update(t, it.focus);
      (it.spoke.material as THREE.LineBasicMaterial).opacity = 0.14 + it.focus * 0.5;
    }
    const focused = artifacts.find((a) => a.id === highlight);
    if (focused) {
      focusLight.color.lerp(focused.accent, k);
      focusLight.position.lerp(pp.copy(focused.pos).add(new THREE.Vector3(0, 1.6, 0)).addScaledVector(focused.pos.clone().sub(beacon.position).normalize(), 2.2), k);
      focusLight.intensity += (14 - focusLight.intensity) * k;
    } else {
      focusLight.intensity += (0 - focusLight.intensity) * k;
    }

    dust.rotation.y = t * 0.006;
    dust.position.y = Math.sin(t * 0.2) * 0.2;

    renderer.render(scene, camera);
    if (first) {
      first = false;
      opts.onFirstFrame?.();
    }

    // FPS: a cada ~2 s, reduz a resolução se o aparelho não acompanha; desliga a poeira em último caso.
    frames++;
    fpsWindow += dt;
    if (fpsWindow > 2) {
      fps = frames / fpsWindow;
      frames = 0;
      fpsWindow = 0;
      if (fps < 42) {
        lowStrikes++;
        if (dpr > 1) {
          dpr = Math.max(1, dpr - 0.25);
          renderer.setPixelRatio(dpr);
          resize();
        } else if (lowStrikes > 2 && dust.visible) {
          dust.visible = false;
        }
      } else lowStrikes = 0;
    }
  };

  const onVisibility = () => {
    if (document.hidden) {
      running = false;
      cancelAnimationFrame(raf);
    } else if (!running) {
      running = true;
      clock.getDelta();
      if (!looping && compiled) frame();
    }
  };
  document.addEventListener('visibilitychange', onVisibility);
  // Compila os shaders em paralelo (KHR_parallel_shader_compile) antes do primeiro quadro: sem
  // isso a compilação síncrona trava a página por ~1 s num celular médio.
  renderer
    .compileAsync(scene, camera)
    .catch(() => undefined)
    .then(() => {
      compiled = true;
      if (running) frame();
    });

  return {
    setShot(s) {
      target.pos.set(...s.pos);
      target.look.set(...s.look);
      target.fov = s.fov;
    },
    setHighlight(id) {
      highlight = id;
    },
    resize,
    setPaused(p) {
      if (p === paused) return;
      paused = p;
      if (p) {
        cancelAnimationFrame(raf);
        looping = false;
      } else if (running && !looping && compiled) {
        clock.getDelta();
        frame();
      }
    },
    stats: () => ({ fps: Math.round(fps), dpr, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }),
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointer);
      const mats = new Set<THREE.Material>();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => mats.add(x));
      });
      mats.forEach((m) => m.dispose());
      kit.glowTexture.dispose();
      envTex.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
