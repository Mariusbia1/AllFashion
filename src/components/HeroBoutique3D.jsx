import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

const DEFAULT_SHOWROOM_ITEMS = [
  { image: '/assets/img/creation-1.jpg', title: 'Costume Croisé' },
  { image: '/images/look-imprime-2.jpg', title: 'Gilet Signature' },
  { image: '/assets/img/creation-2.jpg', title: 'Robe Sculpturale' },
  { image: '/images/look-argent-1.jpg', title: 'Silhouette Argent' },
  { image: '/assets/img/creation-3.jpg', title: 'Veste Tailleur' },
  { image: '/images/chemise-imprimee.jpg', title: 'Chemise Atelier' },
  { image: '/assets/img/creation-4.jpg', title: 'Ensemble Street-Chic' },
  { image: '/images/look-argent-2.jpg', title: 'Coupe Éditoriale' },
  { image: '/assets/img/creation-5.jpg', title: 'Tunique Moderne' },
  { image: '/images/look-imprime-1.jpg', title: 'Pièce Signature' }
];

/**
 * Enseigne architecturale sobre "ALLFASHION" au fronton de la boutique
 */
function createSubtleSignTexture(maxAnisotropy) {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Fond noir mat très sobre
  ctx.fillStyle = '#070709';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Fine ligne dorée/champagne inférieure
  ctx.fillStyle = 'rgba(212, 193, 156, 0.45)';
  ctx.fillRect(140, canvas.height - 28, canvas.width - 280, 2);

  // Typographie Serif luxe discrètement rétro-éclairée
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(255, 245, 230, 0.35)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.font = '400 108px "Playfair Display", Georgia, serif';
  ctx.fillText('A L L F A S H I O N', canvas.width / 2, canvas.height * 0.44);

  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(212, 193, 156, 0.78)';
  ctx.font = '500 22px "Inter", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('M A I S O N   D E   C O U T U R E', canvas.width / 2, canvas.height * 0.74);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

/**
 * Texture subtile de marbre noir poli pour le sol de la boutique
 */
function createPolishedFloorTexture(maxAnisotropy) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#060608';
  ctx.fillRect(0, 0, 1024, 1024);

  for (let i = 0; i < 36; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = 100 + Math.random() * 240;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.018)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 1024);
  }

  // Fines veines très discrètes
  for (let v = 0; v < 16; v++) {
    ctx.beginPath();
    let x = Math.random() * 1024;
    let y = Math.random() * 1024;
    ctx.moveTo(x, y);
    for (let s = 0; s < 10; s++) {
      x += (Math.random() - 0.38) * 140;
      y += (Math.random() - 0.38) * 140;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = v % 4 === 0
      ? 'rgba(212, 193, 156, 0.045)'
      : 'rgba(255, 255, 255, 0.032)';
    ctx.lineWidth = 0.8 + Math.random() * 1.1;
    ctx.stroke();
  }

  // Jointures de dalles très fines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(0, 0, 512, 512);
  ctx.strokeRect(512, 0, 512, 512);
  ctx.strokeRect(0, 512, 512, 512);
  ctx.strokeRect(512, 512, 512, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 26);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy);
  return tex;
}

/**
 * Masque de fondu vertical pour le reflet réaliste des tenues sur le sol en marbre
 */
function createReflectionAlphaMap() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 0.24)');
  grad.addColorStop(0.45, 'rgba(255, 255, 255, 0.08)');
  grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 256);
  return new THREE.CanvasTexture(canvas);
}

export default function HeroBoutique3D({ items = [] }) {
  const containerRef = useRef(null);
  const itemsKey = (items || [])
    .map((it) => it?.image || (it?.images && it.images[0]) || '')
    .filter(Boolean)
    .join('|');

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
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050507);
    scene.fog = new THREE.FogExp2(0x050507, 0.036);

    const baseFov = isMobile ? 54 : 42;
    const camera = new THREE.PerspectiveCamera(baseFov, width / height, 0.1, 110);
    // Départ calme devant l'entrée de la boutique
    camera.position.set(0, 2.0, 14.5);

    // Éclairage de galerie doux et feutré
    const ambientLight = new THREE.AmbientLight(0xf3eee6, 0.6);
    scene.add(ambientLight);

    const softOverhead = new THREE.DirectionalLight(0xfff5e6, 0.95);
    softOverhead.position.set(0, 12, 8);
    scene.add(softOverhead);

    const sideWarmLeft = new THREE.PointLight(0xffe9cc, 18, 36, 1.6);
    sideWarmLeft.position.set(-7, 4.8, 0);
    scene.add(sideWarmLeft);

    const sideWarmRight = new THREE.PointLight(0xeeeae2, 18, 36, 1.6);
    sideWarmRight.position.set(7, 4.8, -10);
    scene.add(sideWarmRight);

    const disposables = [];
    const texturesToDispose = [];

    const floorTex = createPolishedFloorTexture(maxAniso);
    const reflectionAlpha = createReflectionAlphaMap();
    texturesToDispose.push(floorTex, reflectionAlpha);

    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.18,
      metalness: 0.5
    });
    const darkArchMat = new THREE.MeshStandardMaterial({
      color: 0x0b0b0e,
      roughness: 0.55,
      metalness: 0.25
    });
    const champagneMat = new THREE.MeshStandardMaterial({
      color: 0xcab68e,
      roughness: 0.3,
      metalness: 0.9
    });
    const softGlowMat = new THREE.MeshBasicMaterial({
      color: 0xfff1da,
      transparent: true,
      opacity: 0.48
    });
    const glassDoorMat = new THREE.MeshPhysicalMaterial({
      color: 0x101014,
      roughness: 0.1,
      metalness: 0.08,
      transmission: 0.5,
      transparent: true,
      opacity: 0.35
    });

    disposables.push(floorMat, darkArchMat, champagneMat, softGlowMat, glassDoorMat);

    // Sol en marbre noir poli + deux lignes fines champagne sur les bords de l'allée large
    const floorGeo = new THREE.PlaneGeometry(46, 180);
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(0, 0, -55);
    scene.add(floorMesh);

    const aisleLineGeo = new THREE.PlaneGeometry(0.022, 180);
    [-3.4, 3.4].forEach((xPos) => {
      const line = new THREE.Mesh(aisleLineGeo, champagneMat);
      line.rotation.x = -Math.PI / 2;
      line.position.set(xPos, 0.005, -55);
      scene.add(line);
    });
    disposables.push(floorGeo, aisleLineGeo);

    // =========================================================================
    // PORTIQUE D'ENTRÉE MONUMENTAL "ALLFASHION" (AU-DESSUS DU CHAMP DU TEXTE)
    // =========================================================================
    const entranceGroup = new THREE.Group();
    entranceGroup.position.set(0, 0, 6.2);

    const pillarGeo = new THREE.BoxGeometry(1.1, 7.2, 0.7);
    [-5.4, 5.4].forEach((x) => {
      const pillar = new THREE.Mesh(pillarGeo, darkArchMat);
      pillar.position.set(x, 3.6, 0);
      entranceGroup.add(pillar);

      const trimGeo = new THREE.BoxGeometry(0.032, 7.0, 0.72);
      const trim = new THREE.Mesh(trimGeo, champagneMat);
      trim.position.set(x > 0 ? x - 0.55 : x + 0.55, 3.5, 0);
      entranceGroup.add(trim);
      disposables.push(trimGeo);
    });

    const lintelGeo = new THREE.BoxGeometry(11.9, 1.55, 0.75);
    const lintel = new THREE.Mesh(lintelGeo, darkArchMat);
    lintel.position.set(0, 6.1, 0);
    entranceGroup.add(lintel);

    // Enseigne "ALLFASHION" positionnée haut sur le fronton (sans gêner le titre central)
    const signTex = createSubtleSignTexture(maxAniso);
    texturesToDispose.push(signTex);
    const signMat = new THREE.MeshBasicMaterial({ map: signTex });
    const signGeo = new THREE.PlaneGeometry(7.2, 1.35);
    const signMesh = new THREE.Mesh(signGeo, signMat);
    signMesh.position.set(0, 6.1, 0.39);
    entranceGroup.add(signMesh);

    // Deux grandes portes vitrées fumées très sobres qui glissent silencieusement
    const doorWidth = 4.82;
    const doorHeight = 5.3;
    const doorGeo = new THREE.BoxGeometry(doorWidth, doorHeight, 0.04);
    const doorTrimGeo = new THREE.BoxGeometry(0.04, doorHeight, 0.06);
    const handleGeo = new THREE.CylinderGeometry(0.018, 0.018, 1.5, 10);

    const createDoor = (side) => {
      const d = new THREE.Group();
      const glass = new THREE.Mesh(doorGeo, glassDoorMat);
      glass.position.set(0, doorHeight / 2, 0);
      d.add(glass);

      const edge = new THREE.Mesh(doorTrimGeo, champagneMat);
      edge.position.set(-side * (doorWidth / 2 - 0.02), doorHeight / 2, 0);
      d.add(edge);

      const handle = new THREE.Mesh(handleGeo, champagneMat);
      handle.position.set(-side * (doorWidth / 2 - 0.28), 1.85, 0.07);
      d.add(handle);

      d.position.set(side * (doorWidth / 2), 0, 0.06);
      return d;
    };

    const leftDoor = createDoor(-1);
    const rightDoor = createDoor(1);
    entranceGroup.add(leftDoor, rightDoor);
    scene.add(entranceGroup);

    disposables.push(pillarGeo, lintelGeo, signMat, signGeo, doorGeo, doorTrimGeo, handleGeo);

    // =========================================================================
    // VISUELS DES TENUES EXPOSÉES SUR LES CÔTÉS (ALLÉE CENTRALE DÉGAGÉE POUR LE TEXTE)
    // =========================================================================
    const showcaseImages = [];
    const seen = new Set();
    const pushImg = (src) => {
      if (src && typeof src === 'string' && !seen.has(src)) {
        seen.add(src);
        showcaseImages.push(src);
      }
    };
    DEFAULT_SHOWROOM_ITEMS.forEach((it) => pushImg(it.image));
    if (itemsKey) {
      itemsKey.split('|').forEach((src) => pushImg(src));
    }

    const textureLoader = new THREE.TextureLoader();
    const loadedTextures = showcaseImages.map((src) => {
      const tex = textureLoader.load(src);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, maxAniso);
      texturesToDispose.push(tex);
      return tex;
    });

    // Travées spacieuses en boucle lente et infinie
    const SEGMENT_SPACING = 9.2;
    const NUM_SEGMENTS = 8;
    const CORRIDOR_LENGTH = SEGMENT_SPACING * NUM_SEGMENTS;
    const GALLERY_START_Z = -3.0;

    const frameOuterGeo = new THREE.BoxGeometry(2.58, 3.44, 0.05);
    const frameRimGeo = new THREE.BoxGeometry(2.61, 3.47, 0.03);
    const artGeo = new THREE.PlaneGeometry(2.48, 3.34);
    const reflectGeo = new THREE.PlaneGeometry(2.48, 1.85);
    const archSideGeo = new THREE.BoxGeometry(0.12, 6.8, 0.16);
    const archTopGeo = new THREE.BoxGeometry(15.6, 0.12, 0.16);
    const ceilingGlowGeo = new THREE.BoxGeometry(5.2, 0.02, 0.04);
    const spotLineGeo = new THREE.BoxGeometry(2.2, 0.022, 0.03);

    disposables.push(
      frameOuterGeo,
      frameRimGeo,
      artGeo,
      reflectGeo,
      archSideGeo,
      archTopGeo,
      ceilingGlowGeo,
      spotLineGeo
    );

    const createBoutiqueMonolith = (side, tex) => {
      const group = new THREE.Group();

      // Fin liseré champagne + cadre noir minimaliste (style galerie Saint Laurent)
      const rim = new THREE.Mesh(frameRimGeo, champagneMat);
      rim.position.set(0, 2.02, -0.01);
      group.add(rim);

      const frame = new THREE.Mesh(frameOuterGeo, darkArchMat);
      frame.position.set(0, 2.02, 0);
      group.add(frame);

      // Photo de la création légèrement adoucie pour ne jamais éblouir le texte
      const artMat = new THREE.MeshStandardMaterial({
        map: tex,
        color: 0xe6e4e0,
        roughness: 0.48,
        metalness: 0.05
      });
      disposables.push(artMat);

      const art = new THREE.Mesh(artGeo, artMat);
      art.position.set(0, 2.02, 0.028);
      group.add(art);

      // Ligne lumineuse discrète au-dessus de la tenue
      const topLight = new THREE.Mesh(spotLineGeo, softGlowMat);
      topLight.position.set(0, 3.92, 0.08);
      group.add(topLight);

      // Reflet miroir fondu sur le sol en marbre noir (effet photoréaliste)
      const reflectMat = new THREE.MeshBasicMaterial({
        map: tex,
        alphaMap: reflectionAlpha,
        transparent: true,
        opacity: 0.34,
        depthWrite: false
      });
      disposables.push(reflectMat);

      const reflection = new THREE.Mesh(reflectGeo, reflectMat);
      reflection.scale.y = -1;
      reflection.position.set(0, 0.01, 0.94);
      reflection.rotation.x = -Math.PI / 2;
      group.add(reflection);

      // Placés généreusement sur les côtés gauche/droite pour préserver le texte au centre
      const xOffset = isMobile ? 3.9 : 5.45;
      group.position.set(side * xOffset, 0, 0);
      group.rotation.y = -side * 0.36;

      return group;
    };

    const segments = [];
    for (let i = 0; i < NUM_SEGMENTS; i++) {
      const seg = new THREE.Group();
      seg.position.z = GALLERY_START_Z - i * SEGMENT_SPACING;

      // Grand portique minimaliste très espacé
      const colL = new THREE.Mesh(archSideGeo, darkArchMat);
      colL.position.set(-7.8, 3.4, 0);
      const colR = new THREE.Mesh(archSideGeo, darkArchMat);
      colR.position.set(7.8, 3.4, 0);
      const beam = new THREE.Mesh(archTopGeo, darkArchMat);
      beam.position.set(0, 6.8, 0);
      const glow = new THREE.Mesh(ceilingGlowGeo, softGlowMat);
      glow.position.set(0, 6.72, 0);
      seg.add(colL, colR, beam, glow);

      // Deux tenues exposées en quinconce de chaque côté de la large allée
      const leftTex = loadedTextures[(i * 2) % loadedTextures.length];
      const rightTex = loadedTextures[(i * 2 + 1) % loadedTextures.length];

      const leftPiece = createBoutiqueMonolith(-1, leftTex);
      leftPiece.position.z = -1.2;
      seg.add(leftPiece);

      const rightPiece = createBoutiqueMonolith(1, rightTex);
      rightPiece.position.z = -5.8;
      seg.add(rightPiece);

      scene.add(seg);
      segments.push(seg);
    }

    // Très fines poussières lumineuses en suspension lente
    const particleCount = isMobile ? 35 : 70;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      // Éviter le centre exact pour garder le texte d'une pureté absolue
      const side = i % 2 === 0 ? -1 : 1;
      particlePositions[i * 3] = side * (2.2 + Math.random() * 6.5);
      particlePositions[i * 3 + 1] = Math.random() * 5.8 + 0.5;
      particlePositions[i * 3 + 2] = 10 - Math.random() * CORRIDOR_LENGTH;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xe6d6b8,
      size: 0.024,
      transparent: true,
      opacity: 0.26
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);
    disposables.push(particleGeo, particleMat);

    // Contrôle curseur doux et raffiné (regard subtil + légère accélération maîtrisée)
    const targetMouse = { x: 0, y: 0 };
    const currentMouse = { x: 0, y: 0 };
    let lastPointer = { x: null, y: null };
    let cursorBoost = 0;

    const handlePointerMove = (e) => {
      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      targetMouse.x = Math.max(-1, Math.min(1, nx));
      targetMouse.y = Math.max(-1, Math.min(1, ny));

      if (lastPointer.x !== null && lastPointer.y !== null) {
        const velocity = Math.hypot(e.clientX - lastPointer.x, e.clientY - lastPointer.y);
        // Accélération progressive, douce et plafonnée pour ne jamais étourdir
        cursorBoost = Math.min(2.4, cursorBoost + velocity * 0.018);
      }
      lastPointer.x = e.clientX;
      lastPointer.y = e.clientY;
    };

    const handlePointerLeave = () => {
      targetMouse.x = 0;
      targetMouse.y = 0;
      lastPointer.x = null;
      lastPointer.y = null;
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let frameId;
    let entranceProgress = 0;
    let currentSpeed = 0.62;

    const animate = () => {
      frameId = window.requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Interpolation très soyeuse du regard
      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.032;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.032;

      // Retour très doux à la vitesse lente de croisière
      cursorBoost *= Math.pow(0.22, delta);
      const baseSpeed = 0.62; // Marche lente, posée, maison de luxe
      const targetSpeed = baseSpeed + cursorBoost;
      currentSpeed += (targetSpeed - currentSpeed) * 0.04;

      // Phase 1 : Entrée lente et solennelle face à ALLFASHION + ouverture silencieuse des portes
      if (entranceProgress < 1) {
        const entranceStep = 0.095 + cursorBoost * 0.03;
        entranceProgress = Math.min(1, entranceProgress + delta * entranceStep);

        // Courbe très douce (ease-in-out)
        const eased = entranceProgress < 0.5
          ? 2 * entranceProgress * entranceProgress
          : 1 - Math.pow(-2 * entranceProgress + 2, 2) / 2;

        camera.position.z = 14.5 - eased * 9.5; // 14.5 -> 5.0

        const doorOpen = THREE.MathUtils.smoothstep(entranceProgress, 0.14, 0.78);
        leftDoor.position.x = -doorWidth / 2 - doorOpen * 3.6;
        rightDoor.position.x = doorWidth / 2 + doorOpen * 3.6;
      } else {
        // Une fois à l'intérieur, la façade s'efface doucement derrière nous
        if (entranceGroup.position.z < 20) {
          entranceGroup.position.z += currentSpeed * delta;
        }

        // Glissement lent et continu dans la galerie
        const moveZ = currentSpeed * delta;
        for (let i = 0; i < segments.length; i++) {
          const seg = segments[i];
          seg.position.z += moveZ;
          if (seg.position.z > 8.0) {
            seg.position.z -= CORRIDOR_LENGTH;
          }
        }

        floorTex.offset.y -= moveZ * 0.06;

        const posAttr = particleGeo.attributes.position;
        for (let i = 0; i < particleCount; i++) {
          let pz = posAttr.getZ(i) + moveZ * 0.6;
          if (pz > 10) pz -= CORRIDOR_LENGTH;
          posAttr.setZ(i, pz);
        }
        posAttr.needsUpdate = true;
      }

      // Balancement latéral imperceptible et très lent pour casser la rigidité sans gêner la lecture
      const gentleDriftX = Math.sin(elapsed * 0.22) * 0.45;
      const gentleBreathY = Math.sin(elapsed * 0.55) * 0.04;

      camera.position.x = gentleDriftX + currentMouse.x * 0.85;
      camera.position.y = 2.15 + gentleBreathY + currentMouse.y * 0.22;

      // Regard posé : admire d'abord l'enseigne en haut puis la profondeur calme de la galerie
      const lookY = entranceProgress < 0.55
        ? 3.15 - entranceProgress * 1.45 + currentMouse.y * 0.35
        : 2.35 + currentMouse.y * 0.35;

      camera.lookAt(
        gentleDriftX * 0.4 + currentMouse.x * 1.6,
        lookY,
        -24
      );

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('resize', handleResize);
      texturesToDispose.forEach((t) => t.dispose());
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [itemsKey]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        backgroundColor: '#050507',
        zIndex: 1
      }}
    />
  );
}
