import React, { useCallback, useEffect, useLayoutEffect, useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { type PlanetModel } from "../../data/PlanetaryData";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { readHslToken } from "@/lib/color-tokens";

interface Planet3DProps {
  planet: PlanetModel;
}

const AI_COLOR_FALLBACK = "#a9fc03";

interface NeuralMeshProps {
  color: string;
  paused: boolean;
  /**
   * Reports the instance-buffer state so the reduced-motion regression test can
   * assert the nodes were actually placed instead of staying at the origin.
   */
  onDiagnostics?: (nodeCount: number, distinctPositions: number) => void;
}

// --- Neural Network Mesh (AI Belt) ---
const NeuralMesh: React.FC<NeuralMeshProps> = ({ color, paused, onDiagnostics }) => {
  const groupRef = useRef<THREE.Group>(null);
  const nodesRef = useRef<THREE.InstancedMesh>(null);
  const pulsesRef = useRef<THREE.InstancedMesh>(null);

  const icoGeo = useMemo(() => new THREE.IcosahedronGeometry(1.5, 2), []);
  const positions = useMemo(() => icoGeo.attributes.position.array as Float32Array, [icoGeo]);
  const uniqueVertices = useMemo(() => {
    const map = new Map<string, THREE.Vector3>();
    for (let i = 0; i < positions.length; i += 3) {
      const key = `${positions[i].toFixed(3)},${positions[i + 1].toFixed(3)},${positions[i + 2].toFixed(3)}`;
      if (!map.has(key)) {
        map.set(key, new THREE.Vector3(positions[i], positions[i + 1], positions[i + 2]));
      }
    }
    return Array.from(map.values());
  }, [positions]);

  const indices = icoGeo.index ? (icoGeo.index.array as Uint16Array) : null;
  const edges = useMemo(() => {
    if (!indices) return [];
    const set = new Set<string>();
    const result: [number, number][] = [];
    for (let i = 0; i < indices.length; i += 3) {
      const tri = [indices[i], indices[i + 1], indices[i + 2]];
      for (let j = 0; j < 3; j++) {
        const a = tri[j],
          b = tri[(j + 1) % 3];
        const key = Math.min(a, b) + "-" + Math.max(a, b);
        if (!set.has(key)) {
          set.add(key);
          result.push([a, b]);
        }
      }
    }
    return result;
  }, [indices]);

  const linePositions = useMemo(() => {
    const arr: number[] = [];
    for (const [a, b] of edges) {
      const pA = new THREE.Vector3().fromBufferAttribute(icoGeo.attributes.position, a);
      const pB = new THREE.Vector3().fromBufferAttribute(icoGeo.attributes.position, b);
      arr.push(pA.x, pA.y, pA.z, pB.x, pB.y, pB.z);
    }
    return new Float32Array(arr);
  }, [edges, icoGeo]);

  const nodeGeo = useMemo(() => new THREE.SphereGeometry(0.06, 8, 8), []);
  const nodeMat = useMemo(() => new THREE.MeshBasicMaterial({ color }), [color]);
  const pulseGeo = useMemo(() => new THREE.SphereGeometry(0.12, 8, 8), []);
  const pulseMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.3 }),
    [color],
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);

  const pulseStates = useMemo(
    () =>
      uniqueVertices.map((_, index) => ({
        phase: (index * 1.7) % (Math.PI * 2),
        speed: 0.8 + ((index * 0.37) % 1.8),
      })),
    [uniqueVertices],
  );

  // Node positions never change: write their matrices once so the network is
  // visible in the first frame, including under reduced motion.
  useLayoutEffect(() => {
    const writeMatrices = (mesh: THREE.InstancedMesh | null) => {
      if (!mesh) return;
      for (let i = 0; i < uniqueVertices.length; i++) {
        dummy.position.copy(uniqueVertices[i]);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    };

    writeMatrices(nodesRef.current);
    writeMatrices(pulsesRef.current);

    // Report what is actually in the instance buffer for the Playwright test.
    const mesh = nodesRef.current;
    if (mesh) {
      const matrix = new THREE.Matrix4();
      const positions = new Set<string>();
      for (let i = 0; i < uniqueVertices.length; i++) {
        mesh.getMatrixAt(i, matrix);
        const [x, y, z] = matrix.elements.slice(12, 15);
        positions.add(`${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`);
      }
      onDiagnostics?.(uniqueVertices.length, positions.size);
    }
  }, [uniqueVertices, dummy, onDiagnostics]);

  useEffect(
    () => () => {
      nodeGeo.dispose();
      pulseGeo.dispose();
      icoGeo.dispose();
    },
    [nodeGeo, pulseGeo, icoGeo],
  );

  useEffect(
    () => () => {
      nodeMat.dispose();
      pulseMat.dispose();
    },
    [nodeMat, pulseMat],
  );

  useFrame((state) => {
    if (paused) return;
    const time = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.003;
      groupRef.current.rotation.x = Math.sin(time * 0.3) * 0.15;
    }
    if (pulsesRef.current) {
      for (let i = 0; i < uniqueVertices.length; i++) {
        const v = uniqueVertices[i];
        const p = pulseStates[i];
        const scale = 1 + Math.sin(time * p.speed + p.phase) * 0.5;
        dummy.position.copy(v);
        dummy.scale.setScalar(scale);
        dummy.updateMatrix();
        pulsesRef.current.setMatrixAt(i, dummy.matrix);
      }
      pulsesRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Wireframe shell */}
      <mesh geometry={icoGeo}>
        <meshBasicMaterial color={color} wireframe transparent opacity={0.15} />
      </mesh>

      {/* Synaptic connections */}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[linePositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={color} transparent opacity={0.6} />
      </lineSegments>

      {/* Neural nodes */}
      <instancedMesh ref={nodesRef} args={[nodeGeo, nodeMat, uniqueVertices.length]} />

      {/* Pulsing halos */}
      <instancedMesh ref={pulsesRef} args={[pulseGeo, pulseMat, uniqueVertices.length]} />
    </group>
  );
};

// --- Standard Planet Mesh ---
const PlanetMesh: React.FC<{ planet: PlanetModel; paused: boolean }> = ({ planet, paused }) => {
  const coreMeshRef = useRef<THREE.Mesh>(null);
  const ring1MeshRef = useRef<THREE.Mesh>(null);
  const ring2MeshRef = useRef<THREE.Mesh>(null);

  const isAIBelt = planet.shape === "belt";
  const isSolidHexagon = planet.shape === "hexagon";
  const isWireframeVariant = planet.variant === "wireframe";

  const baseRadius = 1.5;

  const scannerMaterial = useMemo(() => {
    const aiColor = readHslToken("--color-ai", 1, AI_COLOR_FALLBACK);
    return new THREE.MeshStandardMaterial({
      color: aiColor,
      emissive: aiColor,
      emissiveIntensity: 1.2,
      wireframe: true,
      metalness: 1,
      roughness: 0,
      side: THREE.DoubleSide,
    });
  }, []);

  useEffect(() => () => scannerMaterial.dispose(), [scannerMaterial]);

  useFrame((_state, delta) => {
    if (paused) return;
    if (coreMeshRef.current) {
      coreMeshRef.current.rotation.y += delta * 0.1;
    }
    if (!isAIBelt && planet.hasAI) {
      if (ring1MeshRef.current) ring1MeshRef.current.rotation.y -= delta * 0.5;
      if (ring2MeshRef.current) ring2MeshRef.current.rotation.y += delta * 0.5;
    }
  });

  const renderCoreGeometry = () => {
    if (isSolidHexagon) {
      return <cylinderGeometry args={[baseRadius, baseRadius, baseRadius, 6]} />;
    }
    return <sphereGeometry args={[baseRadius, 64, 64]} />;
  };

  return (
    <group>
      <mesh ref={coreMeshRef} rotation={isSolidHexagon ? [Math.PI / 2, 0, 0] : [0, 0, 0]}>
        {renderCoreGeometry()}
        <meshStandardMaterial
          color={planet.color}
          roughness={isWireframeVariant ? 0 : 0.2}
          metalness={isWireframeVariant ? 1 : 0.6}
          wireframe={isWireframeVariant}
          emissive={isWireframeVariant ? planet.color : undefined}
          emissiveIntensity={isWireframeVariant ? 0.5 : 0}
        />
      </mesh>

      {!isAIBelt && planet.hasAI && (
        <>
          <group rotation={[Math.PI / 2.8, Math.PI / 4, 0]}>
            <mesh ref={ring1MeshRef} material={scannerMaterial}>
              <torusGeometry args={[2.6, 0.015, 16, 100]} />
            </mesh>
          </group>
          <group rotation={[Math.PI / 2.8, -Math.PI / 4, 0]}>
            <mesh ref={ring2MeshRef} material={scannerMaterial}>
              <torusGeometry args={[2.4, 0.015, 16, 100]} />
            </mesh>
          </group>
        </>
      )}
    </group>
  );
};

export const Planet3D: React.FC<Planet3DProps> = ({ planet }) => {
  const isAIBelt = planet.shape === "belt";
  const prefersReducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);

  const handleBeltDiagnostics = useCallback((nodeCount: number, distinctPositions: number) => {
    const container = containerRef.current;
    if (!container) return;
    container.dataset.beltNodes = String(nodeCount);
    container.dataset.beltNodePositions = String(distinctPositions);
  }, []);

  return (
    <div className="planet-hud__planet-3d" ref={containerRef}>
      <Canvas
        camera={{ position: [0, 0, 7], fov: 45 }}
        gl={{ alpha: true }}
        frameloop={prefersReducedMotion ? "demand" : "always"}
      >
        <ambientLight intensity={0.5} />
        {!isAIBelt && (
          <directionalLight position={[5, 5, 5]} intensity={1.5} color={planet.color} />
        )}
        {!isAIBelt && <pointLight position={[-5, -5, -5]} intensity={0.5} color="white" />}

        {isAIBelt ? (
          <NeuralMesh
            color={planet.color}
            paused={prefersReducedMotion}
            onDiagnostics={handleBeltDiagnostics}
          />
        ) : (
          <PlanetMesh planet={planet} paused={prefersReducedMotion} />
        )}

        <OrbitControls
          enableZoom={false}
          autoRotate={!isAIBelt && !prefersReducedMotion}
          autoRotateSpeed={0.5}
        />
        <Environment resolution={64}>
          <Lightformer intensity={2} position={[0, 5, -5]} scale={[10, 5, 1]} />
          <Lightformer
            intensity={1}
            position={[-5, 0, 0]}
            rotation-y={Math.PI / 2}
            scale={[10, 5, 1]}
          />
          <Lightformer
            intensity={1}
            position={[5, 0, 0]}
            rotation-y={-Math.PI / 2}
            scale={[10, 5, 1]}
          />
        </Environment>
      </Canvas>
    </div>
  );
};
