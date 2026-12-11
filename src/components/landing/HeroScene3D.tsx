import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface HeroScene3DProps {
  reducedMotion?: boolean;
}

function createEarthTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Deep ocean gradient
  const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bg.addColorStop(0, '#071a33');
  bg.addColorStop(0.5, '#030c1d');
  bg.addColorStop(1, '#06152c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle continental clusters (stylized orbital night-side view)
  const continents = [
    // Americas
    [220, 145, 72, 48], [265, 200, 42, 36], [305, 295, 48, 72],
    // Europe & Africa
    [515, 130, 58, 36], [535, 235, 62, 78], [575, 175, 38, 28],
    // Asia & Australia
    [655, 140, 125, 64], [745, 200, 68, 42], [805, 335, 52, 34],
    // Polar rims
    [480, 32, 320, 22], [500, 480, 340, 22]
  ];

  for (const [cx, cy, rx, ry] of continents) {
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(rx, ry));
    grad.addColorStop(0, 'rgba(34, 211, 238, 0.34)');
    grad.addColorStop(0.55, 'rgba(30, 64, 175, 0.42)');
    grad.addColorStop(1, 'rgba(4, 16, 36, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0.18, 0, Math.PI * 2);
    ctx.fill();

    // Fine coastal glow dots
    ctx.fillStyle = 'rgba(125, 211, 252, 0.45)';
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const px = cx + Math.cos(a) * rx * 0.65;
      const py = cy + Math.sin(a) * ry * 0.65;
      ctx.fillRect(px, py, 2, 2);
    }
  }

  // Faint orbital graticule lines
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
  ctx.lineWidth = 1;
  for (let y = 64; y < canvas.height; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
  for (let x = 0; x < canvas.width; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createSolarPanelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = '#0a224a';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 256; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 128);
    ctx.stroke();
  }
  for (let y = 0; y <= 128; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export const HeroScene3D: React.FC<HeroScene3DProps> = ({ reducedMotion = false }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x02040a, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
    camera.position.set(0, 0.6, 8.2);

    // Lighting
    const ambient = new THREE.AmbientLight(0x4f74b8, 1.35);
    scene.add(ambient);

    const sunLight = new THREE.DirectionalLight(0xe0f7ff, 2.8);
    sunLight.position.set(9, 4.5, 6);
    scene.add(sunLight);

    const rimLight = new THREE.PointLight(0x22d3ee, 4.5, 24);
    rimLight.position.set(-5, -2, 3);
    scene.add(rimLight);

    // Root parallax group
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // 1. Distant Starfield
    const starCount = 1350;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color('#e2e8f0'),
      new THREE.Color('#bae6fd'),
      new THREE.Color('#a5f3fc'),
      new THREE.Color('#c4b5fd')
    ];
    for (let i = 0; i < starCount; i++) {
      const r = 24 + Math.random() * 48;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPositions[i * 3 + 2] = r * Math.cos(phi) - 10;
      const c = palette[i % palette.length];
      starColors[i * 3] = c.r;
      starColors[i * 3 + 1] = c.g;
      starColors[i * 3 + 2] = c.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.11,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    });
    const stars = new THREE.Points(starGeo, starMat);
    rootGroup.add(stars);

    // 2. Earth Group (positioned slightly right & lower on desktop for balanced hero composition)
    const earthGroup = new THREE.Group();
    earthGroup.position.set(1.35, -0.35, -0.4);
    rootGroup.add(earthGroup);

    const earthTexture = createEarthTexture();
    const earthGeo = new THREE.SphereGeometry(2.05, 64, 64);
    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTexture,
      roughness: 0.68,
      metalness: 0.15,
      emissive: new THREE.Color('#07223f'),
      emissiveIntensity: 0.55
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthGroup.add(earthMesh);

    // Subtle holographic latitude/longitude wireframe overlay
    const gridGeo = new THREE.SphereGeometry(2.075, 28, 18);
    const gridMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.08
    });
    const gridMesh = new THREE.Mesh(gridGeo, gridMat);
    earthGroup.add(gridMesh);

    // Fresnel Atmospheric Rim Glow
    const atmosGeo = new THREE.SphereGeometry(2.26, 64, 64);
    const atmosMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
          gl_FragColor = vec4(0.16, 0.78, 0.98, 1.0) * intensity * 1.15;
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false
    });
    const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
    earthGroup.add(atmosMesh);

    // 3. Tilted Orbital Track & Satellite Rig
    const orbitTiltGroup = new THREE.Group();
    orbitTiltGroup.rotation.set(0.38, -0.25, -0.32);
    earthGroup.add(orbitTiltGroup);

    const orbitRadius = 3.05;
    const orbitGeo = new THREE.TorusGeometry(orbitRadius, 0.012, 12, 160);
    const orbitMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.42
    });
    const orbitRing = new THREE.Mesh(orbitGeo, orbitMat);
    orbitRing.rotation.x = Math.PI / 2;
    orbitTiltGroup.add(orbitRing);

    // Satellite Assembly
    const satelliteGroup = new THREE.Group();
    orbitTiltGroup.add(satelliteGroup);

    // Spacecraft Bus
    const busGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.26, 8);
    const busMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.78,
      roughness: 0.28,
      emissive: new THREE.Color('#3b2805'),
      emissiveIntensity: 0.3
    });
    const busMesh = new THREE.Mesh(busGeo, busMat);
    busMesh.rotation.z = Math.PI / 2;
    satelliteGroup.add(busMesh);

    // Avionics Core Collar
    const collarGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
    const collarMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.85,
      roughness: 0.2
    });
    const collarMesh = new THREE.Mesh(collarGeo, collarMat);
    satelliteGroup.add(collarMesh);

    // Solar Panel Wings
    const panelTex = createSolarPanelTexture();
    const panelGeo = new THREE.BoxGeometry(0.02, 0.24, 0.62);
    const panelMat = new THREE.MeshStandardMaterial({
      map: panelTex,
      metalness: 0.5,
      roughness: 0.3,
      emissive: new THREE.Color('#0c4a6e'),
      emissiveIntensity: 0.45
    });
    const leftWing = new THREE.Mesh(panelGeo, panelMat);
    leftWing.position.set(0, 0, 0.46);
    const rightWing = new THREE.Mesh(panelGeo, panelMat);
    rightWing.position.set(0, 0, -0.46);
    satelliteGroup.add(leftWing, rightWing);

    // Dish Antenna
    const dishGeo = new THREE.ConeGeometry(0.11, 0.08, 18, 1, true);
    const dishMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.65,
      roughness: 0.25,
      side: THREE.DoubleSide
    });
    const dishMesh = new THREE.Mesh(dishGeo, dishMat);
    dishMesh.position.set(0.17, 0.02, 0);
    dishMesh.rotation.z = -Math.PI / 2;
    satelliteGroup.add(dishMesh);

    // Telemetry Beacon
    const beaconGeo = new THREE.SphereGeometry(0.032, 12, 12);
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
    const beaconMesh = new THREE.Mesh(beaconGeo, beaconMat);
    beaconMesh.position.set(0, 0.15, 0);
    satelliteGroup.add(beaconMesh);

    // 4. Mission Aegis Protective Energy Shield around Satellite
    const shieldWireGeo = new THREE.IcosahedronGeometry(0.56, 1);
    const shieldWireMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      wireframe: true,
      transparent: true,
      opacity: 0.28
    });
    const shieldWire = new THREE.Mesh(shieldWireGeo, shieldWireMat);
    satelliteGroup.add(shieldWire);

    const shieldShellGeo = new THREE.SphereGeometry(0.54, 28, 28);
    const shieldShellMat = new THREE.MeshBasicMaterial({
      color: 0x6366f1,
      transparent: true,
      opacity: 0.09,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const shieldShell = new THREE.Mesh(shieldShellGeo, shieldShellMat);
    satelliteGroup.add(shieldShell);

    // 5. Animated Solar Radiation Particles Approaching Satellite
    const particleCount = 220;
    const particlePos = new Float32Array(particleCount * 3);
    const particleCol = new Float32Array(particleCount * 3);
    const particleSeeds = new Float32Array(particleCount);
    const amberColor = new THREE.Color('#fbbf24');
    const hotCyan = new THREE.Color('#38bdf8');
    const violetColor = new THREE.Color('#a78bfa');

    const resetParticle = (idx: number, spread = false) => {
      const originX = 6.5 + (spread ? Math.random() * 4.5 : Math.random() * 1.5);
      const originY = 2.6 + (Math.random() - 0.5) * 3.8;
      const originZ = 1.6 + (Math.random() - 0.5) * 3.4;
      particlePos[idx * 3] = originX;
      particlePos[idx * 3 + 1] = originY;
      particlePos[idx * 3 + 2] = originZ;
      particleSeeds[idx] = 0.024 + Math.random() * 0.032;

      const c = idx % 5 === 0 ? violetColor : idx % 3 === 0 ? hotCyan : amberColor;
      particleCol[idx * 3] = c.r;
      particleCol[idx * 3 + 1] = c.g;
      particleCol[idx * 3 + 2] = c.b;
    };

    for (let i = 0; i < particleCount; i++) {
      resetParticle(i, true);
      // Scatter initial progress along trajectory
      const step = Math.random() * 6.0;
      particlePos[i * 3] -= step * 0.85;
      particlePos[i * 3 + 1] -= step * 0.35;
    }

    const radGeo = new THREE.BufferGeometry();
    radGeo.setAttribute('position', new THREE.BufferAttribute(particlePos, 3));
    radGeo.setAttribute('color', new THREE.BufferAttribute(particleCol, 3));
    const radMat = new THREE.PointsMaterial({
      size: 0.065,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const radiationStream = new THREE.Points(radGeo, radMat);
    rootGroup.add(radiationStream);

    // Mouse Parallax State
    const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      // Center Earth better on smaller viewports
      earthGroup.position.x = w < 1024 ? 0.15 : 1.45;
      earthGroup.position.y = w < 1024 ? -0.55 : -0.25;
    };
    onResize();
    window.addEventListener('resize', onResize);

    // Animation Loop
    let rafId = 0;
    let orbitAngle = 0.72;
    const satWorldPos = new THREE.Vector3();
    const particleVec = new THREE.Vector3();

    const updateFrame = (animate: boolean) => {
      if (animate) {
        earthMesh.rotation.y += 0.0014;
        gridMesh.rotation.y += 0.0014;
        stars.rotation.y += 0.00018;
        orbitAngle += 0.0075;
        shieldWire.rotation.y += 0.012;
        shieldWire.rotation.x += 0.007;
      }

      // Position satellite along orbit
      satelliteGroup.position.set(
        Math.cos(orbitAngle) * orbitRadius,
        0,
        Math.sin(orbitAngle) * orbitRadius
      );
      satelliteGroup.rotation.y = -orbitAngle;

      // Pulse Aegis protective shield
      const pulse = 0.5 + 0.5 * Math.sin(orbitAngle * 4);
      shieldWireMat.opacity = 0.22 + pulse * 0.16;
      shieldShellMat.opacity = 0.06 + pulse * 0.07;

      // Move solar particles & deflect near Aegis shield
      if (animate) {
        satelliteGroup.getWorldPosition(satWorldPos);
        const posAttr = radGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < particleCount; i++) {
          const speed = particleSeeds[i];
          let x = posAttr.getX(i) - speed * 1.15;
          let y = posAttr.getY(i) - speed * 0.42;
          let z = posAttr.getZ(i) - speed * 0.22;

          particleVec.set(x, y, z);
          const distToSat = particleVec.distanceTo(satWorldPos);
          if (distToSat < 0.72) {
            // Deflect gently around the protective Aegis shield
            const pushDir = particleVec.sub(satWorldPos).normalize();
            x += pushDir.x * 0.09;
            y += pushDir.y * 0.09;
            z += pushDir.z * 0.09;
          }

          if (x < -6.5 || y < -4.2) {
            resetParticle(i, false);
            continue;
          }
          posAttr.setXYZ(i, x, y, z);
        }
        posAttr.needsUpdate = true;
      }

      // Smooth cursor parallax
      if (!reducedMotion) {
        pointer.smoothX += (pointer.x - pointer.smoothX) * 0.045;
        pointer.smoothY += (pointer.y - pointer.smoothY) * 0.045;
        rootGroup.rotation.y = pointer.smoothX * 0.08;
        rootGroup.rotation.x = -pointer.smoothY * 0.05;
      }

      renderer.render(scene, camera);

      if (animate) {
        rafId = window.requestAnimationFrame(() => updateFrame(true));
      }
    };

    updateFrame(!reducedMotion);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);

      earthTexture.dispose();
      panelTex.dispose();
      starGeo.dispose();
      starMat.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      gridGeo.dispose();
      gridMat.dispose();
      atmosGeo.dispose();
      atmosMat.dispose();
      orbitGeo.dispose();
      orbitMat.dispose();
      busGeo.dispose();
      busMat.dispose();
      collarGeo.dispose();
      collarMat.dispose();
      panelGeo.dispose();
      panelMat.dispose();
      dishGeo.dispose();
      dishMat.dispose();
      beaconGeo.dispose();
      beaconMat.dispose();
      shieldWireGeo.dispose();
      shieldWireMat.dispose();
      shieldShellGeo.dispose();
      shieldShellMat.dispose();
      radGeo.dispose();
      radMat.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  if (webglFailed) {
    return (
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_68%_45%,rgba(14,165,233,0.22),rgba(2,4,10,0.96)_60%)]" />
    );
  }

  return <div ref={mountRef} className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true" />;
};
