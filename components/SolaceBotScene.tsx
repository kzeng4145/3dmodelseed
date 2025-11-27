"use client";

import React, { useRef, useMemo, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  OrbitControls,
  Decal,
  Text,
  Environment,
  ContactShadows,
  Float,
  RoundedBox
} from "@react-three/drei";
import * as THREE from "three";

// --- TEXTURE GENERATION ---

function generateFaceTexture(isWinking: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Clear (Transparent)
  ctx.clearRect(0, 0, 1024, 1024);

  // 1. Black Rounded Screen Background
  // We want a "squircle" shape.
  const x = 112;
  const y = 112;
  const w = 800;
  const h = 800;
  const r = 200;

  ctx.fillStyle = "#050505"; // Deep black
  ctx.beginPath();
  // Draw rounded rectangle manually for better browser compatibility
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();

  // 2. Face Elements (White)
  ctx.fillStyle = "#FFFFFF";

  // Left Eye (Oval)
  ctx.beginPath();
  ctx.ellipse(360, 450, 40, 65, 0, 0, Math.PI * 2);
  ctx.fill();

  // Right Eye (Oval or Wink)
  if (isWinking) {
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 30;
    ctx.lineCap = "round";
    ctx.beginPath();
    // Draw a happy wink (arch)
    ctx.moveTo(624, 450);
    ctx.quadraticCurveTo(664, 410, 704, 450);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.ellipse(664, 450, 40, 65, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Smile (Stroke)
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 30;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(512, 520, 100, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();

  return new THREE.CanvasTexture(canvas);
}

// --- COMPONENTS ---

const Body = ({ winking, onClick }: { winking: boolean; onClick: () => void }) => {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    return generateFaceTexture(winking);
  }, [winking]);

  const handlePointerOver = () => {
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    document.body.style.cursor = 'auto';
  };

  return (
    <mesh
      position={[0, 0, 0]}
      castShadow
      receiveShadow
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <sphereGeometry args={[1.2, 64, 64]} />
      {/* Soft Touch Plastic Material - Matte White */}
      <meshPhysicalMaterial
        color="#F9F9F9"
        roughness={0.8}
        clearcoat={0.0}
        clearcoatRoughness={1.0}
        metalness={0.0}
      />

      {/* The Screen Decal */}
      {texture && (
        <Decal
          position={[0, 0.15, 1.15]} // Projected onto the front
          rotation={[0, 0, 0]}
          scale={[1.4, 1.4, 1]} // Size of the decal
        >
          <meshPhysicalMaterial
            map={texture}
            transparent
            roughness={1.0} // Fully matte
            clearcoat={0.0}
            metalness={0.0}
            envMapIntensity={0.0} // No environment reflections
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </Decal>
      )}
    </mesh>
  );
};

const Sprout = () => (
  <group position={[0, 1.18, 0]}>
    {/* Base Transition (Fillet) */}
    <mesh position={[0, -0.05, 0]}>
      <cylinderGeometry args={[0.05, 0.1, 0.15, 32]} />
      <meshStandardMaterial color="#8BC34A" roughness={0.8} />
    </mesh>

    {/* Stem */}
    <mesh position={[0, 0.1, 0]}>
      <cylinderGeometry args={[0.05, 0.05, 0.3, 32]} />
      <meshStandardMaterial color="#8BC34A" roughness={0.8} />
    </mesh>

    {/* Branching Point */}
    <group position={[0, 0.25, 0]}>
      {/* Smooth Joint */}
      <mesh>
        <sphereGeometry args={[0.055, 32, 32]} />
        <meshStandardMaterial color="#8BC34A" roughness={0.8} />
      </mesh>

      {/* Left Leaf */}
      <group rotation={[0, 0, Math.PI / 4]}>
        {/* Leaf Shape - Stretched Sphere */}
        <mesh position={[0, 0.25, 0]} scale={[0.3, 1, 0.3]}>
          <sphereGeometry args={[0.3, 32, 32]} />
          <meshStandardMaterial color="#8BC34A" roughness={0.8} />
        </mesh>
      </group>

      {/* Right Leaf */}
      <group rotation={[0, 0, -Math.PI / 4]}>
        <mesh position={[0, 0.25, 0]} scale={[0.3, 1, 0.3]}>
          <sphereGeometry args={[0.3, 32, 32]} />
          <meshStandardMaterial color="#8BC34A" roughness={0.8} />
        </mesh>
      </group>
    </group>
  </group>
);

const MainButton = () => (
  <group position={[0, -0.6, 1.02]} rotation={[0.4, 0, 0]}>
    {/* Button Ring/Base - Flush with body */}
    <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.22, 0.22, 0.05, 64]} />
      <meshStandardMaterial color="#F0F0F0" roughness={0.8} metalness={0.0} />
    </mesh>

    {/* Inner Button Surface */}
    <mesh position={[0, 0, 0.026]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.18, 0.18, 0.01, 64]} />
      <meshStandardMaterial color="#FFFFFF" roughness={0.8} metalness={0.0} />
    </mesh>

    {/* The Text Label */}
    <Text
      position={[0, 0, 0.04]}
      fontSize={0.08}
      color="#B0B0B0"
      font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff" // Use a standard font URL or default
      anchorX="center"
      anchorY="middle"
    >
      Solace
    </Text>
  </group>
);

const BackDetails = () => (
  <group rotation={[0, Math.PI, 0]}>
    {/* Speaker Holes - Pattern of small dark circles */}
    <group position={[0, 0.1, 1.16]} rotation={[-0.1, 0, 0]}>
      {/* Center */}
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.05, 16]} />
        <meshStandardMaterial color="#D0D0D0" roughness={0.8} />
      </mesh>

      {/* Inner Ring (6) */}
      {[...Array(6)].map((_, i) => (
        <mesh key={`inner-${i}`} position={[0.12 * Math.cos(i * Math.PI / 3), 0.12 * Math.sin(i * Math.PI / 3), 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.05, 16]} />
          <meshStandardMaterial color="#D0D0D0" roughness={0.8} />
        </mesh>
      ))}

      {/* Outer Ring (6 - offset) */}
      {[...Array(6)].map((_, i) => (
        <mesh key={`outer-${i}`} position={[0.22 * Math.cos((i * Math.PI / 3) + Math.PI / 6), 0.22 * Math.sin((i * Math.PI / 3) + Math.PI / 6), 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.05, 16]} />
          <meshStandardMaterial color="#D0D0D0" roughness={0.8} />
        </mesh>
      ))}
    </group>

    {/* Charging Port Area */}
    <group position={[0, -0.7, 0.95]} rotation={[0.6, 0, 0]}>
      {/* Small hole above port */}
      <mesh position={[0, 0.12, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.05, 16]} />
        <meshStandardMaterial color="#333333" />
      </mesh>

      {/* Port Recess */}
      <mesh position={[0, 0, 0]}>
        <RoundedBox args={[0.4, 0.12, 0.05]} radius={0.05} smoothness={4}>
          <meshStandardMaterial color="#E5E5E5" roughness={0.8} />
        </RoundedBox>
      </mesh>

      {/* USB-C Hole */}
      <mesh position={[0, 0, 0.01]}>
        <RoundedBox args={[0.25, 0.06, 0.05]} radius={0.02} smoothness={4}>
          <meshStandardMaterial color="#101010" roughness={0.8} />
        </RoundedBox>
      </mesh>
    </group>
  </group>
);

const Robot = () => {
  const groupRef = useRef<THREE.Group>(null);
  const [winking, setWinking] = useState(false);

  const handleInteract = () => {
    // Wink
    setWinking(true);
    setTimeout(() => setWinking(false), 600);
  };

  useFrame((state) => {
    if (groupRef.current) {
      const mouseX = state.mouse.x * 0.3; // Reduced sensitivity for weight
      const mouseY = state.mouse.y * 0.3;

      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, mouseX, 0.05);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, -mouseY, 0.05);
    }
  });

  return (
    <Float speed={2.5} rotationIntensity={0.1} floatIntensity={0.4} floatingRange={[-0.1, 0.1]}>
      <group ref={groupRef} position={[0, -0.5, 0]} scale={[0.7, 0.7, 0.7]}>
        <Body winking={winking} onClick={handleInteract} />
        <Sprout />
        <MainButton />
        <BackDetails />
      </group>
    </Float>
  );
};

// --- MAIN SCENE ---

export default function SolaceBotScene() {
  return (
    <div style={{ width: "100%", height: "100%", background: "#E5E5E5", position: "absolute", top: 0, left: 0, minHeight: "100vh" }}>
      <Canvas shadows camera={{ position: [0, 0, 4.5], fov: 35 }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}>

        {/* 1. LIGHTING (Soft Studio Setup) */}
        <ambientLight intensity={0.7} />

        {/* Key Light */}
        <spotLight
          position={[5, 8, 5]}
          angle={0.4}
          penumbra={0.5}
          intensity={1.5}
          castShadow
          shadow-bias={-0.0001}
          shadow-mapSize={[1024, 1024]}
        />

        {/* Fill Light */}
        <spotLight position={[-5, 2, 5]} intensity={0.8} color="#E6E6FA" />

        {/* Rim Light */}
        <spotLight position={[0, 5, -5]} intensity={1.0} color="#FFFFFF" />

        {/* Environment for reflections */}
        <Environment preset="warehouse" environmentIntensity={0.5} />

        {/* 2. THE ROBOT */}
        <Robot />

        {/* 3. SHADOWS */}
        <ContactShadows
          position={[0, -1.7, 0]}
          opacity={0.3}
          scale={12}
          blur={2.5}
          far={4}
          color="#000000"
        />

        <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={Math.PI / 3} maxPolarAngle={Math.PI / 1.8} />
      </Canvas>
    </div>
  );
}
