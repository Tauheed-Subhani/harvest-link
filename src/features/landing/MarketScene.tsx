"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import {
  CatmullRomCurve3,
  Color,
  Object3D,
  PerspectiveCamera,
  Vector3,
  type Group,
  type InstancedMesh,
} from "three";
import { cn } from "@/lib/utils";
import { readTokens, seeded } from "./readTokens";
import type { BuyerKey } from "./sample";

type Spot = [number, number];

// The directions are right, the distances are only roughly so.
const farmSpot: Spot = [1.2, 3.2];
const storeSpot: Spot = [-1.6, 0.6];
const towns: Record<BuyerKey, { spot: Spot; seed: number }> = {
  faisalabad: { spot: [-4.6, -3.8], seed: 5 },
  lahore: { spot: [5.6, -3.4], seed: 9 },
  multan: { spot: [-7.6, 4.6], seed: 14 },
};
const buyerKeys = Object.keys(towns) as BuyerKey[];

const roads: Record<BuyerKey, Spot[]> = {
  faisalabad: [farmSpot, [0, 1.8], storeSpot, [-3, -1.2], [-4.2, -2.9]],
  lahore: [farmSpot, [3, 1.8], [4, -0.4], [5.2, -2.4]],
  multan: [farmSpot, [-1, 4.6], [-3.8, 5.2], [-6.6, 4.8]],
};

function useColors() {
  return useMemo(
    () =>
      readTokens(
        "secondary-action",
        "sidebar-accent",
        "sidebar",
        "soil",
        "wheat",
        "wheat-tint",
        "card",
        "active",
        "accent-ochre",
        "destructive",
        "input",
      ),
    [],
  );
}
type Colors = ReturnType<typeof useColors>;

type Box = {
  position: [number, number, number];
  scale: [number, number, number];
  turn?: number;
};

/** Many copies of one shape in a single drawing step. */
function Copies({
  boxes,
  color,
  shape,
}: {
  boxes: Box[];
  color: string;
  shape: "box" | "cone";
}) {
  const mesh = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const target = mesh.current;
    if (!target) return;
    const item = new Object3D();
    boxes.forEach(({ position, scale, turn = 0 }, index) => {
      item.position.set(...position);
      item.scale.set(...scale);
      item.rotation.set(0, turn, 0);
      item.updateMatrix();
      target.setMatrixAt(index, item.matrix);
    });
    target.instanceMatrix.needsUpdate = true;
  }, [boxes]);
  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, boxes.length]}
      castShadow
      receiveShadow
      frustumCulled={false}
    >
      {shape === "box" ? <boxGeometry /> : <coneGeometry args={[0.5, 1, 7]} />}
      <meshStandardMaterial color={color} flatShading roughness={0.85} />
    </instancedMesh>
  );
}

function buildCrops(): Box[] {
  const random = seeded(3);
  return Array.from({ length: 9 * 16 }, (_, index) => {
    const height = 0.3 + random() * 0.16;
    return {
      position: [
        farmSpot[0] + 1.1 + (index % 9) * 0.36,
        height / 2,
        farmSpot[1] - 0.6 + Math.floor(index / 9) * 0.2,
      ],
      scale: [0.14, height, 0.15],
      turn: random(),
    };
  });
}

function buildTown({ spot, seed }: { spot: Spot; seed: number }): Box[] {
  const random = seeded(seed);
  return Array.from({ length: 16 }, (_, index) => {
    const column = (index % 4) - 1.5;
    const row = Math.floor(index / 4) - 1.5;
    // Higher in the middle, as towns are.
    const height =
      0.35 + random() * 0.5 + Math.max(0, 1.6 - Math.hypot(column, row)) * 0.6;
    return {
      position: [spot[0] + column * 0.52, height / 2, spot[1] + row * 0.52],
      scale: [0.4, height, 0.4],
    };
  });
}

function buildTrees(): Box[] {
  const random = seeded(21);
  const taken: Spot[] = [
    farmSpot,
    [farmSpot[0] + 2.5, farmSpot[1] + 1],
    storeSpot,
    ...buyerKeys.flatMap((key) => [towns[key].spot, ...roads[key]]),
  ];
  const trees: Box[] = [];
  while (trees.length < 90) {
    const angle = random() * Math.PI * 2;
    const reach = Math.sqrt(random()) * 9.6;
    const [x, z] = [Math.cos(angle) * reach, Math.sin(angle) * reach];
    if (taken.some(([a, b]) => Math.hypot(a - x, b - z) < 1.7)) continue;
    const size = 0.55 + random() * 0.6;
    trees.push({ position: [x, size / 2, z], scale: [size * 0.6, size, size * 0.6] });
  }
  return trees;
}

const crops = buildCrops();
const trees = buildTrees();
const blocks = Object.fromEntries(
  buyerKeys.map((key) => [key, buildTown(towns[key])]),
) as Record<BuyerKey, Box[]>;
const curves = Object.fromEntries(
  buyerKeys.map((key) => [
    key,
    new CatmullRomCurve3(roads[key].map(([x, z]) => new Vector3(x, 0.05, z))),
  ]),
) as Record<BuyerKey, CatmullRomCurve3>;

function Road({
  buyer,
  isChosen,
  colors,
}: {
  buyer: BuyerKey;
  isChosen: boolean;
  colors: Colors;
}) {
  return (
    <mesh scale-y={0.25} position-y={isChosen ? 0.03 : 0.015} receiveShadow>
      <tubeGeometry args={[curves[buyer], 70, isChosen ? 0.15 : 0.1, 6]} />
      <meshStandardMaterial
        color={isChosen ? colors.wheat : colors["wheat-tint"]}
        emissive={isChosen ? colors.wheat : colors.sidebar}
        emissiveIntensity={isChosen ? 0.55 : 0}
        transparent
        opacity={isChosen ? 1 : 0.45}
      />
    </mesh>
  );
}

/** Drives from the farm to the chosen buyer, and rests in the store if it must. */
function Truck({
  buyer,
  isStill,
  colors,
}: {
  buyer: BuyerKey;
  isStill: boolean;
  colors: Colors;
}) {
  const group = useRef<Group>(null);
  const progress = useRef(isStill ? 0.6 : 0);
  const { ahead, spot } = useMemo(
    () => ({ ahead: new Vector3(), spot: new Vector3() }),
    [],
  );
  useLayoutEffect(() => {
    progress.current = isStill ? 0.6 : 0;
  }, [buyer, isStill]);
  useFrame((_, delta) => {
    const truck = group.current;
    if (!truck) return;
    const curve = curves[buyer];
    if (!isStill) {
      const atStore = buyer === "faisalabad" && Math.abs(progress.current - 0.43) < 0.012;
      const pace = atStore ? 0.012 : 1.5 / curve.getLength();
      progress.current += Math.min(delta, 0.05) * pace;
      if (progress.current > 1.12) progress.current = 0;
    }
    const at = Math.min(progress.current, 0.985);
    curve.getPointAt(at, spot);
    curve.getPointAt(at + 0.01, ahead);
    truck.position.set(spot.x, 0.1, spot.z);
    truck.lookAt(ahead.x, 0.1, ahead.z);
  });
  return (
    <group ref={group} scale={0.85}>
      <mesh position={[0, 0.34, -0.16]} castShadow>
        <boxGeometry args={[0.42, 0.42, 0.72]} />
        <meshStandardMaterial color={colors.wheat} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.28, 0.36]} castShadow>
        <boxGeometry args={[0.4, 0.34, 0.28]} />
        <meshStandardMaterial color={colors.card} roughness={0.5} />
      </mesh>
      {[-0.32, 0.34].map((z) => (
        <mesh key={z} position={[0, 0.1, z]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.1, 0.1, 0.46, 12]} />
          <meshStandardMaterial color={colors.soil} />
        </mesh>
      ))}
    </group>
  );
}

export type SceneNames = Record<BuyerKey | "farm" | "store", string>;

type MarketSceneProps = {
  buyer: BuyerKey;
  names: SceneNames;
  /** On the screen now. Otherwise nothing is drawn. */
  isActive: boolean;
  isStill: boolean;
};

const labelSpots: Record<keyof SceneNames, Vector3> = {
  faisalabad: new Vector3(towns.faisalabad.spot[0], 2.7, towns.faisalabad.spot[1]),
  lahore: new Vector3(towns.lahore.spot[0], 2.7, towns.lahore.spot[1]),
  multan: new Vector3(towns.multan.spot[0], 2.7, towns.multan.spot[1]),
  farm: new Vector3(farmSpot[0] + 1, 1.9, farmSpot[1] + 1),
  store: new Vector3(storeSpot[0] - 1, 2.5, storeSpot[1] + 0.8),
};
const labelKeys = Object.keys(labelSpots) as (keyof SceneNames)[];

/**
 * Keeps the names, which are ordinary HTML over the picture, above their places. The Html
 * helper of drei is not used, because it warns in development with React 19.
 */
function LabelPlacer({ labels }: { labels: RefObject<HTMLDivElement | null> }) {
  const point = useMemo(() => new Vector3(), []);
  useFrame(({ camera, size }) => {
    labelKeys.forEach((key, index) => {
      const label = labels.current?.children[index] as HTMLElement | undefined;
      if (!label) return;
      point.copy(labelSpots[key]).project(camera);
      const x = ((point.x + 1) / 2) * size.width;
      const y = ((1 - point.y) / 2) * size.height;
      label.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      label.style.visibility = "visible";
    });
  });
  return null;
}

function World({ buyer, isStill }: Pick<MarketSceneProps, "buyer" | "isStill">) {
  const colors = useColors();
  const grass = useMemo(
    () =>
      `#${new Color(colors["secondary-action"]).lerp(new Color(colors.wheat), 0.18).multiplyScalar(0.6).getHexString()}`,
    [colors],
  );
  const [farmX, farmZ] = farmSpot;
  const [storeX, storeZ] = storeSpot;
  const usesStore = buyer === "faisalabad";
  return (
    <>
      <hemisphereLight args={[colors["wheat-tint"], colors.sidebar, 1.5]} />
      <directionalLight
        position={[7, 11, 5]}
        intensity={2.6}
        color={colors["wheat-tint"]}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
      />
      {/* The land: grass on a slab of soil. */}
      <mesh position-y={-0.15} receiveShadow>
        <cylinderGeometry args={[10.4, 10.4, 0.3, 72]} />
        <meshStandardMaterial color={grass} roughness={0.95} />
      </mesh>
      <mesh position-y={-0.95}>
        <cylinderGeometry args={[10.4, 8.6, 1.3, 72]} />
        <meshStandardMaterial color={colors.soil} roughness={1} />
      </mesh>
      <mesh position={[farmX + 2.55, 0.01, farmZ + 0.9]} receiveShadow>
        <boxGeometry args={[3.5, 0.05, 3.5]} />
        <meshStandardMaterial color={colors.soil} roughness={1} />
      </mesh>
      <Copies boxes={crops} color={colors.wheat} shape="box" />
      <Copies boxes={trees} color={colors["secondary-action"]} shape="cone" />

      {/* The farmhouse. */}
      <group position={[farmX - 0.3, 0, farmZ + 1.1]} rotation-y={0.3}>
        <mesh position-y={0.35} castShadow>
          <boxGeometry args={[1, 0.7, 0.8]} />
          <meshStandardMaterial color={colors["wheat-tint"]} />
        </mesh>
        <mesh position-y={0.93} rotation-y={Math.PI / 4} castShadow>
          <coneGeometry args={[0.85, 0.5, 4]} />
          <meshStandardMaterial color={colors.destructive} flatShading />
        </mesh>
      </group>

      {/* The cold store. */}
      <group position={[storeX - 0.9, 0, storeZ + 0.5]}>
        {[0, 0.85].map((offset) => (
          <group key={offset} position={[-offset * 0.4, 0, offset]}>
            <mesh position-y={0.65} castShadow>
              <cylinderGeometry args={[0.4, 0.4, 1.3, 20]} />
              <meshStandardMaterial
                color={colors.card}
                emissive={colors.wheat}
                emissiveIntensity={usesStore ? 0.35 : 0}
                metalness={0.2}
                roughness={0.45}
              />
            </mesh>
            <mesh position-y={1.45} castShadow>
              <coneGeometry args={[0.44, 0.35, 20]} />
              <meshStandardMaterial color={colors["accent-ochre"]} />
            </mesh>
          </group>
        ))}
      </group>

      {buyerKeys.map((key) => (
        <group key={key}>
          <Road buyer={key} isChosen={key === buyer} colors={colors} />
          <Copies
            boxes={blocks[key]}
            color={key === buyer ? colors["wheat-tint"] : colors.input}
            shape="box"
          />
        </group>
      ))}
      <Truck buyer={buyer} isStill={isStill} colors={colors} />
    </>
  );
}

/** The sample sale as a small landscape. The text beside it says the same in words. */
export function MarketScene({ buyer, names, isActive, isStill }: MarketSceneProps) {
  const labels = useRef<HTMLDivElement>(null);
  return (
    <div
      aria-hidden
      dir="ltr"
      className="relative size-full animate-in duration-700 fade-in"
    >
      <Canvas
        shadows
        className="cursor-grab active:cursor-grabbing"
        dpr={[1, 1.5]}
        camera={{ position: [0, 15.5, 21.5], fov: 38 }}
        onCreated={({ camera, size }) => {
          // A narrow picture needs a wider view to hold the whole island.
          if (camera instanceof PerspectiveCamera && size.width < size.height * 1.2) {
            camera.fov = 48;
            camera.updateProjectionMatrix();
          }
        }}
        frameloop={isActive ? "always" : "never"}
        // A phone still scrolls the page with a finger that moves up or down.
        style={{ touchAction: "pan-y" }}
      >
        <World buyer={buyer} isStill={isStill} />
        <LabelPlacer labels={labels} />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate={!isStill}
          autoRotateSpeed={0.35}
          minPolarAngle={0.65}
          maxPolarAngle={1.2}
          minAzimuthAngle={-0.7}
          maxAzimuthAngle={0.7}
        />
      </Canvas>
      <div ref={labels} className="pointer-events-none absolute inset-0 overflow-hidden">
        {labelKeys.map((key) => (
          <span
            key={key}
            dir="auto"
            className={cn(
              "invisible absolute top-0 left-0 rounded-md px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap shadow-overlay transition-colors duration-300 select-none",
              key === buyer || (key === "store" && buyer === "faisalabad")
                ? "bg-wheat text-dusk"
                : "bg-card/90 text-foreground",
            )}
          >
            {names[key]}
          </span>
        ))}
      </div>
    </div>
  );
}
