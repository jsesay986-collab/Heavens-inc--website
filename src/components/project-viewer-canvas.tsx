"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import { Component, Suspense, useEffect, useMemo, type ErrorInfo, type ReactNode } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { LocalizedProjectModel } from "@/data/project-models";

type Point = [number, number, number];

class ModelLoadBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("The configured GLB project model could not be loaded.", error, info);
    this.props.onError();
  }

  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

function Box({
  position,
  size,
  color,
  opacity = 1,
}: {
  position: Point;
  size: Point;
  color: string;
  opacity?: number;
}) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.88} transparent={opacity < 1} opacity={opacity} />
    </mesh>
  );
}

function ConceptBuilding({ floor, view }: { floor: number; view: "exterior" | "interior" }) {
  const secondFloor = 3.2;
  return (
    <group>
      <Box position={[0, -0.2, 0]} size={[22, 0.4, 22]} color="#a45133" />
      <Box position={[0, 0.13, 0]} size={[11.5, 0.24, 8.6]} color="#bdb4a5" />

      {[0, 1].map((level) => {
        const baseY = level * secondFloor;
        return (
          <group key={level} position={[0, baseY, 0]} visible={floor === level || view === "exterior"}>
            <Box position={[0, 0.22, 0]} size={[10.8, 0.24, 7.8]} color="#c6bcac" />
            {[-4.8, 4.8].map((x) => (
              <Box key={`col-${x}`} position={[x, 1.65, 3.1]} size={[0.22, 3.1, 0.22]} color="#b2a794" />
            ))}
            <Box position={[0, 3.18, 0]} size={[11.6, 0.22, 8.6]} color="#8c7c65" />
            <Box position={[0, 3.08, 3.45]} size={[12.8, 0.18, 3.2]} color="#8c7c65" />
            {view === "exterior" && (
              <>
                <Box position={[-5.15, 1.82, 0]} size={[0.2, 3.1, 7.1]} color="#d3cbbb" />
                <Box position={[5.15, 1.82, 0]} size={[0.2, 3.1, 7.1]} color="#d3cbbb" />
                <Box position={[0, 1.82, -3.72]} size={[10.1, 3.1, 0.18]} color="#d3cbbb" />
                <Box position={[-4.4, 1.8, 3.55]} size={[1.5, 2.8, 0.16]} color="#d3cbbb" />
                <Box position={[4.4, 1.8, 3.55]} size={[1.5, 2.8, 0.16]} color="#d3cbbb" />
              </>
            )}
            {[-2.2, 1.4].map((x) => (
              <Box key={`wall-${x}`} position={[x, 1.75, -0.6]} size={[0.12, 2.9, 3.2]} color="#b9af9f" />
            ))}
            {level === floor && (
              <>
                <Box position={[-2.4, 0.74, 0.9]} size={[2.1, 0.8, 0.78]} color="#8a7259" />
                <Box position={[-2.4, 1.18, 0.9]} size={[2.12, 0.12, 0.82]} color="#d2c4ac" />
                <Box position={[1.9, 0.62, -1.7]} size={[1.5, 0.12, 0.82]} color="#735e48" />
                {[-0.55, 0.55].map((x) => (
                  <Box key={`leg-${x}`} position={[1.9 + x, 0.32, -1.7]} size={[0.08, 0.5, 0.08]} color="#735e48" />
                ))}
                <Box position={[4, 1.02, -0.7]} size={[0.1, 1.9, 0.12]} color="#7e8d89" />
                <Box position={[4, 1.85, -0.7]} size={[0.48, 0.48, 0.08]} color="#9ab2b0" />
              </>
            )}
          </group>
        );
      })}

      {view === "exterior" && (
        <group>
          <Box position={[0, 6.55, 0]} size={[12.8, 0.28, 9.2]} color="#8c7c65" />
          {[-7, 7].map((x) => (
            <group key={x} position={[x, 0, 7]}>
              <mesh position={[0, 1.35, 0]}>
                <cylinderGeometry args={[0.16, 0.2, 2.7, 8]} />
                <meshStandardMaterial color="#75533a" roughness={0.95} />
              </mesh>
              <mesh position={[0, 3.1, 0]}>
                <coneGeometry args={[1.05, 2.1, 7]} />
                <meshStandardMaterial color="#507d4f" roughness={1} />
              </mesh>
            </group>
          ))}
          <Box position={[0, 0.12, 6]} size={[16, 0.18, 0.24]} color="#a79d8f" />
          <Box position={[0, 0.12, 6.48]} size={[16, 0.18, 0.24]} color="#a79d8f" />
          <Box position={[0, 0.02, 6.24]} size={[15.4, 0.04, 0.1]} color="#596f72" />
        </group>
      )}
    </group>
  );
}

function ModelAsset({
  modelPath,
  floor,
  view,
}: {
  modelPath: string;
  floor: number;
  view: "exterior" | "interior";
}) {
  const { scene } = useGLTF(modelPath);
  const model = useMemo(() => scene.clone(true), [scene]);
  useEffect(() => {
    model.traverse((node) => {
      const name = node.name.toLowerCase();
      if (name.includes("exterior") || name.includes("shell") || name.includes("roof")) {
        node.visible = view === "exterior";
      } else if (name.includes("interior")) {
        node.visible = view === "interior";
      }

      const floorMatch = name.match(/(?:floor|level)[ _-]?([12])/);
      if (floorMatch) {
        const nodeFloor = Number(floorMatch[1]) - 1;
        if (view === "interior") node.visible = nodeFloor === floor;
      }
    });
  }, [floor, model, view]);
  return <primitive object={model} />;
}

function ViewerScene({ model, floor, view }: { model: LocalizedProjectModel; floor: number; view: "exterior" | "interior" }) {
  if (model.modelPath) return <ModelAsset modelPath={model.modelPath} floor={floor} view={view} />;
  return <ConceptBuilding floor={floor} view={view} />;
}

export type ViewerControlsHandle = OrbitControlsImpl;

export function ProjectViewerCanvas({
  model,
  floor,
  view,
  autoRotate,
  staticMode,
  controlsRef,
  description,
  onReady,
  onModelError,
}: {
  model: LocalizedProjectModel;
  floor: number;
  view: "exterior" | "interior";
  autoRotate: boolean;
  staticMode: boolean;
  controlsRef: React.RefObject<ViewerControlsHandle | null>;
  description: string;
  onReady: () => void;
  onModelError: () => void;
}) {
  return (
    <div role="img" aria-label={description} className="h-full w-full">
      <Canvas
        camera={{ position: [15, 12, 18], fov: 40 }}
        dpr={staticMode ? 1 : [1, 1.4]}
        frameloop={staticMode ? "demand" : "always"}
        gl={{ antialias: !staticMode, powerPreference: "low-power" }}
        onCreated={onReady}
      >
        <color attach="background" args={["#e8e5dc"]} />
        <ambientLight intensity={1.15} />
        <directionalLight position={[9, 16, 10]} intensity={2} castShadow />
        <ModelLoadBoundary onError={onModelError}>
          <Suspense fallback={null}>
            <ViewerScene model={model} floor={floor} view={view} />
          </Suspense>
        </ModelLoadBoundary>
        <OrbitControls
          ref={controlsRef}
          makeDefault
          target={[0, floor === 0 ? 1.7 : 4.9, 0]}
          minDistance={8}
          maxDistance={34}
          minPolarAngle={0.2}
          maxPolarAngle={Math.PI * 0.49}
          enableDamping
          autoRotate={autoRotate && !staticMode}
          autoRotateSpeed={0.65}
        />
      </Canvas>
    </div>
  );
}

export function rotateViewer(
  controls: ViewerControlsHandle | null,
  deltaAzimuth: number,
  deltaPolar: number
) {
  if (!controls) return;
  const offset = new THREE.Vector3().subVectors(controls.object.position, controls.target);
  const spherical = new THREE.Spherical().setFromVector3(offset);
  spherical.theta += deltaAzimuth;
  spherical.phi = THREE.MathUtils.clamp(spherical.phi + deltaPolar, 0.2, Math.PI * 0.49);
  offset.setFromSpherical(spherical);
  controls.object.position.copy(controls.target).add(offset);
  controls.update();
}

export function zoomViewer(controls: ViewerControlsHandle | null, factor: number) {
  if (!controls) return;
  const offset = new THREE.Vector3().subVectors(controls.object.position, controls.target);
  offset.multiplyScalar(factor);
  const distance = THREE.MathUtils.clamp(offset.length(), controls.minDistance, controls.maxDistance);
  offset.setLength(distance);
  controls.object.position.copy(controls.target).add(offset);
  controls.update();
}
