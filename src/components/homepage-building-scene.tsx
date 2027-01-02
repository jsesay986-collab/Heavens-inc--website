"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";

type Point = [number, number, number];

const STAGE_POSITIONS: Point[] = [
  [-10, 0, 5],
  [-8, 0, 1],
  [-5, 0, -2.5],
  [-2, 0, -0.5],
  [1, 0, 2.5],
  [4, 0, -1],
  [7, 0, -1.5],
  [10, 0, 4.8],
  [5, 0, 4],
  [12, 0, 2.8],
  [8, 0, -5],
];

type BoxProps = {
  position: Point;
  size: Point;
  color: string;
  rotation?: Point;
  roughness?: number;
};

function Box({ position, size, color, rotation = [0, 0, 0], roughness = 0.85 }: BoxProps) {
  return (
    <mesh position={position} rotation={rotation}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={roughness} />
    </mesh>
  );
}

type CylinderProps = {
  position: Point;
  radius: number;
  height: number;
  color: string;
  rotation?: Point;
};

function Cylinder({ position, radius, height, color, rotation = [0, 0, 0] }: CylinderProps) {
  return (
    <mesh position={position} rotation={rotation}>
      <cylinderGeometry args={[radius, radius, height, 8]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
  );
}

function TropicalTree({ position, scale = 1 }: { position: Point; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <Cylinder position={[0, 1, 0]} radius={0.16} height={2} color="#75533a" />
      {[0, 1, 2, 3, 4].map((index) => (
        <mesh
          key={index}
          position={[0, 2.05, 0]}
          rotation={[0, 0, (index * Math.PI * 2) / 5]}
          scale={[0.65, 1.25, 0.55]}
        >
          <coneGeometry args={[0.38, 1.8, 6]} />
          <meshStandardMaterial color={index % 2 ? "#3e704c" : "#507d4f"} roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

function SiteWorker({ position, skin = "#70452f", vest = "#d89b2b" }: { position: Point; skin?: string; vest?: string }) {
  return (
    <group position={position}>
      <Cylinder position={[0, 0.34, 0]} radius={0.08} height={0.58} color="#4b443c" />
      <Box position={[-0.1, 0.8, 0]} size={[0.12, 0.48, 0.14]} color="#55483e" />
      <Box position={[0.1, 0.8, 0]} size={[0.12, 0.48, 0.14]} color="#55483e" />
      <Cylinder position={[0, 1.35, 0]} radius={0.21} height={0.58} color={vest} />
      <mesh position={[0, 1.78, 0]}>
        <sphereGeometry args={[0.17, 10, 8]} />
        <meshStandardMaterial color={skin} roughness={0.9} />
      </mesh>
      <Cylinder position={[0, 1.94, 0]} radius={0.21} height={0.09} color="#e9c451" />
      <Box position={[-0.28, 1.37, 0]} size={[0.09, 0.48, 0.1]} color={vest} rotation={[0, 0, -0.22]} />
      <Box position={[0.28, 1.37, 0]} size={[0.09, 0.48, 0.1]} color={vest} rotation={[0, 0, 0.22]} />
    </group>
  );
}

function SurveyEquipment() {
  return (
    <group position={[-10, 0, 5]}>
      <Box position={[-0.35, 0.68, 0]} size={[0.06, 1.35, 0.06]} color="#75533a" rotation={[0, 0, -0.23]} />
      <Box position={[0.35, 0.68, 0]} size={[0.06, 1.35, 0.06]} color="#75533a" rotation={[0, 0, 0.23]} />
      <Box position={[0, 0.68, -0.32]} size={[0.06, 1.35, 0.06]} color="#75533a" rotation={[0.23, 0, 0]} />
      <Cylinder position={[0, 1.38, 0]} radius={0.25} height={0.16} color="#d9aa35" />
      <Box position={[0, 1.58, -0.12]} size={[0.5, 0.13, 0.16]} color="#68706b" />
      <Box position={[0, 1.58, -0.23]} size={[0.1, 0.16, 0.12]} color="#454b48" />
      {[-1, 1].map((side) => (
        <Cylinder key={side} position={[side * 1.2, 0.32, 0.2]} radius={0.07} height={0.65} color="#a84d2f" />
      ))}
      <SiteWorker position={[-0.9, 0, 0.7]} />
    </group>
  );
}

function DrawingTable() {
  return (
    <group position={[-8, 0, 1]}>
      <Box position={[0, 0.82, 0]} size={[1.7, 0.12, 1.1]} color="#80664b" />
      {[-0.65, 0.65].map((x) => (
        <Box key={x} position={[x, 0.4, 0]} size={[0.09, 0.75, 0.09]} color="#80664b" />
      ))}
      <Box position={[0, 0.91, 0]} size={[1.2, 0.025, 0.78]} color="#f2eee5" rotation={[0, 0.08, 0]} />
      {[-0.24, 0, 0.24].map((z) => (
        <Box key={z} position={[0, 0.93, z]} size={[0.9, 0.008, 0.012]} color="#7f9aa0" />
      ))}
      {[-0.36, 0.12].map((x) => (
        <Box key={x} position={[x, 0.93, -0.2]} size={[0.012, 0.008, 0.3]} color="#7f9aa0" />
      ))}
    </group>
  );
}

function SiteOffice() {
  return (
    <group position={[-5, 0, -2.5]}>
      <Box position={[0, 0.75, 0]} size={[1.8, 0.12, 1.1]} color="#75634d" />
      {[-0.68, 0.68].map((x) => (
        <Box key={x} position={[x, 0.37, 0]} size={[0.08, 0.72, 0.08]} color="#75634d" />
      ))}
      <Box position={[-0.35, 0.88, -0.12]} size={[0.58, 0.08, 0.72]} color="#d7d1c3" />
      <Box position={[0.42, 1, 0.08]} size={[0.5, 0.3, 0.4]} color="#a85436" />
      <Box position={[0.42, 1.17, 0.08]} size={[0.42, 0.04, 0.34]} color="#e9e3d7" />
    </group>
  );
}

function StructuralFrame() {
  const columns = [-2.8, -1.4, 0, 1.4];
  return (
    <group>
      {columns.flatMap((x) =>
        [-2.6, 0.5].map((z) => (
          <Box key={`${x}-${z}`} position={[x, 2.1, z]} size={[0.16, 4.2, 0.16]} color="#626c70" />
        ))
      )}
      {columns.slice(0, -1).map((x) => (
        <Box key={x} position={[x + 0.7, 4.08, -1.05]} size={[1.45, 0.16, 0.16]} color="#626c70" />
      ))}
      <Box position={[-0.8, 0.48, -0.95]} size={[3.7, 0.38, 3.5]} color="#b6ada0" />
      <Box position={[-2.4, 0.78, 1]} size={[0.48, 0.3, 0.55]} color="#a89e8e" />
      <Box position={[-1.8, 0.78, 1]} size={[0.48, 0.3, 0.55]} color="#a89e8e" />
    </group>
  );
}

function CurtainWall() {
  return (
    <group position={[1, 1.9, 2.5]}>
      <Box position={[0, 0, 0]} size={[3.4, 3.5, 0.12]} color="#687577" />
      {[-1.08, 0, 1.08].map((x) => (
        <Box key={x} position={[x, 0, 0.08]} size={[0.98, 3.28, 0.04]} color="#9eb6b8" roughness={0.35} />
      ))}
      {[-0.85, 0.25, 1.35].map((x) => (
        <Box key={x} position={[x, 0, 0.12]} size={[0.045, 3.48, 0.08]} color="#515e60" />
      ))}
      {[-0.7, 0.55].map((y) => (
        <Box key={y} position={[0, y, 0.12]} size={[3.32, 0.05, 0.08]} color="#515e60" />
      ))}
    </group>
  );
}

function VisibleServices() {
  return (
    <group>
      {[2.7, 3.5, 4.3, 5.1].map((x) => (
        <Cylinder key={x} position={[x, 3.7, -0.8]} radius={0.055} height={2.4} color="#8b9693" rotation={[0, 0, Math.PI / 2]} />
      ))}
      <Cylinder position={[4, 3.48, -1.2]} radius={0.12} height={5.2} color="#899c9e" rotation={[0, 0, Math.PI / 2]} />
      <Cylinder position={[4.5, 3.22, -1.4]} radius={0.07} height={3.4} color="#a77a51" rotation={[Math.PI / 2, 0, Math.PI / 2]} />
      <Cylinder position={[5.1, 2.92, -1.4]} radius={0.07} height={2.8} color="#899c9e" rotation={[Math.PI / 2, 0, Math.PI / 2]} />
    </group>
  );
}

function FurnishedInterior() {
  return (
    <group position={[7, 0, -1.5]}>
      <Box position={[0, 0.58, 0]} size={[3, 0.12, 2.8]} color="#c9bba5" />
      <Box position={[0.2, 0.98, -0.3]} size={[1.3, 0.65, 0.55]} color="#8d755d" />
      <Box position={[0.2, 1.33, -0.3]} size={[1.32, 0.12, 0.6]} color="#d4c6ae" />
      <Box position={[-0.7, 0.94, 0.75]} size={[0.75, 0.1, 0.5]} color="#735e48" />
      {[-0.95, -0.45].map((x) => (
        <Box key={x} position={[x, 0.68, 0.75]} size={[0.06, 0.5, 0.06]} color="#735e48" />
      ))}
      <Box position={[1.05, 1.35, 0.1]} size={[0.05, 1.6, 0.06]} color="#80715c" />
      <Box position={[0.9, 2.15, 0.1]} size={[0.38, 0.45, 0.12]} color="#d2c6b1" />
    </group>
  );
}

function SiteGrounds() {
  return (
    <group>
      <Box position={[9.8, 0.05, 5.7]} size={[5.5, 0.12, 0.18]} color="#aaa497" />
      <Box position={[9.8, 0.05, 6.15]} size={[5.5, 0.12, 0.18]} color="#aaa497" />
      <Box position={[9.8, -0.02, 5.92]} size={[5.1, 0.035, 0.12]} color="#596f72" />
      {[[11.5, 0, 4.9], [12.5, 0, 5.1], [13.2, 0, 4.8]].map(([x, y, z]) => (
        <TropicalTree key={`${x}-${z}`} position={[x, y, z]} scale={0.65} />
      ))}
      {[8.2, 9.1, 10].map((x) => (
        <Box key={x} position={[x, 0.05, 4.7]} size={[0.55, 0.12, 0.48]} color="#b7ad9f" />
      ))}
    </group>
  );
}

function Supervisor() {
  return (
    <group position={[5, 0, 4]}>
      <SiteWorker position={[0, 0, 0]} skin="#70452f" vest="#d89b2b" />
      <Box position={[0.44, 1.2, 0.1]} size={[0.34, 0.46, 0.07]} color="#e8e1d2" rotation={[0.2, 0, -0.25]} />
      <Box position={[0.44, 1.2, 0.14]} size={[0.22, 0.03, 0.02]} color="#7e8a86" rotation={[0.2, 0, -0.25]} />
    </group>
  );
}

function HandoverKeys() {
  return (
    <group position={[12, 0.9, 2.8]}>
      <mesh rotation={[0, 0, 0.35]}>
        <torusGeometry args={[0.18, 0.045, 8, 16]} />
        <meshStandardMaterial color="#9a7b42" metalness={0.55} roughness={0.4} />
      </mesh>
      <Box position={[0.25, -0.15, 0]} size={[0.46, 0.07, 0.07]} color="#9a7b42" />
      <Box position={[0.4, -0.21, 0]} size={[0.06, 0.15, 0.07]} color="#9a7b42" />
      <SiteWorker position={[-0.9, -0.9, -0.2]} skin="#583b2f" vest="#c98436" />
    </group>
  );
}

function ClientMeeting() {
  return (
    <group position={[8, 0, -5]}>
      <SiteWorker position={[-0.55, 0, 0]} skin="#70452f" vest="#d89b2b" />
      <SiteWorker position={[0.55, 0, 0]} skin="#4f362b" vest="#c98436" />
      <Box position={[0, 0.95, 0.4]} size={[0.8, 0.08, 0.45]} color="#80664b" />
    </group>
  );
}

function SierraLeoneSite() {
  return (
    <group>
      <mesh position={[0, -0.26, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[38, 32]} />
        <meshStandardMaterial color="#a45133" roughness={1} />
      </mesh>
      <mesh position={[0, -0.28, -23]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[42, 12]} />
        <meshStandardMaterial color="#4a96ad" roughness={0.72} />
      </mesh>
      {[-13, -8, -3, 3, 8, 13].map((x, index) => (
        <mesh key={x} position={[x, 1.2 + (index % 3) * 0.45, -14]} scale={[3.6, 2.1 + (index % 3) * 0.5, 1.8]}>
          <coneGeometry args={[1, 1, 5]} />
          <meshStandardMaterial color={index % 2 ? "#6f8b66" : "#829675"} roughness={1} />
        </mesh>
      ))}
      {[[-14, 0, 7], [14, 0, 7], [-13, 0, -5]].map(([x, y, z]) => (
        <TropicalTree key={`${x}-${z}`} position={[x, y, z]} scale={1.15} />
      ))}
      <SurveyEquipment />
      <DrawingTable />
      <SiteOffice />

      <group>
        <Box position={[0, 0.2, 0]} size={[22, 0.4, 9]} color="#c0b7a8" />
        <Box position={[0, 1.7, -4.35]} size={[22, 3.1, 0.18]} color="#d5cbbc" />
        <Box position={[-10.9, 1.65, -0.5]} size={[0.18, 3, 7.5]} color="#d5cbbc" />
        {[-10, -6, -2, 2, 6, 10].map((x) => (
          <Box key={x} position={[x, 2.25, 3.35]} size={[0.18, 4.5, 0.18]} color="#b7ad9c" />
        ))}
        <Box position={[0, 4.58, -1.9]} size={[23, 0.28, 5.1]} color="#8a7962" />
        <Box position={[0, 4.55, 3.1]} size={[24, 0.24, 2.1]} color="#8a7962" />
        <StructuralFrame />
        <CurtainWall />
        <VisibleServices />
        <FurnishedInterior />
        <SiteGrounds />
        <Supervisor />
        <HandoverKeys />
        <ClientMeeting />
        {[-8, -3, 2, 7].map((x) => (
          <Box key={x} position={[x, 3.65, 0.7]} size={[0.08, 0.85, 0.08]} color="#9c8b73" />
        ))}
      </group>
    </group>
  );
}

function StageCamera({ activeStage, staticMode }: { activeStage: number; staticMode: boolean }) {
  const { camera } = useThree();
  const target = useRef(new THREE.Vector3(0, 1.6, 0));
  const nextTarget = useRef(new THREE.Vector3(0, 1.6, 0));
  const nextPosition = useRef(new THREE.Vector3(10, 16, 29));

  useEffect(() => {
    camera.position.set(10, 16, 29);
    camera.lookAt(0, 1.6, 0);
  }, [camera]);

  useFrame((_, delta) => {
    if (staticMode) return;
    const point = STAGE_POSITIONS[activeStage] ?? STAGE_POSITIONS[0];
    nextTarget.current.set(point[0], 1.3, point[2]);
    nextPosition.current.set(point[0] + 5.2, 8.5, point[2] + 11.5);
    const amount = 1 - Math.exp(-2.4 * delta);
    target.current.lerp(nextTarget.current, amount);
    camera.position.lerp(nextPosition.current, amount);
    camera.lookAt(target.current);
  });

  return null;
}

function StageMarker({
  position,
  index,
  active,
  onSelect,
}: {
  position: Point;
  index: number;
  active: boolean;
  onSelect: (index: number) => void;
}) {
  return (
    <group
      position={position}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(index);
      }}
    >
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.28, 0.4, 20]} />
        <meshBasicMaterial color={active ? "#007E21" : "#687b7c"} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.46, 0]}>
        <sphereGeometry args={[0.11, 8, 6]} />
        <meshBasicMaterial color={active ? "#FE7F2D" : "#f3eee3"} />
      </mesh>
      <mesh position={[0, 0.48, 0]}>
        <sphereGeometry args={[0.62, 10, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

type Props = {
  activeStage: number;
  staticMode: boolean;
  onSelectStage: (index: number) => void;
  onReady: () => void;
  description: string;
};

export function HomepageBuildingScene({
  activeStage,
  staticMode,
  onSelectStage,
  onReady,
  description,
}: Props) {
  return (
    <div role="img" aria-label={description} className="h-full w-full">
      <Canvas
        camera={{ position: [10, 16, 29], fov: 38 }}
        dpr={staticMode ? 1 : [1, 1.35]}
        frameloop={staticMode ? "demand" : "always"}
        gl={{ antialias: !staticMode, powerPreference: "low-power" }}
        onCreated={onReady}
      >
        <color attach="background" args={["#e8e5dc"]} />
        <ambientLight intensity={1.05} />
        <directionalLight position={[10, 18, 12]} intensity={2} />
        <SierraLeoneSite />
        <StageCamera activeStage={activeStage} staticMode={staticMode} />
        {STAGE_POSITIONS.map((position, index) => (
          <StageMarker
            key={index}
            position={position}
            index={index}
            active={activeStage === index}
            onSelect={onSelectStage}
          />
        ))}
      </Canvas>
    </div>
  );
}
