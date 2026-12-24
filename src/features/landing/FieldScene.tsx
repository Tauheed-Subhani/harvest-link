"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  CatmullRomCurve3,
  Color,
  DoubleSide,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Float32BufferAttribute,
  Plane,
  Raycaster,
  Vector2,
  Vector3,
  type ShaderMaterial,
} from "three";
import { readTokens, seeded } from "./readTokens";

const ROWS = 116;
const ROW_GAP = 0.5;
const PER_ROW = 230;
const NEAR = 6.5;
const FAR = -46;

/** Shared by the ground and the stalks, so that the stalks stand on it. */
const groundShape = /* glsl */ `
  float groundAt(vec2 p) {
    return sin(p.x * 0.16) * 0.38 + cos(p.y * 0.13 + p.x * 0.05) * 0.42;
  }
`;

const stalkVertex = /* glsl */ `
  attribute vec4 place; // x, z, height, turn
  uniform float time;
  uniform vec3 touch;
  varying float level;
  varying float far;
  varying float tone;
  ${groundShape}
  void main() {
    vec3 p = position;
    float c = cos(place.w), s = sin(place.w);
    p.xz = vec2(p.x * c, p.x * s);
    float h = position.y;
    vec2 root = place.xy;
    float gust = sin(time * 1.1 + root.x * 0.32 + root.y * 0.24);
    float flutter = sin(time * 2.7 + place.w * 6.0 + root.y);
    p.y *= place.z;
    p.x += h * h * (0.16 + gust * 0.2 + flutter * 0.05);
    vec2 away = root - touch.xz;
    float push = smoothstep(2.8, 0.0, length(away)) * touch.y;
    p.xz += normalize(away + 0.001) * push * h * h * 0.75;
    p.y *= 1.0 - push * 0.32;
    vec4 world = vec4(p.x + root.x, p.y + groundAt(root), p.z + root.y, 1.0);
    level = h;
    far = smoothstep(4.0, 44.0, 9.0 - root.y);
    tone = 0.5 + gust * 0.28 + flutter * 0.08;
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * world;
  }
`;

const stalkFragment = /* glsl */ `
  uniform vec3 stem;
  uniform vec3 ear;
  uniform vec3 haze;
  uniform vec3 shade;
  varying float level;
  varying float far;
  varying float tone;
  void main() {
    vec3 color = mix(shade, stem, smoothstep(0.05, 0.55, level));
    color = mix(color, ear, smoothstep(0.5, 0.78, level));
    // Rows of grains, and the low sun behind the tips.
    float grain = smoothstep(0.62, 0.7, level) * (0.5 + 0.5 * sin(level * 110.0));
    color *= 1.0 - grain * 0.28;
    color *= 0.5 + tone * 0.8;
    color += ear * smoothstep(0.82, 1.0, level) * 0.22;
    color = mix(color, haze, far * 0.86);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

const groundVertex = /* glsl */ `
  varying float far;
  ${groundShape}
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    world.y += groundAt(world.xz);
    far = smoothstep(4.0, 44.0, 9.0 - world.z);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const groundFragment = /* glsl */ `
  uniform vec3 shade;
  uniform vec3 haze;
  varying float far;
  void main() {
    gl_FragColor = vec4(mix(shade, haze, far * 0.9), 1.0);
    #include <colorspace_fragment>
  }
`;

const routeVertex = /* glsl */ `
  varying float along;
  void main() {
    along = uv.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const routeFragment = /* glsl */ `
  uniform vec3 color;
  uniform float time;
  uniform float strength;
  varying float along;
  void main() {
    float head = fract(time * 0.16) * 1.5 - 0.1;
    float trail = smoothstep(head - 0.38, head, along) * step(along, head);
    float ends = smoothstep(0.0, 0.08, along) * smoothstep(1.0, 0.94, along);
    gl_FragColor = vec4(color, (0.2 + trail * 0.8) * ends * strength);
    #include <colorspace_fragment>
  }
`;

/** One stalk with its ear, one unit high. The shader turns, sizes and bends each copy. */
function buildStalks(): InstancedBufferGeometry {
  const outline = [
    [0, 0.011],
    [0.32, 0.01],
    [0.58, 0.008],
    [0.66, 0.02],
    [0.78, 0.027],
    [0.9, 0.019],
    [1, 0.002],
  ] as const;
  const positions = outline.flatMap(([y, half]) => [-half, y, 0, half, y, 0]);
  const index = outline
    .slice(1)
    .flatMap((_, step) => [0, 1, 2, 1, 3, 2].map((corner) => corner + step * 2));
  const random = seeded(7);
  const places = new Float32Array(ROWS * PER_ROW * 4);
  for (let row = 0; row < ROWS; row += 1) {
    for (let step = 0; step < PER_ROW; step += 1) {
      // Denser near the camera, where the gaps would show.
      const depth = Math.pow((step + random()) / PER_ROW, 1.7);
      places.set(
        [
          (row - (ROWS - 1) / 2) * ROW_GAP + (random() - 0.5) * 0.3,
          NEAR + (FAR - NEAR) * depth,
          0.95 + random() * 0.45,
          random() * Math.PI,
        ],
        (row * PER_ROW + step) * 4,
      );
    }
  }
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("place", new InstancedBufferAttribute(places, 4));
  geometry.setIndex(index);
  return geometry;
}

const routes = [
  { to: new Vector3(-13, 1.4, -40), height: 7, strength: 0.4 },
  { to: new Vector3(5, 1.4, -42), height: 9.5, strength: 1 },
  { to: new Vector3(22, 1.4, -38), height: 7.5, strength: 0.4 },
];
const farm = new Vector3(3, 0.9, -13);

type SceneProps = {
  isActive: boolean;
  isStill: boolean;
  /** The computer draws less than about 24 pictures in a second. */
  onSlow: () => void;
};

/** The first pictures are always slow, because the shaders are still prepared. */
const WARM_UP = 10;
const SAMPLE = 30;

function Field({ isStill, onSlow }: Omit<SceneProps, "isActive">) {
  const pace = useRef({ frames: 0, seconds: 0 });
  const stalks = useRef<ShaderMaterial>(null);
  const lights = useRef<(ShaderMaterial | null)[]>([]);
  const pointer = useRef({ position: new Vector2(), isInside: false });
  const geometry = useMemo(() => buildStalks(), []);
  const curves = useMemo(
    () =>
      routes.map(({ to, height }) => {
        const middle = farm.clone().lerp(to, 0.45);
        middle.y = height;
        return new CatmullRomCurve3([farm, middle, to]);
      }),
    [],
  );
  const uniforms = useMemo(() => {
    const tokens = readTokens("dusk", "secondary-action", "wheat", "soil", "sidebar");
    const haze = new Color(tokens.sidebar).lerp(new Color(tokens.wheat), 0.2);
    return {
      stalks: {
        time: { value: 0 },
        touch: { value: new Vector3(0, 0, 0) },
        stem: { value: new Color(tokens["secondary-action"]).multiplyScalar(0.75) },
        ear: { value: new Color(tokens.wheat) },
        shade: { value: new Color(tokens.dusk) },
        haze: { value: haze },
      },
      ground: { shade: { value: new Color(tokens.dusk) }, haze: { value: haze } },
      routes: routes.map(({ strength }) => ({
        time: { value: isStill ? 4.5 : 0 },
        strength: { value: strength },
        color: { value: new Color(tokens.wheat) },
      })),
    };
  }, [isStill]);
  const tools = useMemo(
    () => ({
      ray: new Raycaster(),
      level: new Plane(new Vector3(0, 1, 0), -0.6),
      hit: new Vector3(),
    }),
    [],
  );

  useEffect(() => {
    // The text lies above the picture, so the pointer is followed on the whole window.
    const follow = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.current.isInside = true;
      pointer.current.position.set(
        (event.clientX / window.innerWidth) * 2 - 1,
        1 - ((event.clientY + window.scrollY) / window.innerHeight) * 2,
      );
    };
    window.addEventListener("pointermove", follow, { passive: true });
    return () => window.removeEventListener("pointermove", follow);
  }, []);

  useFrame(({ clock, camera }, delta) => {
    if (isStill || !stalks.current) return;
    const { current } = pace;
    current.frames += 1;
    // A longer gap is a scene that was off the screen.
    if (current.frames > WARM_UP) current.seconds += Math.min(delta, 0.5);
    if (current.frames === WARM_UP + SAMPLE && current.seconds / SAMPLE > 1 / 24)
      onSlow();
    const time = clock.elapsedTime;
    const { time: now, touch } = stalks.current.uniforms;
    now!.value = time;
    for (const light of lights.current) if (light) light.uniforms.time!.value = time;

    const { position, isInside } = pointer.current;
    const ease = 1 - Math.exp(-delta * 4);
    tools.ray.setFromCamera(position, camera);
    const hit = isInside && tools.ray.ray.intersectPlane(tools.level, tools.hit);
    const spot = touch!.value as Vector3;
    if (hit) {
      spot.x += (tools.hit.x - spot.x) * ease * 2;
      spot.z += (tools.hit.z - spot.z) * ease * 2;
    }
    spot.y += ((hit ? 1 : 0) - spot.y) * ease;
    camera.position.x += (position.x * 0.5 - camera.position.x) * ease * 0.4;
  });

  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, -90]}>
        <planeGeometry args={[260, 200, 130, 100]} />
        <shaderMaterial
          uniforms={uniforms.ground}
          vertexShader={groundVertex}
          fragmentShader={groundFragment}
        />
      </mesh>
      <mesh geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={stalks}
          uniforms={uniforms.stalks}
          vertexShader={stalkVertex}
          fragmentShader={stalkFragment}
          side={DoubleSide}
        />
      </mesh>
      {curves.map((curve, index) => (
        <mesh key={index}>
          <tubeGeometry args={[curve, 80, index === 1 ? 0.06 : 0.04, 6]} />
          <shaderMaterial
            ref={(material) => {
              lights.current[index] = material;
            }}
            uniforms={uniforms.routes[index]}
            vertexShader={routeVertex}
            fragmentShader={routeFragment}
            transparent
            depthWrite={false}
          />
        </mesh>
      ))}
    </>
  );
}

/** A wheat field in the wind that gives way to the pointer. An ornament without content. */
export function FieldScene({ isActive, isStill, onSlow }: SceneProps) {
  return (
    <Canvas
      aria-hidden
      className="animate-in duration-1000 fade-in"
      dpr={[1, 1.5]}
      camera={{ position: [0, 2.2, 9], fov: 40, near: 0.1, far: 260 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      frameloop={isStill ? "demand" : isActive ? "always" : "never"}
      flat
      onCreated={({ camera }) => camera.lookAt(0, 4.3, -11)}
    >
      <Field isStill={isStill} onSlow={onSlow} />
    </Canvas>
  );
}
