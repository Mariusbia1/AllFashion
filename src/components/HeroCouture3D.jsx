import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const DEFAULT_CREATIONS = [
  { image: '/assets/img/creation-1.jpg', title: 'Costume Croisé 3 Pièces', tag: 'Sur-Mesure Cérémonie' },
  { image: '/images/look-imprime-2.jpg', title: 'Gilet Signature Créateur', tag: 'Édition Atelier' },
  { image: '/assets/img/creation-2.jpg', title: 'Robe Sculpturale Monochrome', tag: 'Haute Couture' },
  { image: '/images/look-argent-1.jpg', title: 'Silhouette Argentée', tag: 'Collection Privée' },
  { image: '/assets/img/creation-3.jpg', title: 'Veste Tailleur Structurée', tag: 'Tailoring Sur-Mesure' },
  { image: '/images/chemise-imprimee.jpg', title: 'Chemise Atelier Imprimée', tag: 'Prêt-à-Porter' },
  { image: '/assets/img/creation-4.jpg', title: 'Ensemble Street-Chic', tag: 'Collection Urbaine' },
  { image: '/images/look-argent-2.jpg', title: 'Coupe Éditoriale', tag: 'Sur-Mesure' }
];

const CARD_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uVelocity;
  uniform float uFocus;
  uniform float uPhase;

  varying vec2 vUv;
  varying float vWave;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Légère courbure architecturale concave + souplesse de soie suspendue
    float curve = cos((uv.x - 0.5) * 3.14159) * 0.14;

    // Ondulation textile organique très lente (tissu vivant)
    float silkWave =
      sin(uv.y * 3.4 + uTime * 0.95 + uPhase) * 0.045 +
      cos(uv.x * 2.8 - uTime * 0.72 + uPhase) * 0.032;

    // Inertie fluide lors de la rotation ou du glisser-déposer
    float dragBend = sin(uv.y * 3.14159) * (uv.x - 0.5) * uVelocity * 0.55;

    pos.z += curve + silkWave * (1.15 - uFocus * 0.45) + dragBend;
    vWave = silkWave + dragBend * 0.5;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const CARD_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uTexture;
  uniform vec2 uPlaneSize;
  uniform vec2 uImageSize;
  uniform float uFocus;
  uniform float uOpacity;
  uniform vec2 uMouse;

  varying vec2 vUv;
  varying float vWave;

  // Véritable object-fit: cover GPU pour garantir ZÉRO déformation d'image
  vec2 getCoverUv(vec2 uv, vec2 planeSize, vec2 imageSize) {
    float planeAspect = planeSize.x / max(planeSize.y, 0.001);
    float imageAspect = imageSize.x / max(imageSize.y, 0.001);
    vec2 scale = vec2(1.0);

    if (imageAspect > planeAspect) {
      scale.x = planeAspect / imageAspect;
    } else {
      scale.y = imageAspect / planeAspect;
    }

    vec2 centered = (uv - 0.5) * scale + 0.5;
    // Légère priorité au haut du portrait pour ne jamais couper le visage/les épaules
    float topBias = (1.0 - scale.y) * 0.28;
    return vec2(centered.x, clamp(centered.y + topBias, 0.001, 0.999));
  }

  void main() {
    vec2 uv = getCoverUv(vUv, uPlaneSize, uImageSize);
    vec4 texColor = texture2D(uTexture, uv);

    // Transition innovante : noir & blanc argenté en arrière-plan -> couleur riche au premier plan
    float luma = dot(texColor.rgb, vec3(0.299, 0.587, 0.114));
    vec3 mono = vec3(luma * 0.92, luma * 0.91, luma * 0.94);
    vec3 color = mix(mono, texColor.rgb, smoothstep(0.18, 0.92, uFocus));

    // Légère atténuation des pièces en retrait pour la profondeur
    float brightness = mix(0.56, 1.04, uFocus);
    color *= brightness;

    // Éclat satiné subtil qui glisse sur le tissu selon le curseur et le pli
    vec2 lightCenter = vec2(0.5 + uMouse.x * 0.35, 0.58 + uMouse.y * 0.25);
    float specDist = distance(vUv, lightCenter);
    float sheen = exp(-specDist * specDist * 5.5) * (0.08 + max(vWave, 0.0) * 0.9) * uFocus;
    color += vec3(0.96, 0.92, 0.85) * sheen;

    // Fin cadre champagne/platine dessiné au pixel près
    float borderX = min(vUv.x, 1.0 - vUv.x);
    float borderY = min(vUv.y, 1.0 - vUv.y);
    float edgeDist = min(borderX * (uPlaneSize.x / uPlaneSize.y), borderY);
    float borderMask = 1.0 - smoothstep(0.004, 0.0085, edgeDist);
    vec3 borderColor = mix(vec3(0.25, 0.25, 0.28), vec3(0.83, 0.76, 0.61), uFocus);
    color = mix(color, borderColor, borderMask * 0.85);

    gl_FragColor = vec4(color, uOpacity);
  }
`;

export default function HeroCouture3D({ items = [], onActiveChange }) {
  const containerRef = useRef(null);
  const onActiveChangeRef = useRef(onActiveChange);
  onActiveChangeRef.current = onActiveChange;

  const [isDragging, setIsDragging] = useState(false);

  const creations = React.useMemo(() => {
    const merged = [];
    const seen = new Set();
    const pushItem = (it) => {
      const img = it?.image || (it?.images && it.images[0]);
      if (img && typeof img === 'string' && !seen.has(img) && merged.length < 8) {
        seen.add(img);
        merged.push({
          id: it.id || `creation-${merged.length}`,
          image: img,
          title: it.title || it.name || 'Création AllFashion',
          tag: it.badge || it.category || 'Sur-Mesure'
        });
      }
    };
    (items || []).forEach(pushItem);
    DEFAULT_CREATIONS.forEach(pushItem);
    return merged;
  }, [items]);

  const creationsKey = creations.map((c) => c.image).join('|');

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
    const isMobile = width < 768;
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x050507, 1);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050507);
    scene.fog = new THREE.FogExp2(0x050507, 0.055);

    const camera = new THREE.PerspectiveCamera(isMobile ? 50 : 38, width / height, 0.1, 80);
    camera.position.set(0, 0.35, isMobile ? 7.6 : 7.2);

    const disposables = [];
    const texturesToDispose = [];

    // Anneau sculptural très fin en laiton champagne sous la galerie (signature luxe)
    const stageGroup = new THREE.Group();
    stageGroup.position.set(0, isMobile ? 0.55 : 0.48, -2.6);
    scene.add(stageGroup);

    const ringRadius = isMobile ? 4.35 : 5.65;
    const haloGeo = new THREE.TorusGeometry(ringRadius, 0.014, 12, 128);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xd4c19c,
      transparent: true,
      opacity: 0.28
    });
    const lowerHalo = new THREE.Mesh(haloGeo, haloMat);
    lowerHalo.rotation.x = Math.PI / 2;
    lowerHalo.position.y = -2.15;
    stageGroup.add(lowerHalo);

    const upperHalo = new THREE.Mesh(haloGeo, haloMat);
    upperHalo.rotation.x = Math.PI / 2;
    upperHalo.position.y = 2.15;
    stageGroup.add(upperHalo);
    disposables.push(haloGeo, haloMat);

    // Dimensions des cartes adaptées au ratio portrait 9:16 (zéro déformation)
    const cardW = isMobile ? 1.95 : 2.28;
    const cardH = isMobile ? 3.25 : 3.72;
    const cardGeo = new THREE.PlaneGeometry(cardW, cardH, 28, 36);
    disposables.push(cardGeo);

    const textureLoader = new THREE.TextureLoader();
    const cards = [];
    const count = creations.length;

    creations.forEach((item, idx) => {
      const uniforms = {
        uTexture: { value: null },
        uPlaneSize: { value: new THREE.Vector2(cardW, cardH) },
        uImageSize: { value: new THREE.Vector2(1080, 1920) },
        uTime: { value: 0 },
        uVelocity: { value: 0 },
        uFocus: { value: idx === 0 ? 1 : 0 },
        uOpacity: { value: 1 },
        uPhase: { value: idx * 1.15 },
        uMouse: { value: new THREE.Vector2(0, 0) }
      };

      const tex = textureLoader.load(item.image, (loadedTex) => {
        if (loadedTex.image) {
          uniforms.uImageSize.value.set(
            loadedTex.image.naturalWidth || loadedTex.image.width || 1080,
            loadedTex.image.naturalHeight || loadedTex.image.height || 1920
          );
        }
      });
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, maxAniso);
      uniforms.uTexture.value = tex;
      texturesToDispose.push(tex);

      const mat = new THREE.ShaderMaterial({
        vertexShader: CARD_VERTEX_SHADER,
        fragmentShader: CARD_FRAGMENT_SHADER,
        uniforms,
        transparent: true,
        side: THREE.DoubleSide
      });
      disposables.push(mat);

      const mesh = new THREE.Mesh(cardGeo, mat);
      const baseAngle = (idx / count) * Math.PI * 2;
      mesh.userData = { index: idx, baseAngle };
      stageGroup.add(mesh);

      cards.push({ mesh, uniforms, baseAngle, index: idx });
    });

    // Particules fines champagne flottant très lentement
    const pCount = isMobile ? 40 : 85;
    const pPositions = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = ringRadius * (0.45 + Math.random() * 0.95);
      pPositions[i * 3] = Math.cos(a) * r;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 6.0;
      pPositions[i * 3 + 2] = Math.sin(a) * r;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xd4c19c,
      size: 0.028,
      transparent: true,
      opacity: 0.32
    });
    const dust = new THREE.Points(pGeo, pMat);
    stageGroup.add(dust);
    disposables.push(pGeo, pMat);

    // Interactions : glisser-déposer (drag), clic sur une pièce, et parallaxe douce du curseur
    let ringAngle = 0;
    let targetRingAngle = null;
    let angularVelocity = 0;
    let dragging = false;
    let pointerDownX = 0;
    let lastDragX = 0;
    let dragDistance = 0;

    const targetMouse = new THREE.Vector2(0, 0);
    const smoothMouse = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const onPointerDown = (e) => {
      dragging = true;
      setIsDragging(true);
      pointerDownX = e.clientX;
      lastDragX = e.clientX;
      dragDistance = 0;
      targetRingAngle = null;
    };

    const onPointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      targetMouse.set(
        Math.max(-1, Math.min(1, nx)),
        Math.max(-1, Math.min(1, ny))
      );

      if (dragging) {
        const dx = e.clientX - lastDragX;
        lastDragX = e.clientX;
        dragDistance += Math.abs(dx);
        angularVelocity += dx * 0.0022;
      }
    };

    const onPointerUp = (e) => {
      if (!dragging) return;
      dragging = false;
      setIsDragging(false);

      // Si c'est un clic net (et non un glissement), amener la tenue cliquée au premier plan
      if (dragDistance < 8) {
        const rect = container.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(cards.map((c) => c.mesh), false);
        if (hits.length > 0) {
          const hitIdx = hits[0].object.userData.index;
          const desired = -(hitIdx / count) * Math.PI * 2;
          // Chemin angulaire le plus court
          let diff = desired - ringAngle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          targetRingAngle = ringAngle + diff;
          angularVelocity = 0;
        }
      }
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    // Écouteurs de navigation externe (flèches / boutons éventuels via custom event)
    const onStepEvent = (ev) => {
      const dir = ev.detail || 1;
      const step = (Math.PI * 2) / count;
      const base = targetRingAngle !== null ? targetRingAngle : ringAngle;
      targetRingAngle = base - dir * step;
    };

    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', onResize);
    window.addEventListener('hero-couture-step', onStepEvent);

    const clock = new THREE.Clock();
    let frameId;
    let lastActiveIdx = -1;

    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      smoothMouse.lerp(targetMouse, 0.045);

      // Rotation très lente, majestueuse et organique
      if (targetRingAngle !== null) {
        const diff = targetRingAngle - ringAngle;
        const step = diff * Math.min(1, delta * 3.8);
        ringAngle += step;
        angularVelocity = step / Math.max(delta, 0.016);
        if (Math.abs(diff) < 0.002) {
          ringAngle = targetRingAngle;
          targetRingAngle = null;
          angularVelocity = 0;
        }
      } else {
        if (!dragging) {
          // Dérive lente de croisière (~48s le tour complet)
          ringAngle -= delta * 0.13;
        }
        ringAngle += angularVelocity;
        angularVelocity *= Math.pow(0.06, delta);
      }

      // Parallaxe 3D très douce de la caméra au curseur
      camera.position.x += (smoothMouse.x * 0.55 - camera.position.x) * 0.04;
      camera.position.y += (0.35 + smoothMouse.y * 0.25 - camera.position.y) * 0.04;
      camera.lookAt(0, isMobile ? 0.35 : 0.22, -2.6);

      // Mise à jour de chaque toile 3D sur l'arc panoramique
      let closestIdx = 0;
      let highestFocus = -1;

      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const angle = card.baseAngle + ringAngle;

        const x = Math.sin(angle) * ringRadius;
        const z = Math.cos(angle) * ringRadius;

        // cos(angle) = 1 quand la pièce est face à la caméra, -1 derrière
        const frontness = Math.cos(angle);
        const focus = THREE.MathUtils.clamp((frontness - 0.15) / 0.85, 0, 1);

        // Légère avancée et élévation douce pour la pièce vedette
        const floatY = Math.sin(elapsed * 0.85 + card.uniforms.uPhase.value) * 0.08;
        card.mesh.position.set(x, floatY + focus * 0.16, z + focus * 0.45);

        // Orientation naturelle tangente à l'arc (regard toujours vers le visiteur)
        card.mesh.rotation.y = angle * 0.82;

        // Mise à l'échelle subtile de la pièce au premier plan
        const s = 0.88 + focus * 0.17;
        card.mesh.scale.set(s, s, 1);

        // Opacité douce pour effacer discrètement l'arrière de l'anneau
        const opacity = THREE.MathUtils.clamp(0.16 + (frontness + 1) * 0.44, 0.14, 1.0);

        card.uniforms.uTime.value = elapsed;
        card.uniforms.uVelocity.value = THREE.MathUtils.clamp(angularVelocity * 8, -1.6, 1.6);
        card.uniforms.uFocus.value = focus;
        card.uniforms.uOpacity.value = opacity;
        card.uniforms.uMouse.value.copy(smoothMouse);

        if (frontness > highestFocus) {
          highestFocus = frontness;
          closestIdx = i;
        }
      }

      if (closestIdx !== lastActiveIdx) {
        lastActiveIdx = closestIdx;
        if (onActiveChangeRef.current) {
          onActiveChangeRef.current({
            index: closestIdx,
            total: count,
            item: creations[closestIdx]
          });
        }
      }

      dust.rotation.y = elapsed * 0.035;
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('hero-couture-step', onStepEvent);
      texturesToDispose.forEach((t) => t.dispose());
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [creationsKey]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        backgroundColor: '#050507',
        cursor: isDragging ? 'grabbing' : 'grab',
        touchAction: 'pan-y',
        zIndex: 1
      }}
    />
  );
}
