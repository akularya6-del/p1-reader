"use client";

import * as THREE from "three";
import { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox, Environment, Float } from "@react-three/drei";
import { easing } from "maath";

const CARD_DATA = [
  { color: "#1e1b4b", emissive: "#4338ca" },
  { color: "#0f172a", emissive: "#0ea5e9" },
  { color: "#1a0f3c", emissive: "#7c3aed" },
  { color: "#0c1a2e", emissive: "#0284c7" },
  { color: "#1e1b4b", emissive: "#6366f1" },
  { color: "#120f2e", emissive: "#8b5cf6" },
  { color: "#0a1628", emissive: "#38bdf8" },
  { color: "#16103a", emissive: "#a78bfa" },
];

function Card({
  color,
  emissive,
  position,
  rotation,
}: {
  color: string;
  emissive: string;
  position: [number, number, number];
  rotation: [number, number, number];
}) {
  const ref = useRef<THREE.Mesh>(null!);
  const [hovered, hover] = useState(false);

  useFrame((_, delta) => {
    if (!ref.current) return;
    easing.damp3(ref.current.scale, hovered ? 1.12 : 1, 0.15, delta);
  });

  return (
    <Float speed={1} floatIntensity={0.3} rotationIntensity={0.2}>
      <RoundedBox
        ref={ref}
        args={[0.9, 1.3, 0.04]}
        radius={0.08}
        smoothness={8}
        position={position}
        rotation={rotation as unknown as THREE.Euler}
        onPointerOver={(e) => { e.stopPropagation(); hover(true); }}
        onPointerOut={() => hover(false)}
      >
        <meshStandardMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={hovered ? 0.6 : 0.2}
          roughness={0.05}
          metalness={0.8}
          transparent
          opacity={0.9}
        />
      </RoundedBox>
    </Float>
  );
}

function Carousel({ radius = 2.2, count = 8 }: { radius?: number; count?: number }) {
  const groupRef = useRef<THREE.Group>(null!);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.08;
    easing.damp3(
      state.camera.position,
      [-state.pointer.x * 0.5, state.pointer.y * 0.3 + 0.5, 8],
      0.5,
      delta
    );
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <group ref={groupRef}>
      {CARD_DATA.slice(0, count).map((card, i) => (
        <Card
          key={i}
          color={card.color}
          emissive={card.emissive}
          position={[
            Math.sin((i / count) * Math.PI * 2) * radius,
            (i % 2 === 0 ? 0.3 : -0.3),
            Math.cos((i / count) * Math.PI * 2) * radius,
          ]}
          rotation={[0, Math.PI + (i / count) * Math.PI * 2, 0]}
        />
      ))}
    </group>
  );
}

export function CardCarousel3D() {
  return (
    <Canvas
      camera={{ position: [0, 0.5, 8], fov: 40 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: "transparent" }}
    >
      <ambientLight intensity={0.4} />
      <directionalLight position={[5, 8, 5]} intensity={1.5} />
      <pointLight position={[-3, 2, -3]} intensity={1} color="#6366f1" />
      <pointLight position={[3, -2, 3]} intensity={0.8} color="#0ea5e9" />
      <Carousel />
      <Environment preset="night" />
    </Canvas>
  );
}
