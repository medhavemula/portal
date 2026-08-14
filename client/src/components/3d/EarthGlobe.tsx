import React, { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree, ThreeEvent } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { createAtmosphereMaterial } from './AtmosphereShader';
import { preloadEarthAssets, EarthTextureSet } from '../../utils/earthTextures';
import { latLongToVector3, computeFacingQuaternion } from '../../utils/geo';
import { FlagIcon } from '../navigation/Navbar';
import { Country, ArrivalStage, ViewMode } from '../../types';

interface EarthProps {
  countries: Country[];
  selectedCountry: Country | null;
  hoveredCountry: Country | null;
  onHoverCountry: (country: Country | null) => void;
  onSelectCountry: (country: Country) => void;
  arrivalStage: ArrivalStage;
  onStageChange: (stage: ArrivalStage) => void;
  viewMode: ViewMode;
}

/**
 * The single authoritative navigation target. Derived directly from
 * selectedCountry -- never stored separately -- so the Earth's rotation,
 * the visible marker, and the arrival environment can never disagree about
 * which country is actually being targeted.
 */
interface NavigationTarget {
  country: Country;
  latitude: number;
  longitude: number;
}

// Subtle Country Location Marker: small glowing point + faint ring, per spec.
const CountryPin: React.FC<{
  country: Country;
  isHovered: boolean;
  isSelected: boolean;
  dimmed: boolean;
  onHover: () => void;
  onUnhover: () => void;
  onSelect: () => void;
}> = ({ country, isHovered, isSelected, dimmed, onHover, onUnhover, onSelect }) => {
  const position = useMemo(
    () => latLongToVector3(country.latitude, country.longitude, 2.02),
    [country.latitude, country.longitude]
  );

  const color = isSelected ? '#38bdf8' : isHovered ? '#7dd3fc' : '#fb923c';

  return (
    <group position={position}>
      <mesh
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          onHover();
        }}
        onPointerOut={() => onUnhover()}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        {/* Small glowing point -- deliberately tiny, not a "huge circle" */}
        <sphereGeometry args={[0.016, 12, 12]} />
        <meshBasicMaterial color={color} transparent opacity={dimmed ? 0.35 : 1} />
      </mesh>

      {/* Very subtle ring */}
      <mesh>
        <ringGeometry args={[0.026, 0.034, 24]} />
        <meshBasicMaterial
          color={color}
          side={THREE.DoubleSide}
          transparent
          opacity={dimmed ? 0.12 : isSelected ? 0.55 : isHovered ? 0.4 : 0.22}
        />
      </mesh>

      {(isSelected || isHovered) && !dimmed && (
        <Html position={[0.13, 0.07, 0]} center className="pointer-events-none">
          <div className="glass-panel px-3 py-1.5 rounded-full border border-sky-400/60 flex items-center gap-2 shadow-2xl backdrop-blur-md animate-fade-in">
            <FlagIcon code={country.code} className="w-4 h-3" />
            <span className="text-[11px] font-display font-bold uppercase tracking-widest text-white whitespace-nowrap">
              {country.name}
            </span>
          </div>
        </Html>
      )}
    </group>
  );
};

const Starfield: React.FC = () => {
  const starsGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const count = 1400;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 100;
      positions[i + 1] = (Math.random() - 0.5) * 100;
      positions[i + 2] = (Math.random() - 0.5) * 100;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  return (
    <points geometry={starsGeometry}>
      <pointsMaterial size={0.11} color="#94a3b8" transparent opacity={0.65} />
    </points>
  );
};

const ORBIT_CAMERA_Z = 5.5;
const ARRIVAL_CAMERA_Z = 2.15;

const RealisticEarth: React.FC<EarthProps & { textures: EarthTextureSet }> = ({
  countries,
  selectedCountry,
  hoveredCountry,
  onHoverCountry,
  onSelectCountry,
  arrivalStage,
  onStageChange,
  viewMode,
  textures,
}) => {
  const earthRef = useRef<THREE.Mesh>(null!);
  const cloudsRef = useRef<THREE.Mesh>(null!);
  const atmosphereRef = useRef<THREE.Mesh>(null!);
  const groupRef = useRef<THREE.Group>(null!);
  const { camera, size } = useThree();
  const isMobile = size.width < 768;
  const globeScale = isMobile ? 0.73 : 1.0;

  const atmosphereMaterial = useMemo(() => createAtmosphereMaterial(), []);

  // The single authoritative navigation target -- everything downstream
  // (rotation, marker, arrival) reads from this and only this.
  const navigationTarget: NavigationTarget | null = useMemo(() => {
    if (!selectedCountry) return null;
    return {
      country: selectedCountry,
      latitude: selectedCountry.latitude,
      longitude: selectedCountry.longitude,
    };
  }, [selectedCountry]);

  const isNavigating = !!navigationTarget && (viewMode === 'ARRIVAL' || viewMode === 'COUNTRY' || viewMode === 'LANDMARK');

  // Auto-rotation in space when in neutral World mode, nothing selected.
  //
  // CRITICAL: this must rotate the same transform (groupRef) that the
  // country pointers live in and that the navigation quaternion slerp
  // targets -- never the earth mesh alone. Previously this rotated
  // `earthRef.current.rotation.y` directly, which silently desynced the
  // visible texture from the mathematically-correct pointer position: the
  // mesh kept spinning independently while the pins (children of groupRef)
  // stayed put, so the same country would end up in a different place
  // depending on how long the globe had been idly spinning first. Now the
  // whole group (mesh + clouds + pointers) rotates together as one rigid
  // body, so there is exactly one rotation state to ever reason about.
  useFrame((state, delta) => {
    if (viewMode === 'WORLD' && !selectedCountry && !hoveredCountry) {
      if (groupRef.current) groupRef.current.rotation.y += delta * 0.035;
      // Clouds keep a small extra LOCAL drift on top of the group's
      // rotation (they're a child of groupRef) purely for a subtle
      // atmospheric parallax look -- this never touches geography.
      if (cloudsRef.current) cloudsRef.current.rotation.y += delta * 0.01;
    }
  });

  // ROTATE -> CENTER -> ZOOM as one continuous, mathematically-correct journey.
  useEffect(() => {
    if (navigationTarget && (arrivalStage === 'APPROACH' || viewMode === 'ARRIVAL')) {
      const targetQuat = computeFacingQuaternion(navigationTarget.latitude, navigationTarget.longitude);
      const startQuat = groupRef.current.quaternion.clone();

      // Defensive reset: OrbitControls (only mounted while freely browsing
      // WORLD) keeps the camera looking at the origin from wherever the
      // user last dragged it, but never touches camera.quaternion once
      // unmounted. Our target math assumes the camera looks straight down
      // -Z (three.js's default orientation) -- so if the user had rotated
      // their view before selecting a country, the camera's leftover tilt
      // would make the "centered" target land off-screen-center in a way
      // that depends on prior interaction. Slerp it back to identity in
      // lockstep with the position reset below so it's always exact.
      const cameraStartQuat = camera.quaternion.clone();
      const cameraIdentity = new THREE.Quaternion();

      gsap.killTweensOf(camera.position);
      gsap.killTweensOf(groupRef.current.position);

      const proxy = { t: 0 };
      const camProxy = { t: 0 };
      const timeline = gsap.timeline();

      // Step 0: recenter Earth group + pull camera back to a standard orbital
      // distance and orientation FIRST. Critical for country-switching: if we
      // were deeply zoomed into a previous country, or the camera was left
      // tilted from free orbiting, this guarantees we always rotate from the
      // exact same comfortable, dead-on-axis orbital view every single time.
      timeline.to(groupRef.current.position, {
        x: 0,
        y: 0,
        z: 0,
        duration: 0.6,
        ease: 'power2.out',
      }, 0);

      timeline.to(camera.position, {
        x: 0,
        y: 0,
        z: ORBIT_CAMERA_Z,
        duration: 0.6,
        ease: 'power2.out',
      }, 0);

      timeline.to(camProxy, {
        t: 1,
        duration: 0.6,
        ease: 'power2.out',
        onUpdate: () => {
          camera.quaternion.slerpQuaternions(cameraStartQuat, cameraIdentity, camProxy.t);
        },
      }, 0);

      // Step 1: rotate (quaternion slerp -- geometrically exact, no gimbal issues)
      // until the target country is precisely centered / facing the camera.
      timeline.to(proxy, {
        t: 1,
        duration: 1.9,
        ease: 'power2.inOut',
        onUpdate: () => {
          groupRef.current.quaternion.slerpQuaternions(startQuat, targetQuat, proxy.t);
        },
      });

      // Step 2: immediately continue into the zoom -- no pause between
      // rotation finishing and zoom starting, appended directly after.
      // On completion we go straight to ARRIVED -- no separate fog/particle
      // "atmosphere" overlay stage and no artificial delay; the camera
      // movement itself is the entire transition.
      timeline.to(camera.position, {
        z: ARRIVAL_CAMERA_Z,
        duration: 1.8,
        ease: 'power3.in',
        onComplete: () => {
          onStageChange('ARRIVED');
        },
      });
    } else if (viewMode === 'WORLD' && !selectedCountry) {
      gsap.killTweensOf(camera.position);
      gsap.killTweensOf(groupRef.current.position);

      gsap.to(groupRef.current.position, {
        x: 0.75,
        y: 0,
        z: 0,
        duration: 1.2,
        ease: 'power2.out',
      });

      gsap.to(camera.position, {
        x: 0,
        y: 0,
        z: ORBIT_CAMERA_Z,
        duration: 1.2,
        ease: 'power2.out',
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigationTarget, arrivalStage, viewMode, camera, onStageChange]);

  return (
    <group ref={groupRef} scale={globeScale}>
      <ambientLight intensity={0.4} />
      <directionalLight position={[8, 4, 6]} intensity={2.4} color="#fffbeb" />
      <pointLight position={[-10, -5, -6]} intensity={0.2} color="#38bdf8" />

      <mesh ref={earthRef}>
        <sphereGeometry args={[2, 96, 96]} />
        <meshStandardMaterial
          map={textures.day}
          normalMap={textures.normal ?? undefined}
          normalScale={new THREE.Vector2(0.7, 0.7)}
          emissiveMap={textures.night ?? undefined}
          emissive={textures.night ? new THREE.Color('#ffdf91') : new THREE.Color('#000000')}
          emissiveIntensity={textures.night ? 1.15 : 0}
          roughness={0.75}
          metalness={0.05}
        />
      </mesh>

      {textures.clouds && (
        <mesh ref={cloudsRef} scale={1.012}>
          <sphereGeometry args={[2, 96, 96]} />
          <meshStandardMaterial
            map={textures.clouds}
            transparent
            opacity={0.55}
            depthWrite={false}
            roughness={1}
          />
        </mesh>
      )}

      <mesh ref={atmosphereRef} material={atmosphereMaterial}>
        <sphereGeometry args={[2.12, 64, 64]} />
      </mesh>

      {/* Markers: show the full picker set only while freely browsing WORLD
          with nothing selected. Once navigating to / arrived at a country,
          show ONLY that country's marker -- never unrelated ones. */}
      {countries.map((country) => {
        const isTarget = navigationTarget?.country.id === country.id;
        if (isNavigating && !isTarget) return null;

        return (
          <CountryPin
            key={country.id}
            country={country}
            isHovered={hoveredCountry?.id === country.id}
            isSelected={isTarget}
            dimmed={false}
            onHover={() => onHoverCountry(country)}
            onUnhover={() => onHoverCountry(null)}
            onSelect={() => onSelectCountry(country)}
          />
        );
      })}
    </group>
  );
};

const EarthScene: React.FC<EarthProps> = (props) => {
  const [textures, setTextures] = useState<EarthTextureSet | null>(null);

  useEffect(() => {
    let cancelled = false;
    preloadEarthAssets().then((tex) => {
      if (!cancelled) setTextures(tex);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <Starfield />
      {textures && <RealisticEarth {...props} textures={textures} />}
    </>
  );
};

export const EarthGlobe: React.FC<EarthProps> = (props) => {
  return (
    <div className="w-full h-full relative cursor-grab active:cursor-grabbing">
      <Canvas
        camera={{ position: [0, 0, ORBIT_CAMERA_Z], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <EarthScene {...props} />
        {props.viewMode === 'WORLD' && !props.selectedCountry && (
          <OrbitControls
            makeDefault
            enableZoom={true}
            minDistance={3.6}
            maxDistance={8}
            enablePan={false}
            rotateSpeed={0.5}
            zoomSpeed={0.6}
          />
        )}
      </Canvas>
    </div>
  );
};
