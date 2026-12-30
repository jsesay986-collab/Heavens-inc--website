/* eslint-disable react-hooks/immutability */
"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, PointerLockControls } from "@react-three/drei";
import { Physics, RigidBody } from "@react-three/rapier";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

function Walker({ floor, reset }: { floor: number; reset: number }) {
  const { camera } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  useEffect(() => {
    camera.position.set(0, floor ? 4.7 : 1.7, 8);
  }, [camera, floor, reset]);
  useEffect(() => {
    const down = (e: KeyboardEvent) => { keys.current[e.code] = true; };
    const up = (e: KeyboardEvent) => { keys.current[e.code] = false; };
    window.addEventListener("keydown", down); window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, []);
  useFrame((_, delta) => {
    const speed = 3.2 * delta;
    const direction = new THREE.Vector3();
    camera.getWorldDirection(direction); direction.y = 0; direction.normalize();
    const right = new THREE.Vector3().crossVectors(direction, camera.up).normalize();
    if (keys.current.KeyW || keys.current.ArrowUp) camera.position.addScaledVector(direction, speed);
    if (keys.current.KeyS || keys.current.ArrowDown) camera.position.addScaledVector(direction, -speed);
    if (keys.current.KeyA || keys.current.ArrowLeft) camera.position.addScaledVector(right, speed);
    if (keys.current.KeyD || keys.current.ArrowRight) camera.position.addScaledVector(right, -speed);
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -8.8, 8.8);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -8.8, 8.8);
  });
  return null;
}

function Villa({ floor }: { floor: number }) {
  const y = floor * 3;
  return (
    <group position={[0, y, 0]}>
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[0, -0.06, 0]} receiveShadow><boxGeometry args={[20, 0.12, 20]} /><meshStandardMaterial color="#ded8cc" /></mesh>
      </RigidBody>
      {[-9, 9].map((x) => <RigidBody key={`side${x}`} type="fixed" colliders="cuboid"><mesh position={[x, 1.5, 0]} castShadow receiveShadow><boxGeometry args={[0.18, 3, 18]} /><meshStandardMaterial color="#ddd7ca" /></mesh></RigidBody>)}
      {[-9, 9].map((z) => <RigidBody key={`end${z}`} type="fixed" colliders="cuboid"><mesh position={[0, 1.5, z]} castShadow receiveShadow><boxGeometry args={[18, 3, 0.18]} /><meshStandardMaterial color="#ddd7ca" /></mesh></RigidBody>)}
      {[-5, 0, 5].map((x) => <RigidBody key={x} type="fixed" colliders="cuboid"><mesh position={[x, 1.5, 2]} castShadow><boxGeometry args={[0.14, 3, 14]} /><meshStandardMaterial color="#bdb5a7" /></mesh></RigidBody>)}
      <RigidBody type="fixed" colliders="cuboid"><mesh position={[0, 3.06, 0]}><boxGeometry args={[18.2, 0.12, 18.2]} /><meshStandardMaterial color="#b7ad9d" /></mesh></RigidBody>
    </group>
  );
}

export function DemoViewer() {
  const [floor, setFloor] = useState(0);
  const [reset, setReset] = useState(0);
  const [started, setStarted] = useState(false);
  return (
    <div className="relative h-[70vh] min-h-[520px] overflow-hidden bg-[#8d897f]">
      {!started && <button onClick={() => setStarted(true)} className="absolute inset-0 z-20 m-auto h-fit w-fit bg-[#171717] px-6 py-4 text-sm text-white">Enter demonstration villa</button>}
      <Canvas shadows camera={{ position:[0,1.7,8], fov:70 }}>
        <color attach="background" args={["#aca99f"]} />
        <ambientLight intensity={0.7} /><directionalLight position={[10,15,8]} intensity={1.5} castShadow />
        <Physics gravity={[0,-9.81,0]}><Villa floor={floor} /></Physics>
        <Environment preset="city" />
        {started && <PointerLockControls />}
        <Walker floor={floor} reset={reset} />
      </Canvas>
      <div className="absolute left-4 top-4 z-10 rounded bg-[#171717]/90 p-3 text-xs text-white">
        <p>WASD / arrows move · mouse looks · Esc releases</p>
      </div>
      <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2">
        {[0,1].map((n) => <button key={n} onClick={() => setFloor(n)} className={`px-4 py-2 text-sm ${floor === n ? "bg-[#c8a96b] text-[#171717]" : "bg-white text-[#171717]"}`}>Floor {n+1}</button>)}
        <button onClick={() => setReset(v => v+1)} className="bg-white px-4 py-2 text-sm">Reset</button>
      </div>
    </div>
  );
}
