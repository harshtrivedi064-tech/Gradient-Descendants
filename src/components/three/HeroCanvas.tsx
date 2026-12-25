"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

function createGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.25, "rgba(216,180,254,0.85)");
    grad.addColorStop(0.55, "rgba(56,189,248,0.3)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const CORE_VERTEX_SHADER = `
  uniform float uTime;
  uniform vec2 uMouse;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vNoise;

  void main() {
    vec3 pos = position;
    float wave1 = sin(pos.x * 2.4 + uTime * 1.4) * cos(pos.y * 2.4 + uTime * 1.1);
    float wave2 = sin(pos.z * 3.1 - uTime * 1.7) * 0.5;
    float mousePull = (pos.x * uMouse.x + pos.y * uMouse.y) * 0.08;
    float disp = (wave1 * 0.14 + wave2 * 0.09 + mousePull);
    vNoise = disp;
    pos += normal * disp;

    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPosition.xyz;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const CORE_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vNoise;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 2.3);
    float mixFactor = clamp(vNoise * 3.2 + 0.5 + sin(uTime * 0.6) * 0.15, 0.0, 1.0);

    vec3 baseCol = mix(uColorA, uColorB, mixFactor);
    vec3 finalCol = mix(baseCol, uColorC, fresnel);
    float alpha = 0.42 + fresnel * 0.55;
    gl_FragColor = vec4(finalCol * (1.0 + fresnel * 0.8), alpha);
  }
`;

export function HeroCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const isMobile = window.innerWidth < 768;
    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setSize(width, height);
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 2)
    );
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 9.5);

    // Lighting
    scene.add(new THREE.AmbientLight(0x7c3aed, 0.75));
    const purpleLight = new THREE.PointLight(0xa855f7, 60, 30);
    purpleLight.position.set(4.5, 3, 4);
    scene.add(purpleLight);

    const cyanLight = new THREE.PointLight(0x22d3ee, 55, 30);
    cyanLight.position.set(-4.5, -2.5, 4);
    scene.add(cyanLight);

    // ==================== 1. HOLOGRAPHIC SHADER CORE + GYROSCOPE ====================
    const coreGroup = new THREE.Group();

    const coreUniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uColorA: { value: new THREE.Color(0x4c1d95) },
      uColorB: { value: new THREE.Color(0x8b5cf6) },
      uColorC: { value: new THREE.Color(0x22d3ee) },
    };

    const coreGeo = new THREE.IcosahedronGeometry(1.38, isMobile ? 14 : 28);
    const coreMat = new THREE.ShaderMaterial({
      uniforms: coreUniforms,
      vertexShader: CORE_VERTEX_SHADER,
      fragmentShader: CORE_FRAGMENT_SHADER,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreGroup.add(coreMesh);

    // Outer geodesic wireframe cage
    const cageGeo = new THREE.IcosahedronGeometry(1.92, 1);
    const cageMat = new THREE.MeshBasicMaterial({
      color: 0xa78bfa,
      wireframe: true,
      transparent: true,
      opacity: 0.32,
    });
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    coreGroup.add(cageMesh);

    // Triple Gyroscopic Orbital Rings + Satellites
    const rings: Array<{ mesh: THREE.Mesh; speedX: number; speedY: number; speedZ: number }> = [];
    const ringConfigs = [
      { radius: 2.35, color: 0x38bdf8, tiltX: Math.PI / 2.8, tiltY: 0.25, speedX: 0.12, speedY: 0.35, speedZ: 0.2 },
      { radius: 2.75, color: 0xa855f7, tiltX: -Math.PI / 3.4, tiltY: -0.5, speedX: -0.18, speedY: 0.22, speedZ: -0.28 },
      { radius: 3.15, color: 0x6366f1, tiltX: Math.PI / 5, tiltY: 0.9, speedX: 0.15, speedY: -0.25, speedZ: 0.18 },
    ];

    const satGeo = new THREE.SphereGeometry(0.065, 16, 16);
    ringConfigs.forEach((cfg, idx) => {
      const rGeo = new THREE.TorusGeometry(cfg.radius, 0.016, 16, 140);
      const rMat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: 0.55,
      });
      const rMesh = new THREE.Mesh(rGeo, rMat);
      rMesh.rotation.set(cfg.tiltX, cfg.tiltY, 0);

      // Attach orbiting satellite node on ring
      const satMat = new THREE.MeshBasicMaterial({
        color: idx % 2 === 0 ? 0x22d3ee : 0xe879f9,
      });
      const sat = new THREE.Mesh(satGeo, satMat);
      sat.position.set(cfg.radius, 0, 0);
      rMesh.add(sat);

      coreGroup.add(rMesh);
      rings.push({ mesh: rMesh, speedX: cfg.speedX, speedY: cfg.speedY, speedZ: cfg.speedZ });
    });

    scene.add(coreGroup);

    // ==================== 2. NEURAL CONSTELLATION NODES + LINES ====================
    const nodeCount = isMobile ? 22 : 44;
    const nodePositions: THREE.Vector3[] = [];
    const nodeVelocities: THREE.Vector3[] = [];

    for (let i = 0; i < nodeCount; i++) {
      nodePositions.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 16,
          (Math.random() - 0.5) * 9,
          (Math.random() - 0.5) * 6 - 1.5
        )
      );
      nodeVelocities.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 0.008,
          (Math.random() - 0.5) * 0.008,
          (Math.random() - 0.5) * 0.004
        )
      );
    }

    const maxConnections = nodeCount * nodeCount;
    const linePositions = new Float32Array(maxConnections * 6);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(linePositions, 3)
    );
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x8b5cf6,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
    });
    const neuralLines = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(neuralLines);

    // ==================== 3. ANIMATED GRADIENT WAVE TERRAIN ====================
    const waveGeo = new THREE.PlaneGeometry(
      28,
      16,
      isMobile ? 28 : 56,
      isMobile ? 18 : 36
    );
    const waveMat = new THREE.MeshBasicMaterial({
      color: 0x6366f1,
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    });
    const waveMesh = new THREE.Mesh(waveGeo, waveMat);
    waveMesh.rotation.x = -Math.PI / 2.35;
    waveMesh.position.set(0, -3.25, -2.5);
    scene.add(waveMesh);

    const wavePositions = waveGeo.attributes.position as THREE.BufferAttribute;
    const initialZ = new Float32Array(wavePositions.count);
    for (let i = 0; i < wavePositions.count; i++) {
      initialZ[i] = wavePositions.getZ(i);
    }

    // ==================== 4. LUMINOUS PLASMA PARTICLE FIELD ====================
    const glowTex = createGlowTexture();
    const particleCount = isMobile ? 260 : 680;
    const pGeo = new THREE.BufferGeometry();
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const cPurple = new THREE.Color(0xc084fc);
    const cCyan = new THREE.Color(0x22d3ee);

    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 24;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 14 - 1.5;

      const mix = cPurple.clone().lerp(cCyan, Math.random());
      pColors[i * 3] = mix.r;
      pColors[i * 3 + 1] = mix.g;
      pColors[i * 3 + 2] = mix.b;
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(pColors, 3));

    const pMat = new THREE.PointsMaterial({
      size: 0.19,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // Mouse & Scroll state
    let targetMouseX = 0;
    let targetMouseY = 0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let scrollFactor = 0;

    const onMouseMove = (e: MouseEvent) => {
      targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
      targetMouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const onScroll = () => {
      scrollFactor = Math.min(1.5, window.scrollY / Math.max(window.innerHeight, 1));
    };

    const onResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const updateCoreResponsive = () => {
      if (window.innerWidth < 1024) {
        coreGroup.position.set(0, 1.45, -1.8);
        coreGroup.scale.setScalar(0.68);
      } else {
        coreGroup.position.set(2.85, 0.15, 0);
        coreGroup.scale.setScalar(1.02);
      }
    };

    updateCoreResponsive();
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("resize", updateCoreResponsive);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      const elapsed = clock.getElapsedTime();

      smoothMouseX += (targetMouseX - smoothMouseX) * 0.06;
      smoothMouseY += (targetMouseY - smoothMouseY) * 0.06;

      if (!reducedMotion) {
        coreUniforms.uTime.value = elapsed;
        coreUniforms.uMouse.value.set(smoothMouseX, smoothMouseY);

        coreMesh.rotation.y = elapsed * 0.22 + smoothMouseX * 0.35;
        coreMesh.rotation.x = elapsed * 0.14 + smoothMouseY * 0.25;
        cageMesh.rotation.y = -elapsed * 0.18 + smoothMouseX * 0.45;
        cageMesh.rotation.z = elapsed * 0.12;

        rings.forEach((r) => {
          r.mesh.rotation.z += r.speedZ * 0.012;
          r.mesh.rotation.y += r.speedY * 0.008;
        });

        const baseY = window.innerWidth < 1024 ? 1.45 : 0.15;
        coreGroup.position.y =
          baseY + Math.sin(elapsed * 1.3) * 0.16 - scrollFactor * 1.4;

        camera.position.x = smoothMouseX * 0.45;
        camera.position.y = 0.35 + smoothMouseY * 0.28 - scrollFactor * 0.8;
        camera.position.z = 9.5 - scrollFactor * 1.8;
        camera.lookAt(0, -scrollFactor * 0.5, 0);

        particles.rotation.y = elapsed * 0.025 + smoothMouseX * 0.08;
        particles.rotation.x = smoothMouseY * 0.05;

        // Update neural constellation
        let lineIdx = 0;
        for (let i = 0; i < nodeCount; i++) {
          const p = nodePositions[i];
          const v = nodeVelocities[i];
          p.add(v);
          if (p.x > 8 || p.x < -8) v.x *= -1;
          if (p.y > 4.5 || p.y < -4.5) v.y *= -1;
          if (p.z > 2 || p.z < -4.5) v.z *= -1;

          for (let j = i + 1; j < nodeCount; j++) {
            const p2 = nodePositions[j];
            const dist = p.distanceTo(p2);
            if (dist < 2.6) {
              linePositions[lineIdx++] = p.x;
              linePositions[lineIdx++] = p.y;
              linePositions[lineIdx++] = p.z;
              linePositions[lineIdx++] = p2.x;
              linePositions[lineIdx++] = p2.y;
              linePositions[lineIdx++] = p2.z;
            }
          }
        }
        lineGeo.setDrawRange(0, lineIdx / 3);
        lineGeo.attributes.position.needsUpdate = true;

        // Animate wave terrain
        for (let i = 0; i < wavePositions.count; i++) {
          const x = wavePositions.getX(i);
          const y = wavePositions.getY(i);
          const wave =
            Math.sin(x * 0.48 + elapsed * 1.4) * 0.45 +
            Math.cos(y * 0.65 + elapsed * 1.15) * 0.36;
          wavePositions.setZ(i, initialZ[i] + wave);
        }
        wavePositions.needsUpdate = true;

        purpleLight.position.x = Math.sin(elapsed * 0.7) * 4.5 + smoothMouseX * 2;
        cyanLight.position.y = Math.cos(elapsed * 0.6) * 3 + smoothMouseY * 2;
      }

      renderer?.render(scene, camera);
      if (!reducedMotion) {
        rafId = requestAnimationFrame(animate);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("resize", updateCoreResponsive);
      coreGeo.dispose();
      coreMat.dispose();
      cageGeo.dispose();
      cageMat.dispose();
      satGeo.dispose();
      rings.forEach((r) => {
        r.mesh.geometry.dispose();
        (r.mesh.material as THREE.Material).dispose();
      });
      lineGeo.dispose();
      lineMat.dispose();
      waveGeo.dispose();
      waveMat.dispose();
      pGeo.dispose();
      pMat.dispose();
      glowTex.dispose();
      renderer?.dispose();
      if (renderer?.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(139,92,246,0.35),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(59,130,246,0.28),transparent_55%)]"
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none"
    />
  );
}
