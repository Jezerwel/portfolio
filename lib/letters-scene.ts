import {
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  ShapePath,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { glyphs } from "@/lib/glyphs";
import { surface, tell } from "@/lib/pond";

/** A letter sits in `from` and, when there is a `to`, sinks into it as the page scrolls. */
export type Slot = { letter: string; from: Element; to?: Element | null; face: string; side: string; deepFace: string; deepSide: string };

const FOV = 26;
const DEPTH = 0.34; // of the cap height

function build(letter: string) {
  const path = new ShapePath();
  const { width, path: d } = glyphs[letter];
  for (const [, op, rest] of d.matchAll(/([MLQ])([^MLQZ]*)/g)) {
    const n = rest.trim().split(/\s+/).map(Number);
    const p = n.map((v, i) => (i % 2 ? 0.5 - v : v - width / 2));
    if (op === "M") path.moveTo(p[0], p[1]);
    else if (op === "L") path.lineTo(p[0], p[1]);
    else path.quadraticCurveTo(p[0], p[1], p[2], p[3]);
  }
  return new ExtrudeGeometry(path.toShapes(), {
    depth: DEPTH - 0.04,
    curveSegments: 10,
    bevelThickness: 0.02,
    bevelSize: 0.018,
    bevelOffset: -0.018,
    bevelSegments: 3,
  }).translate(0, 0, -DEPTH / 2 + 0.02);
}

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function createLetters(canvas: HTMLCanvasElement, slots: Slot[], fromBelow: boolean) {
  const afloat = slots.length > 1; // a letter on its own case study has no water to float on
  const rise = afloat && fromBelow;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene();
  const room = new RoomEnvironment();
  const pmrem = new PMREMGenerator(renderer);
  const light = pmrem.fromScene(room, 0.04);
  scene.environment = light.texture;
  scene.environmentIntensity = 0.16;
  room.dispose();
  pmrem.dispose();
  const sun = new DirectionalLight("#fff6e6", 2.1);
  sun.position.set(-1.5, 3, 4);
  scene.add(sun, new HemisphereLight("#ffffff", "#b8cfc8", 1.35));
  const camera = new PerspectiveCamera(FOV, 1, 10, 9000);

  const shapes = new Map<string, ExtrudeGeometry>();
  const letters = slots.map((slot, i) => {
    if (!shapes.has(slot.letter)) shapes.set(slot.letter, build(slot.letter));
    const water = { line: { value: 0 }, slope: { value: 0 }, at: { value: 0 }, wet: { value: 0 } };
    const paint = (roughness: number) => {
      const material = new MeshStandardMaterial({ roughness, metalness: 0 });
      // Everything under the surface takes on the colour of the pond.
      material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, { uLine: water.line, uSlope: water.slope, uAt: water.at, uWet: water.wet });
        shader.vertexShader = shader.vertexShader
          .replace("#include <common>", "#include <common>\nvarying vec3 vPlace;")
          .replace("#include <project_vertex>", "#include <project_vertex>\nvPlace = (modelMatrix * vec4(transformed, 1.0)).xyz;");
        shader.fragmentShader = shader.fragmentShader
          .replace("#include <common>", "#include <common>\nvarying vec3 vPlace;\nuniform float uLine, uSlope, uAt, uWet;")
          .replace(
            "#include <dithering_fragment>",
            `#include <dithering_fragment>
            float under = uLine + uSlope * (vPlace.x - uAt) - vPlace.y;
            gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.094, 0.353, 0.298), smoothstep(-1.0, 1.0, under) * uWet * 0.68);
            gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0), (1.0 - smoothstep(1.0, 2.5, abs(under))) * uWet * 0.6);`,
          );
      };
      return material;
    };
    const face = paint(0.34),
      side = paint(0.5);
    const mesh = new Mesh(shapes.get(slot.letter)!, [face, side]);
    scene.add(mesh);
    return {
      ...slot,
      mesh,
      face,
      side,
      water,
      home: slot.from.closest("li") ?? slot.from,
      row: slot.to?.closest("li"),
      colors: [slot.face, slot.deepFace, slot.side, slot.deepSide].map((c) => new Color(c)),
      sunk: -1,
      off: 0,
      speed: 0,
      wait: rise ? 0.1 + ((i * 3) % 8) * 0.07 : 0,
      under: rise,
      turn: afloat ? 0 : -1.6,
      turning: 0,
      tilt: 0,
      tilting: 0,
      lift: 0,
    };
  });

  let width = 1,
    height = 1,
    frame = 0,
    before = 0,
    paused = false,
    clock = 0;
  // Where the pointer is, from -1 to 1. The letters turn a little to face it.
  const look = { x: 0, y: 0, toX: 0, toY: 0 };

  function resize() {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // One unit is one CSS pixel at the depth where the letters live.
    camera.position.z = height / 2 / Math.tan((FOV * Math.PI) / 360);
    camera.updateProjectionMatrix();
  }

  function tick(time: number) {
    const dt = Math.min(0.033, (time - before) / 1000);
    before = time;
    if (!paused) {
      clock += dt;
      look.x += (look.toX - look.x) * Math.min(1, dt * 4);
      look.y += (look.toY - look.y) * Math.min(1, dt * 4);
    }
    letters.forEach((l, i) => {
      const from = l.from.getBoundingClientRect();
      const to = l.to?.getBoundingClientRect();
      const goal = to ? clamp((scrollY - 30 - i * height * 0.025) / (height * 0.62)) : 0;
      l.sunk = l.sunk < 0 ? goal : l.sunk + (goal - l.sunk) * Math.min(1, dt * 10);
      const p = smooth(l.sunk);

      const x0 = from.x + from.width / 2;
      const level = surface.y;
      if (afloat && !paused) {
        if (l.wait > 0) {
          l.wait -= dt;
          l.off = height * 0.8;
        } else {
          // Buoyancy: pushed towards the surface, slowed by the water.
          const wave = surface.wave?.(x0) ?? 0;
          l.speed += (-(l.off - wave) * 46 - l.speed * 6.5) * dt;
          l.speed = Math.max(-1500, l.speed);
          l.off += l.speed * dt;
          if (l.under && l.off < from.height * 0.5) {
            l.under = false;
            tell("splash", { x: x0, force: 15 });
          }
        }
      }

      const hot = (p < 0.5 ? l.home : l.row)?.matches(":hover, :focus-within") ? 1 : 0;
      l.lift += (hot - l.lift) * Math.min(1, dt * 9);
      if (!paused) {
        l.turning += (-l.turn * 42 - l.turning * 5) * dt;
        l.turn += l.turning * dt;
        l.tilting += (-l.tilt * 34 - l.tilting * 3.4) * dt;
        l.tilt += l.tilting * dt;
      }

      const x = mix(x0, to ? to.x + to.width / 2 : x0, p);
      const y = mix(from.y + from.height / 2 + l.off, to ? to.y + to.height / 2 : 0, p);
      const size = mix(from.height, to?.height ?? 0, p) * (1 + l.lift * 0.05);
      const away = Math.sin(Math.PI * l.sunk);
      const { mesh } = l;
      mesh.visible = y > -size * 1.5 && y < height + size * 1.5 && l.wait <= 0;
      mesh.position.set(x - width / 2, height / 2 - y, away * height * 0.16);
      mesh.scale.setScalar(size);
      mesh.rotation.set(
        Math.sin(clock * 1.1 + i * 1.9) * 0.05 + away * 0.5 + look.y * 0.16,
        Math.sin(clock * 0.7 + i * 2.3) * 0.12 + look.x * 0.3 + l.turn - l.lift * 0.55 + p * Math.PI * 2 * (i % 2 ? 1 : -1) - p * 0.32,
        l.tilt + Math.sin(clock * 0.9 + i * 1.3) * 0.03 + away * (i % 2 ? 0.45 : -0.45),
      );
      l.face.color.lerpColors(l.colors[0], l.colors[1], p);
      l.side.color.lerpColors(l.colors[2], l.colors[3], p);
      l.water.wet.value = level ? 1 - smooth(clamp(l.sunk * 1.6)) : 0;
      if (level) {
        const reach = from.width / 2;
        l.water.at.value = x - width / 2;
        l.water.line.value = height / 2 - level(x);
        l.water.slope.value = (level(x - reach) - level(x + reach)) / (reach * 2);
      }
    });
    renderer.render(scene, camera);
    frame = requestAnimationFrame(tick);
  }

  /** The pointer drags the letters it passes. */
  function push(event: PointerEvent) {
    if (event.pointerType !== "mouse" || paused) return;
    look.toX = (event.clientX / width) * 2 - 1;
    look.toY = (event.clientY / height) * 2 - 1;
    for (const l of letters) {
      const { x, y } = l.mesh.position;
      const dx = event.clientX - width / 2 - x,
        dy = height / 2 - event.clientY - y,
        reach = l.mesh.scale.x * 0.6;
      if (Math.abs(dx) > reach || Math.abs(dy) > reach) continue;
      l.turning = Math.max(-9, Math.min(9, l.turning + event.movementX * 0.06));
      l.tilting = Math.max(-4, Math.min(4, l.tilting - event.movementX * 0.012 * Math.sign(dy)));
      l.speed += event.movementY * 1.6;
    }
  }

  resize();
  addEventListener("pointermove", push, { passive: true });

  return {
    resize,
    pause(on: boolean) {
      paused = on;
    },
    play(on: boolean) {
      cancelAnimationFrame(frame);
      if (!on) return;
      before = performance.now();
      frame = requestAnimationFrame(tick);
    },
    dispose() {
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", push);
      for (const shape of shapes.values()) shape.dispose();
      for (const { face, side } of letters) {
        face.dispose();
        side.dispose();
      }
      light.dispose();
      renderer.dispose();
    },
  };
}
