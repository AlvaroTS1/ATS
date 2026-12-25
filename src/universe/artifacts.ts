import * as THREE from 'three';

/**
 * Um artefato 3D procedural por produto — cada um traduz a ideia do produto em forma,
 * com a cor de assinatura dele. Nada de modelo externo: tudo é geometria leve, reaproveitando
 * materiais e usando instancing onde há repetição.
 */

export interface Artifact {
  group: THREE.Group;
  /** t = segundos; focus = 0..1 (quão em destaque o artefato está). */
  update(t: number, focus: number): void;
}

export interface Kit {
  metal: THREE.MeshStandardMaterial;
  graphite: THREE.MeshStandardMaterial;
  dark: THREE.MeshStandardMaterial;
  glowTexture: THREE.Texture;
}

const accentMaterial = (hex: string, intensity = 1.4) =>
  new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: intensity, metalness: 0.2, roughness: 0.35 });

function glowSprite(kit: Kit, hex: string, size: number, opacity = 0.55) {
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: kit.glowTexture, color: hex, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  s.scale.set(size, size, 1);
  return s;
}

/** Pedestal comum: dá unidade ao anel sem repetir o artefato. */
function pedestal(kit: Kit, hex: string) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.5, 0.16, 48), kit.graphite);
  base.position.y = -1.32;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.018, 8, 96), accentMaterial(hex, 1.2));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -1.23;
  const halo = glowSprite(kit, hex, 4.2, 0.18);
  halo.position.y = -1.1;
  g.add(base, ring, halo);
  return g;
}

/** VOTRIX: corrente de blocos encadeados por hash; o bloco novo acende ao ser selado. */
function votrix(kit: Kit, hex: string): Artifact {
  const group = new THREE.Group();
  const blockGeo = new THREE.BoxGeometry(0.52, 0.52, 0.52);
  const link = new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8);
  const lit = accentMaterial(hex, 1.6);
  const blocks: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Mesh(blockGeo, i === 4 ? lit : kit.metal);
    const a = (i - 2) * 0.55;
    b.position.set(Math.sin(a) * 1.35, -0.55 + i * 0.36, Math.cos(a) * 0.35 - 0.2);
    b.rotation.y = a;
    blocks.push(b);
    group.add(b);
    if (i > 0) {
      const prev = blocks[i - 1].position;
      const l = new THREE.Mesh(link, lit);
      l.position.copy(prev).lerp(b.position, 0.5);
      l.lookAt(b.position);
      l.rotateX(Math.PI / 2);
      l.scale.y = prev.distanceTo(b.position) / 0.42;
      group.add(l);
    }
  }
  const glow = glowSprite(kit, hex, 1.8, 0.5);
  glow.position.copy(blocks[4].position);
  group.add(glow, pedestal(kit, hex));
  return {
    group,
    update(t, f) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
      lit.emissiveIntensity = 0.9 + pulse * (0.6 + f);
      (glow.material as THREE.SpriteMaterial).opacity = 0.25 + pulse * 0.35 * (0.5 + f);
      blocks.forEach((b, i) => (b.position.y += Math.sin(t * 1.4 + i) * 0.0009));
    },
  };
}

/** ANANKE: o infinito que une dois celulares; mensagens correm pela curva sem servidor. */
function ananke(kit: Kit, hex: string): Artifact {
  const group = new THREE.Group();
  class Lemniscate extends THREE.Curve<THREE.Vector3> {
    constructor() {
      super();
    }
    getPoint(u: number, target = new THREE.Vector3()) {
      const a = u * Math.PI * 2;
      const d = 1 + Math.sin(a) ** 2;
      return target.set((1.25 * Math.cos(a)) / d, 0.18 * Math.sin(a * 2), (1.25 * Math.sin(a) * Math.cos(a)) / d);
    }
  }
  const curve = new Lemniscate();
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.045, 10, true), accentMaterial(hex, 1.1));
  tube.rotation.x = Math.PI / 2.4;
  group.add(tube);
  const phoneGeo = new THREE.BoxGeometry(0.34, 0.62, 0.05);
  const screen = new THREE.MeshStandardMaterial({ color: '#0d1013', emissive: hex, emissiveIntensity: 0.15, roughness: 0.2 });
  for (const s of [-1, 1]) {
    const phone = new THREE.Group();
    const body = new THREE.Mesh(phoneGeo, kit.metal);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.29, 0.54), screen);
    face.position.z = 0.027;
    phone.add(body, face);
    phone.position.set(s * 1.0, 0.05, 0);
    phone.rotation.set(-0.15, -s * 0.5, 0);
    group.add(phone);
  }
  const msgGeo = new THREE.SphereGeometry(0.05, 12, 12);
  const msgMat = accentMaterial('#ffffff', 2);
  const msgs = Array.from({ length: 4 }, () => new THREE.Mesh(msgGeo, msgMat));
  msgs.forEach((m) => tube.add(m));
  group.add(pedestal(kit, hex));
  const p = new THREE.Vector3();
  return {
    group,
    update(t, f) {
      msgs.forEach((m, i) => {
        curve.getPoint(((t * (0.08 + f * 0.05) + i / msgs.length) % 1 + 1) % 1, p);
        m.position.copy(p);
      });
      screen.emissiveIntensity = 0.12 + 0.25 * f;
    },
  };
}

/** Comanda Certa: um QR em relevo; uma linha de leitura atravessa o código. */
function comanda(kit: Kit, hex: string): Artifact {
  const group = new THREE.Group();
  const n = 9;
  const cell = 0.2;
  const geo = new THREE.BoxGeometry(cell * 0.86, 0.12, cell * 0.86);
  const inst = new THREE.InstancedMesh(geo, kit.metal, n * n);
  const m = new THREE.Matrix4();
  let k = 0;
  const finder = (x: number, y: number) => {
    const inBox = (ox: number, oy: number) => x >= ox && x < ox + 3 && y >= oy && y < oy + 3;
    return inBox(0, 0) || inBox(n - 3, 0) || inBox(0, n - 3);
  };
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const on = finder(x, y) || rand() > 0.45;
      if (!on) continue;
      const h = finder(x, y) ? 1.6 : 0.6 + rand() * 1.4;
      m.compose(
        new THREE.Vector3((x - (n - 1) / 2) * cell, (h * 0.12) / 2, (y - (n - 1) / 2) * cell),
        new THREE.Quaternion(),
        new THREE.Vector3(1, h, 1),
      );
      inst.setMatrixAt(k++, m);
    }
  inst.count = k;
  const plate = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(n * cell + 0.3, 0.06, n * cell + 0.3), kit.dark);
  base.position.y = -0.03;
  plate.add(base, inst);
  plate.rotation.set(Math.PI / 2.6, 0, 0);
  plate.position.y = 0.05;
  const scan = new THREE.Mesh(
    new THREE.PlaneGeometry(n * cell + 0.4, 0.02),
    new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  const scanGlow = glowSprite(kit, hex, 0.9, 0.4);
  scanGlow.scale.set(2.4, 0.35, 1);
  scan.add(scanGlow);
  scan.rotation.x = -Math.PI / 2;
  scan.position.y = 0.2;
  plate.add(scan);
  group.add(plate, pedestal(kit, hex));
  return {
    group,
    update(t, f) {
      scan.position.z = Math.sin(t * (0.9 + f * 0.6)) * ((n * cell) / 2);
      (scan.material as THREE.MeshBasicMaterial).opacity = 0.5 + 0.4 * f;
    },
  };
}

/** ATS MEI: as folhas da declaração se organizam numa pilha conferida, com o selo de pronto. */
function mei(kit: Kit, hex: string): Artifact {
  const group = new THREE.Group();
  const sheetGeo = new THREE.BoxGeometry(1.15, 0.025, 1.5);
  const paper = new THREE.MeshStandardMaterial({ color: '#cfd5db', metalness: 0.1, roughness: 0.55 });
  const sheets: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const s = new THREE.Mesh(sheetGeo, i === 6 ? paper : kit.metal);
    sheets.push(s);
    group.add(s);
  }
  const lineMat = accentMaterial(hex, 1.3);
  for (let r = 0; r < 4; r++) {
    const l = new THREE.Mesh(new THREE.BoxGeometry(r === 0 ? 0.5 : 0.8, 0.006, 0.05), r === 0 ? lineMat : kit.graphite);
    l.position.set(-0.08 - (r === 0 ? 0.15 : 0), 0.016, -0.5 + r * 0.22);
    sheets[6].add(l);
  }
  const seal = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 10, 40), lineMat);
  seal.rotation.x = Math.PI / 2;
  seal.position.set(0.32, 0.03, 0.45);
  sheets[6].add(seal);
  const glow = glowSprite(kit, hex, 1.2, 0.35);
  glow.position.set(0.32, 0.12, 0.45);
  sheets[6].add(glow);
  group.rotation.x = 0.55;
  group.add(pedestal(kit, hex));
  group.children[group.children.length - 1].rotation.x = -0.55;
  return {
    group,
    update(t, f) {
      const order = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 0.6)) * (0.6 + 0.4 * f);
      sheets.forEach((s, i) => {
        const spread = (1 - order) * (i - 3);
        s.position.set(spread * 0.08, -0.35 + i * 0.07, spread * 0.05);
        s.rotation.y = spread * 0.09;
      });
      seal.rotation.z = t * 0.8;
    },
  };
}

/** ATS CAPITAL: colunas do mês que sobem com a linha do cálculo ligando os topos. */
function capital(kit: Kit, hex: string): Artifact {
  const group = new THREE.Group();
  const heights = [0.55, 0.8, 0.7, 1.05, 1.25, 1.55];
  const geo = new THREE.BoxGeometry(0.24, 1, 0.24);
  const cols = heights.map((h, i) => {
    const c = new THREE.Mesh(geo, i === heights.length - 1 ? accentMaterial(hex, 0.9) : kit.metal);
    c.position.set(-0.85 + i * 0.34, 0, 0);
    group.add(c);
    return c;
  });
  const lineMat = new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity: 0.95 });
  const lineGeo = new THREE.BufferGeometry().setFromPoints(cols.map(() => new THREE.Vector3()));
  const line = new THREE.Line(lineGeo, lineMat);
  group.add(line);
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.05, 0.6), kit.dark);
  base.position.y = -1.05;
  group.add(base, pedestal(kit, hex));
  const pos = lineGeo.attributes.position as THREE.BufferAttribute;
  return {
    group,
    update(t, f) {
      const grow = 0.75 + 0.25 * Math.sin(t * 0.7) * (0.5 + f * 0.5);
      cols.forEach((c, i) => {
        const h = heights[i] * grow;
        c.scale.y = h;
        c.position.y = -1.02 + h / 2;
        pos.setXYZ(i, c.position.x, -1.02 + h + 0.08, 0.13);
      });
      pos.needsUpdate = true;
    },
  };
}

/** Marte & Netuno: dois assistentes em órbita dentro do escudo hexagonal do Protocolo TITAN. */
function marteNetuno(kit: Kit, hex: string): Artifact {
  const group = new THREE.Group();
  const marte = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 40, 40),
    new THREE.MeshStandardMaterial({ color: '#b4674a', metalness: 0.55, roughness: 0.35, emissive: '#5a2414', emissiveIntensity: 0.5 }),
  );
  const netuno = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 40, 40),
    new THREE.MeshStandardMaterial({ color: '#4e6e96', metalness: 0.55, roughness: 0.3, emissive: '#16263d', emissiveIntensity: 0.6 }),
  );
  const shield = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.03, 6, 6), kit.metal);
  shield.rotation.x = Math.PI / 2;
  const shield2 = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.012, 6, 6), accentMaterial('#9fb7d6', 0.9));
  shield2.rotation.set(Math.PI / 2, 0, Math.PI / 6);
  const core = glowSprite(kit, hex, 1.4, 0.3);
  group.add(marte, netuno, shield, shield2, core, pedestal(kit, hex));
  return {
    group,
    update(t, f) {
      const a = t * (0.7 + f * 0.3);
      marte.position.set(Math.cos(a) * 0.62, 0.12 + Math.sin(a * 2) * 0.08, Math.sin(a) * 0.62);
      netuno.position.set(-Math.cos(a) * 0.62, -0.12 - Math.sin(a * 2) * 0.08, -Math.sin(a) * 0.62);
      shield.rotation.z = t * 0.15;
      shield2.rotation.z = -t * 0.2 + Math.PI / 6;
      shield2.position.y = Math.sin(t * 0.9) * 0.25;
    },
  };
}

/** Fusion Buy: opções convergem até uma gema facetada — a escolha recomendada. */
function fusionBuy(kit: Kit, hex: string): Artifact {
  const group = new THREE.Group();
  const gemMat = new THREE.MeshPhysicalMaterial({
    color: hex,
    metalness: 0.15,
    roughness: 0.08,
    transmission: 0,
    clearcoat: 1,
    emissive: hex,
    emissiveIntensity: 0.25,
    flatShading: true,
  });
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), gemMat);
  gem.scale.y = 1.35;
  const optGeo = new THREE.OctahedronGeometry(0.16, 0);
  const opts = [0, 1, 2].map(() => {
    const o = new THREE.Mesh(optGeo, kit.metal);
    group.add(o);
    return o;
  });
  const glow = glowSprite(kit, hex, 2.2, 0.35);
  group.add(gem, glow, pedestal(kit, hex));
  return {
    group,
    update(t, f) {
      gem.rotation.y = t * 0.5;
      const r = 1.25 - 0.35 * (0.5 + 0.5 * Math.sin(t * 0.9)) * (0.5 + f * 0.5);
      opts.forEach((o, i) => {
        const a = t * 0.6 + (i / 3) * Math.PI * 2;
        o.position.set(Math.cos(a) * r, Math.sin(t + i) * 0.2, Math.sin(a) * r);
        o.rotation.y = -t;
      });
      gemMat.emissiveIntensity = 0.18 + 0.3 * f;
    },
  };
}

/** Plaquinha de QR Code em relevo (padrão fixo, legível de longe como "QR"). */
function qrTag(kit: Kit, hex: string, size: number) {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.BoxGeometry(size, size, 0.04), kit.metal);
  g.add(plate);
  const cell = size / 9;
  const mat = accentMaterial(hex, 1.1);
  const geo = new THREE.BoxGeometry(cell * 0.92, cell * 0.92, 0.03);
  const finder = (cx: number, cy: number) => {
    for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) {
      if (x === 1 && y === 1) continue;
      const c = new THREE.Mesh(geo, mat);
      c.position.set((cx + x - 4) * cell, (cy + y - 4) * cell, 0.03);
      g.add(c);
    }
  };
  finder(0.5, 5.5); finder(5.5, 5.5); finder(0.5, 0.5);
  const bits = [[4, 4], [4, 6], [5, 3], [6, 4], [7, 2], [3, 2], [6, 6], [7, 7], [4, 1], [2, 4], [7, 5]];
  bits.forEach(([x, y]) => {
    const c = new THREE.Mesh(geo, mat);
    c.position.set((x - 4) * cell, (y - 4) * cell, 0.03);
    g.add(c);
  });
  return g;
}

/** Reencontra Business: maleta de ferramentas com QR; o "scan" passa e registra. */
function reencontraBusiness(kit: Kit, hex: string): Artifact {
  const group = new THREE.Group();
  const caseBody = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.8, 0.55), kit.graphite);
  caseBody.position.y = -0.55;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.55), kit.metal);
  lid.position.y = -0.11;
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 10, 32, Math.PI), kit.metal);
  handle.position.y = -0.07;
  const tag = qrTag(kit, hex, 0.5);
  tag.position.set(0, -0.55, 0.29);
  // ferramenta flutuando acima: chave (cabo + boca)
  const wrench = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.0, 16), kit.metal);
  shaft.rotation.z = Math.PI / 2;
  const jaw = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.05, 10, 24, Math.PI * 1.4), kit.metal);
  jaw.position.x = 0.58;
  wrench.add(shaft, jaw);
  wrench.position.y = 0.55;
  const beam = new THREE.Mesh(
    new THREE.PlaneGeometry(1.7, 0.03),
    new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  beam.position.z = 0.33;
  group.add(caseBody, lid, handle, tag, wrench, beam, pedestal(kit, hex));
  return {
    group,
    update(t, f) {
      wrench.rotation.y = t * 0.6;
      wrench.position.y = 0.55 + Math.sin(t * 1.3) * 0.06;
      const p = (t * 0.5) % 1;
      beam.position.y = -0.9 + p * 0.7;
      (beam.material as THREE.MeshBasicMaterial).opacity = Math.sin(p * Math.PI) * (0.5 + 0.4 * f);
    },
  };
}

/** Reencontra Food: mesa com o QR em pé e o prato servido. */
function reencontraFood(kit: Kit, hex: string): Artifact {
  const group = new THREE.Group();
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.07, 48), kit.graphite);
  top.position.y = -0.35;
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.85, 16), kit.metal);
  leg.position.y = -0.8;
  const stand = new THREE.Group();
  const tag = qrTag(kit, hex, 0.42);
  tag.position.y = 0.24;
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.04, 0.16), kit.metal);
  stand.add(tag, foot);
  stand.position.set(-0.35, -0.3, 0.1);
  stand.rotation.x = -0.12;
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.04, 40), kit.metal);
  plate.position.set(0.32, -0.29, 0.15);
  const cloche = new THREE.Mesh(new THREE.SphereGeometry(0.24, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), accentMaterial(hex, 0.5));
  cloche.position.set(0.32, -0.27, 0.15);
  const steam = [0, 1, 2].map((i) => {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 12, 12),
      new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    m.position.set(0.32 + (i - 1) * 0.08, 0, 0.15);
    group.add(m);
    return m;
  });
  group.add(top, leg, stand, plate, cloche, pedestal(kit, hex));
  return {
    group,
    update(t, f) {
      steam.forEach((m, i) => {
        const p = (t * 0.45 + i / 3) % 1;
        m.position.y = -0.05 + p * 0.7;
        (m.material as THREE.MeshBasicMaterial).opacity = (1 - p) * (0.3 + 0.4 * f);
      });
      cloche.position.y = -0.27 + Math.max(0, Math.sin(t * 0.8)) * 0.18 * f;
      stand.rotation.y = Math.sin(t * 0.5) * 0.25;
    },
  };
}

/** Reencontra: o ponto de reencontro emite ondas que alcançam a família. */
function reencontra(kit: Kit, hex: string): Artifact {
  const group = new THREE.Group();
  const pinMat = accentMaterial(hex, 0.9);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 32, 32), pinMat);
  head.position.y = 0.45;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.7, 32, 1, true), pinMat);
  tip.position.y = -0.02;
  tip.rotation.x = Math.PI;
  const hole = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 20), kit.dark);
  hole.position.set(0, 0.45, 0.23);
  const waveGeo = new THREE.RingGeometry(0.96, 1, 64);
  const waves = [0, 1, 2].map(() => {
    const w = new THREE.Mesh(
      waveGeo,
      new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    w.rotation.x = -Math.PI / 2;
    w.position.y = -1.2;
    group.add(w);
    return w;
  });
  group.add(head, tip, hole, pedestal(kit, hex));
  return {
    group,
    update(t, f) {
      waves.forEach((w, i) => {
        const p = (t * (0.35 + f * 0.2) + i / 3) % 1;
        w.scale.setScalar(0.3 + p * 1.6);
        (w.material as THREE.MeshBasicMaterial).opacity = (1 - p) * (0.35 + 0.4 * f);
      });
      head.position.y = 0.45 + Math.sin(t * 1.5) * 0.05;
      tip.position.y = -0.02 + Math.sin(t * 1.5) * 0.05;
      hole.position.y = head.position.y;
    },
  };
}

/** EstoqueFácil: caixas na prateleira; a que vai vencer acende antes de virar perda. */
function estoque(kit: Kit, hex: string): Artifact {
  const group = new THREE.Group();
  const geo = new THREE.BoxGeometry(0.42, 0.42, 0.42);
  const warn = accentMaterial(hex, 0.6);
  const layout = [
    [-0.46, -0.85, 0], [0, -0.85, 0], [0.46, -0.85, 0],
    [-0.23, -0.4, 0], [0.23, -0.4, 0],
    [0, 0.05, 0],
  ];
  const boxes = layout.map(([x, y, z], i) => {
    const b = new THREE.Mesh(geo, i === 4 ? warn : kit.metal);
    b.position.set(x, y, z);
    b.rotation.y = (i % 2 ? 1 : -1) * 0.08;
    group.add(b);
    return b;
  });
  const gauge = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.025, 8, 64, Math.PI * 1.5), accentMaterial(hex, 1.2));
  gauge.position.set(0, 0.75, 0);
  group.add(gauge, pedestal(kit, hex));
  return {
    group,
    update(t, f) {
      warn.emissiveIntensity = 0.4 + (0.5 + 0.5 * Math.sin(t * 2.4)) * (0.5 + f);
      gauge.rotation.z = -Math.PI / 4 - (0.5 + 0.5 * Math.sin(t * 0.6)) * 0.9;
      boxes[5].rotation.y = t * 0.3;
    },
  };
}

/** Coffee Break: a xícara do intervalo, com o vapor subindo. */
function coffee(kit: Kit, hex: string): Artifact {
  const group = new THREE.Group();
  const profile = [
    [0, -0.5], [0.42, -0.5], [0.46, -0.45], [0.55, 0.35], [0.58, 0.42], [0.54, 0.42], [0.5, 0.36], [0.42, -0.42], [0, -0.42],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const cup = new THREE.Mesh(new THREE.LatheGeometry(profile, 48), kit.metal);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.05, 12, 32, Math.PI * 1.2), kit.metal);
  handle.position.set(0.58, 0, 0);
  handle.rotation.z = -Math.PI * 0.6;
  const coffeeTop = new THREE.Mesh(new THREE.CircleGeometry(0.49, 40), accentMaterial(hex, 0.5));
  coffeeTop.rotation.x = -Math.PI / 2;
  coffeeTop.position.y = 0.3;
  const steamGeo = new THREE.SphereGeometry(0.06, 10, 10);
  const steamMat = new THREE.MeshBasicMaterial({ color: '#e8ddd0', transparent: true, opacity: 0.4, depthWrite: false });
  const steam = Array.from({ length: 6 }, () => {
    const s = new THREE.Mesh(steamGeo, steamMat.clone());
    group.add(s);
    return s;
  });
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.7, 0.05, 48), kit.graphite);
  saucer.position.y = -0.53;
  group.add(cup, handle, coffeeTop, saucer, pedestal(kit, hex));
  return {
    group,
    update(t) {
      steam.forEach((s, i) => {
        const p = (t * 0.25 + i / steam.length) % 1;
        s.position.set(Math.sin(t + i * 2) * 0.12, 0.4 + p * 1.1, Math.cos(t * 0.8 + i) * 0.08);
        s.scale.setScalar(0.6 + p * 1.6);
        (s.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.35;
      });
    },
  };
}

/** EverYone: a pessoa sustenta o planeta, e os mundos passam em volta dela. */
function everyone(kit: Kit, hex: string): Artifact {
  const group = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: '#f3f5f7', metalness: 0.25, roughness: 0.4, emissive: '#aebccb', emissiveIntensity: 0.18 });
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.4, 40, 40), accentMaterial('#2F7BFF', 0.55));
  globe.position.y = 0.72;
  const lines = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(0.405, 14, 10)), new THREE.LineBasicMaterial({ color: '#bcd6ff', transparent: true, opacity: 0.3 }));
  globe.add(lines);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 24), white);
  head.position.y = 0.16;
  const body = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.02], [0.11, 0], [0.09, -0.28], [0.13, -0.62], [0.24, -1.02], [0, -1.02]].map(([x, y]) => new THREE.Vector2(x, y)), 32), white);
  for (const s of [-1, 1]) {
    const arm = new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.05, -0.12, 0), new THREE.Vector3(s * 0.24, 0.12, 0), new THREE.Vector3(s * 0.4, 0.42, 0), new THREE.Vector3(s * 0.45, 0.72, 0)]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(arm, 32, 0.055, 12), white));
  }
  const orbit = new THREE.Group();
  const paneGeo = new THREE.PlaneGeometry(0.36, 0.48);
  const panes = ['#7a4dff', '#0fa3c9', '#4fa35a', '#3d6bff', '#e08a35', '#b45bd6', hex].map((c, i, all) => {
    const m = new THREE.Mesh(paneGeo, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
    const a = (i / all.length) * Math.PI * 2;
    m.position.set(Math.sin(a) * 1.22, 0, Math.cos(a) * 1.22);
    m.rotation.y = a;
    orbit.add(m);
    return m;
  });
  const path = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.008, 6, 96), accentMaterial(hex, 1.1));
  path.rotation.x = Math.PI / 2;
  path.position.y = -0.3;
  orbit.add(path);
  orbit.position.y = -0.1;
  const glow = glowSprite(kit, hex, 2, 0.4);
  glow.position.y = 0.72;
  group.add(globe, head, body, orbit, glow, pedestal(kit, hex));
  return {
    group,
    update(t, f) {
      globe.rotation.y = t * 0.35;
      orbit.rotation.y = -t * (0.16 + f * 0.12);
      panes.forEach((m, i) => {
        m.position.y = Math.sin(t * 0.9 + i) * 0.05;
        (m.material as THREE.MeshBasicMaterial).opacity = 0.4 + 0.35 * f;
      });
    },
  };
}

/** Produto novo sem artefato próprio: monólito discreto com a cor dele (o site não quebra). */
function generic(kit: Kit, hex: string): Artifact {
  const group = new THREE.Group();
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.6, 0.2), kit.metal);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.03, 0.22), accentMaterial(hex));
  edge.position.y = 0.55;
  group.add(m, edge, pedestal(kit, hex));
  return { group, update: (t) => (m.rotation.y = Math.sin(t * 0.4) * 0.3) };
}

const builders: Record<string, (kit: Kit, hex: string) => Artifact> = {
  everyone,
  votrix,
  ananke,
  'comanda-certa': comanda,
  'ats-mei': mei,
  'ats-capital': capital,
  'marte-netuno': marteNetuno,
  'fusion-buy': fusionBuy,
  'reencontra-familia': reencontra,
  'reencontra-business': reencontraBusiness,
  'reencontra-food': reencontraFood,
  'estoque-facil': estoque,
  'coffee-break': coffee,
};

export function buildArtifact(id: string, kit: Kit, hex: string): Artifact {
  return (builders[id] ?? generic)(kit, hex);
}

export const ARTIFACT_IDS = Object.keys(builders);
