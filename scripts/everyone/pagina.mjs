// Palco dos mundos do EverYone, com o código do próprio aplicativo. Usado por mundos.mjs.
import { Euler, PerspectiveCamera, Scene, Vector3, WebGLRenderer } from 'three';
import { makeStage } from 'everyone/lib/space/realms/stage';

const canvas = document.querySelector('canvas');
const gl = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
gl.outputColorSpace = 'srgb';
gl.setPixelRatio(devicePixelRatio);
gl.setSize(innerWidth, innerHeight, false);
const camera = new PerspectiveCamera(62, innerWidth / innerHeight, 0.05, 900);
const front = new Scene();
const time = { value: 0 };
const stage = makeStage(gl, { calm: false, here: [-14, -50], time, tint: { value: new Vector3(0.25, 0.5, 1) }, at: { value: 0 }, level: 2 });
front.add(stage.front);

const rad = Math.PI / 180;
const draw = (t, dt) => {
  time.value = t;
  gl.autoClear = true;
  stage.draw(camera, t * 1000, dt);
  gl.autoClear = false;
  gl.render(front, camera);
};
let view = [0, 0, 60];
window.enter = async (id, yaw, pitch, fov) => {
  view = [yaw, pitch, fov];
  const going = stage.go(id);
  const beat = setInterval(() => draw(14, 0.25), 30);
  const ok = await going;
  clearInterval(beat);
  camera.fov = fov;
  camera.updateProjectionMatrix();
  for (let i = 0; i < 8; i++) window.shot(0, 4);
  return ok;
};
/** Quadro no segundo `s`; a câmera balança com período `loop`, para o vídeo emendar no começo. */
window.shot = (s, loop) => {
  const a = (s / loop) * Math.PI * 2;
  camera.setRotationFromEuler(new Euler((view[1] + Math.cos(a) * 0.9) * rad, -(view[0] + Math.sin(a) * 4) * rad, 0, 'YXZ'));
  draw(14 + s, 1 / 24);
  return canvas.toDataURL('image/jpeg', 0.95);
};
