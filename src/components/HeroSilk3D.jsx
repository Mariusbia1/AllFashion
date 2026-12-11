import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uHover;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vElevation;

  // Bruit Simplex 2D fluide pour un drapé textile organique
  vec3 permute(vec3 x) {
    return mod(((x * 34.0) + 1.0) * x, 289.0);
  }

  float snoise(vec2 v) {
    const vec4 C = vec4(
      0.211324865405187,
      0.366025403784439,
      -0.577350269189626,
      0.024390243902439
    );
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod(i, 289.0);
    vec3 p = permute(
      permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0)
    );
    vec3 m = max(
      0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)),
      0.0
    );
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  float getClothElevation(vec2 pos, float t) {
    // Grands plis diagonaux haute couture
    float diagonal = pos.x * 0.55 + pos.y * 0.38;
    float fold1 = sin(diagonal * 1.65 - t * 0.65) * 0.48;
    float fold2 = sin((pos.x * 0.35 - pos.y * 0.62) * 1.85 + t * 0.48) * 0.34;

    // Ondulations organiques lentes de soie lourde
    float organic = snoise(vec2(pos.x * 0.24 - t * 0.14, pos.y * 0.26 + t * 0.11)) * 0.52;
    float detail = snoise(vec2(pos.x * 0.65 + t * 0.18, pos.y * 0.55 - t * 0.12)) * 0.16;

    // Interaction fluide au passage du curseur
    vec2 mouseWorld = uMouse * vec2(5.2, 3.2);
    float dist = length(pos - mouseWorld);
    float ripple = exp(-dist * dist * 0.22) * (0.48 + 0.12 * sin(dist * 3.5 - t * 2.8)) * uHover;

    return fold1 + fold2 + organic + detail + ripple;
  }

  void main() {
    vUv = uv;
    vec3 pos = position;

    float elevation = getClothElevation(pos.xy, uTime);
    pos.z += elevation;

    // Légère tension horizontale réaliste dans les plis
    pos.x += sin(pos.y * 0.7 + uTime * 0.4) * 0.06;

    vElevation = elevation;
    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPosition.xyz;

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uResolution;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying float vElevation;

  void main() {
    // Normale haute précision par dérivées écran (rendu satin ultra net)
    vec3 dx = dFdx(vWorldPos);
    vec3 dy = dFdy(vWorldPos);
    vec3 normal = normalize(cross(dx, dy));

    vec3 viewDir = normalize(cameraPosition - vWorldPos);

    // Trame microscopique de soie / satin sergé
    float weaveX = sin(vUv.x * 520.0 + vUv.y * 80.0) * 0.5 + 0.5;
    float weaveY = sin(vUv.y * 520.0 - vUv.x * 40.0) * 0.5 + 0.5;
    float silkWeave = (weaveX * 0.5 + weaveY * 0.5) * 0.035;

    // Lumière principale de studio (haut-gauche, réagit légèrement à la souris)
    vec3 keyLightPos = vec3(-4.5 + uMouse.x * 2.4, 4.2 + uMouse.y * 1.8, 5.5);
    vec3 keyLightDir = normalize(keyLightPos - vWorldPos);
    vec3 keyHalf = normalize(keyLightDir + viewDir);

    // Lumière de contour (bas-droite, effet atelier monochrome)
    vec3 rimLightPos = vec3(5.5 - uMouse.x * 1.5, -3.5, 4.0);
    vec3 rimLightDir = normalize(rimLightPos - vWorldPos);
    vec3 rimHalf = normalize(rimLightDir + viewDir);

    // Diffusion douce + brillance satinée anisotrope
    float diffKey = max(dot(normal, keyLightDir), 0.0);
    float diffRim = max(dot(normal, rimLightDir), 0.0);

    float specSharp = pow(max(dot(normal, keyHalf), 0.0), 42.0);
    float specBroad = pow(max(dot(normal, keyHalf), 0.0), 9.0);
    float specRim = pow(max(dot(normal, rimHalf), 0.0), 22.0);

    // Effet Fresnel (éclat argenté sur les crêtes des plis)
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.2);

    // Palette luxe noir profond / anthracite / reflets platine
    vec3 deepObsidian = vec3(0.025, 0.025, 0.028);
    vec3 charcoalSilk = vec3(0.11, 0.11, 0.12);
    vec3 silverSheen = vec3(0.76, 0.77, 0.80);
    vec3 warmStudio = vec3(0.92, 0.90, 0.87);

    // Occlusion douce dans les creux des plis
    float foldAO = smoothstep(-1.15, 0.85, vElevation);

    vec3 color = mix(deepObsidian, charcoalSilk, diffKey * 0.85 + foldAO * 0.25);
    color += charcoalSilk * diffRim * 0.45;
    color += silverSheen * specBroad * (0.28 + silkWeave * 2.0);
    color += warmStudio * specSharp * 0.46;
    color += silverSheen * specRim * 0.24;
    color += silverSheen * fresnel * 0.22;

    // Micro-texture textile subtile
    color += vec3(silkWeave * (0.4 + diffKey));

    // Vignette éditoriale douce pour garantir la lisibilité du titre blanc
    vec2 centeredUv = vUv - 0.5;
    float vignette = 1.0 - dot(centeredUv, centeredUv) * 1.15;
    color *= clamp(vignette, 0.38, 1.0);

    gl_FragColor = vec4(color, 1.0);
  }
`;

export default function HeroSilk3D() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance'
      });
    } catch {
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x060606, 1);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 5.2);

    const uniforms = {
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uHover: { value: 0 },
      uResolution: { value: new THREE.Vector2(width, height) }
    };

    const isMobile = window.innerWidth < 768;
    const geometry = new THREE.PlaneGeometry(
      14,
      9,
      isMobile ? 96 : 160,
      isMobile ? 64 : 110
    );

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      side: THREE.DoubleSide
    });

    const clothMesh = new THREE.Mesh(geometry, material);
    clothMesh.rotation.x = -0.14;
    clothMesh.rotation.z = -0.04;
    scene.add(clothMesh);

    const targetMouse = new THREE.Vector2(0, 0);
    let targetHover = 0;

    const handlePointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      targetMouse.set(
        Math.max(-1, Math.min(1, nx)),
        Math.max(-1, Math.min(1, ny))
      );
      targetHover = 1;
    };

    const handlePointerLeave = () => {
      targetHover = 0;
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      uniforms.uResolution.value.set(w, h);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let frameId;

    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      uniforms.uTime.value = elapsed * 0.42;
      uniforms.uMouse.value.lerp(targetMouse, 0.035);
      uniforms.uHover.value += (targetHover - uniforms.uHover.value) * 0.03;

      // Subtile parallaxe 3D de la caméra suivant le curseur
      camera.position.x += (uniforms.uMouse.value.x * 0.25 - camera.position.x) * 0.04;
      camera.position.y += (uniforms.uMouse.value.y * 0.16 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('resize', handleResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        backgroundColor: '#060606',
        zIndex: 1
      }}
    />
  );
}
