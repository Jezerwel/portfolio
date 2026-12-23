import gsap from "gsap";
import {
  type BufferGeometry,
  DirectionalLight,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { tell } from "@/lib/pond";

/* Floyd's CAD model, in metres, y up. The spout points along +x and the electronics face -x. */
const FOV = 26;
const PELLETS = 16;
/** Scroll progress at which each caption takes over. */
export const STEPS = [0, 0.29, 0.48, 0.66];
const FEEDING = 0.87;

export async function createFeeder(canvas: HTMLCanvasElement, still: boolean) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const { scene: model } = await new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .loadAsync("/work/floyd.glb")
    .catch((error) => {
      renderer.dispose();
      throw error;
    });

  const scene = new Scene();
  const room = new RoomEnvironment();
  const pmrem = new PMREMGenerator(renderer);
  const light = pmrem.fromScene(room, 0.04);
  scene.environment = light.texture;
  scene.environmentIntensity = 0.55;
  room.dispose();
  pmrem.dispose();
  const sun = new DirectionalLight("#fff3dc", 1.5);
  sun.position.set(2, 4, 3);
  scene.add(sun);

  const steel = new MeshStandardMaterial({ vertexColors: true, metalness: 0.7, roughness: 0.4, side: 2 });
  const plastic = new MeshStandardMaterial({ vertexColors: true, metalness: 0, roughness: 0.6, side: 2 });
  const glass = steel.clone();
  glass.transparent = true;
  const meshes: Mesh<BufferGeometry, MeshStandardMaterial>[] = [];
  model.traverse((node) => {
    if (node instanceof Mesh) meshes.push(node as (typeof meshes)[number]);
  });
  const parts: Record<string, Group> = {};
  const turning: Record<string, Mesh> = {};
  for (const mesh of meshes) {
    mesh.material.dispose();
    mesh.material = mesh.name === "tube" ? glass : ["box", "boxlid", "hatch", "impeller"].includes(mesh.name) ? plastic : steel;
    const part = new Group();
    scene.add(part);
    part.attach(mesh);
    parts[mesh.name] = part;
    turning[mesh.name] = mesh;
  }
  const feed = new InstancedMesh(
    new SphereGeometry(0.0055, 10, 8),
    new MeshStandardMaterial({ color: "#d9963f", roughness: 0.8 }),
    PELLETS,
  );
  feed.frustumCulled = false;
  scene.add(feed);

  const camera = new PerspectiveCamera(FOV, 1, 0.05, 30);
  // What the camera looks at, from which side, and how many metres of it should fit.
  const shot = { x: 0, y: 0.68, z: 0, side: 0.75, above: 0.2, span: 1.62 };
  const flow = { auger: 0 };
  const at = (name: string) => parts[name].position;
  const together = { x: 0, y: 0, duration: 0.13, ease: "power2.inOut" };
  const show = gsap
    .timeline({ paused: true, defaults: { ease: "power2.inOut" } })
    // Pull it apart from the top down.
    .to(shot, { side: 0.35, duration: 0.1, ease: "none" }, 0)
    .to(shot, { y: 1.31, span: 2.95, above: 0.16, duration: 0.14 }, 0.08)
    .to(at("lid"), { y: 1.3, duration: 0.15 }, 0.08)
    .to(at("hopper"), { y: 0.98, duration: 0.15 }, 0.1)
    .to(at("shell"), { y: 0.62, duration: 0.14 }, 0.12)
    .to(at("hatch"), { x: -0.5, y: 0.2, duration: 0.14 }, 0.12)
    .to([at("thrower"), at("impeller")], { y: -0.1, duration: 0.12 }, 0.14)
    .to(at("cover"), { y: -0.22, duration: 0.12 }, 0.14)
    // The electronics box.
    .to(shot, { x: -0.1, y: 0.555, span: 0.42, side: -1.05, above: 0.14, duration: 0.14 }, 0.26)
    .to(at("boxlid"), { x: -0.2, y: 0.9, duration: 0.12 }, 0.29)
    .to(at("hatch"), { y: 0.95, duration: 0.1 }, 0.26)
    .to(at("stand"), { y: -1.5, duration: 0.14 }, 0.27)
    .to([at("floor"), at("thrower"), at("impeller"), at("cover")], { y: -0.9, duration: 0.14 }, 0.27)
    // The auger, seen through its tube.
    .to(shot, { x: 0, y: 0.49, z: 0, span: 0.4, side: 1.15, above: 0.2, duration: 0.14 }, 0.45)
    .to([at("box"), at("boxlid")], { y: 1.4, duration: 0.14 }, 0.45)
    .to(glass, { opacity: 0.2, duration: 0.05 }, 0.5)
    .to(flow, { auger: 1, duration: 0.03 }, 0.52)
    // Back together, ready to feed.
    .to(flow, { auger: 0, duration: 0.02 }, 0.65)
    .to(glass, { opacity: 1, duration: 0.03 }, 0.65)
    .to(shot, { y: 1.31, z: 0, span: 2.95, side: 0.3, above: 0.1, duration: 0.09 }, 0.63)
    .to([at("box"), at("boxlid"), at("stand"), at("floor")], { ...together, duration: 0.09 }, 0.64)
    .to([at("thrower"), at("impeller"), at("cover"), at("hatch")], together, 0.7)
    .to(at("shell"), together, 0.71)
    .to(at("hopper"), together, 0.72)
    .to(at("lid"), { ...together, ease: "bounce.out" }, 0.74)
    .to(shot, { y: 0.66, span: 1.75, side: 0.12, above: 0.05, duration: 0.12 }, 0.75)
    .to(shot, { side: 0.3, duration: 0.13, ease: "none" }, 0.87);

  let width = 1,
    height = 1,
    goal = 0,
    progress = 0,
    drag = 0,
    held = false,
    paused = false,
    frame = 0,
    before = 0,
    thrown = 0,
    travel = 0;
  const spot = new Vector3();
  const place = new Matrix4();

  function aim() {
    // The words take the left side of a wide screen and the bottom of a tall one.
    const wide = !still && width > height && width >= 768;
    const w = wide ? width * 0.6 : width,
      h = still || wide ? height : height * 0.5;
    const cx = wide ? width * 0.66 : width / 2,
      cy = wide || still ? height / 2 : height * 0.44;
    const fit = Math.max(shot.span / h, (shot.span * 0.72) / w) * height;
    const away = fit / 2 / Math.tan((FOV * Math.PI) / 360);
    const side = shot.side + drag;
    camera.position.set(
      shot.x + Math.sin(side) * Math.cos(shot.above) * away,
      shot.y + Math.sin(shot.above) * away,
      shot.z + Math.cos(side) * Math.cos(shot.above) * away,
    );
    camera.lookAt(shot.x, shot.y, shot.z);
    camera.setViewOffset(width, height, width / 2 - cx, height / 2 - cy, width, height);
  }

  /** Pellets ride the auger to its end, then fall down the chute to the thrower. */
  function carry() {
    feed.visible = flow.auger > 0;
    for (let i = 0; i < PELLETS; i++) {
      const t = (travel + i / PELLETS) % 1;
      const fall = Math.max(0, (t - 0.72) / 0.28);
      const size = fall > 0.4 ? 0 : flow.auger; // out of sight inside the steel chute
      place.makeScale(size, size, size);
      place.setPosition(
        fall ? -0.028 * fall : Math.sin(i * 2.4) * 0.014,
        0.522 - fall * fall * 0.17 + Math.abs(Math.sin(i * 1.7)) * 0.012 * (1 - fall),
        fall ? 0.118 - fall * 0.04 : -0.06 + (t / 0.72) * 0.178,
      );
      feed.setMatrixAt(i, place);
    }
    feed.instanceMatrix.needsUpdate = true;
  }

  let nudge = 0,
    rest = 0;

  function draw() {
    aim();
    carry();
    renderer.render(scene, camera);
  }

  function tick(time: number) {
    const dt = Math.min(0.05, (time - before) / 1000);
    before = time;
    progress += (goal - progress) * Math.min(1, dt * 9);
    show.progress(progress);
    const move = nudge * Math.min(1, dt * 9);
    nudge -= move;
    drag = Math.max(-2.6, Math.min(2.6, drag + move));
    if (!held && time > rest) drag -= drag * Math.min(1, dt * 1.6);
    if (!paused) {
      const feeding = progress > FEEDING;
      if (flow.auger || feeding) turning.auger.rotateY(dt * 2.8);
      travel = (travel + dt * 0.16) % 1;
      if (feeding) {
        turning.impeller.rotateY(dt * 26);
        thrown += dt;
        if (thrown > 0.11) {
          thrown = 0;
          camera.updateMatrixWorld();
          spot.set(0.23, 0.33, 0).project(camera);
          const box = canvas.getBoundingClientRect();
          const out = Math.cos(shot.side + drag);
          tell("drop", {
            x: box.x + ((spot.x + 1) / 2) * box.width,
            y: box.y + ((1 - spot.y) / 2) * box.height,
            vx: out * 420,
            count: 2,
          });
        }
      }
    }
    draw();
    frame = requestAnimationFrame(tick);
  }

  return {
    resize() {
      width = canvas.clientWidth || 1;
      height = canvas.clientHeight || 1;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      if (still) show.progress(0.24);
      draw();
    },
    scrollTo(to: number) {
      goal = to;
    },
    turn(by: number) {
      drag = Math.max(-2.6, Math.min(2.6, drag + by));
      if (still) draw();
    },
    /** One press of an arrow button. The view stays there for a while before it drifts back. */
    step(by: number) {
      if (still) return this.turn(by);
      nudge += by;
      rest = performance.now() + 4000;
    },
    hold(on: boolean) {
      held = on;
    },
    pause(on: boolean) {
      paused = on;
    },
    play(on: boolean) {
      cancelAnimationFrame(frame);
      if (!on || still) return;
      before = performance.now();
      frame = requestAnimationFrame(tick);
    },
    dispose() {
      cancelAnimationFrame(frame);
      show.kill();
      for (const mesh of [...meshes, feed]) mesh.geometry.dispose();
      for (const material of [steel, plastic, glass, feed.material]) material.dispose();
      feed.dispose();
      light.dispose();
      renderer.dispose();
    },
  };
}
