import React, { useEffect, useRef } from 'react';

/**
 * Hero éditorial luxe : grande photo plein écran avec léger relief 3D
 * et parallaxe soyeuse au curseur (sans aucune déformation d'image).
 */
export default function HeroParallax3D({ image = '/images/hero-tailor-tools.jpg', children }) {
  const sectionRef = useRef(null);
  const bgLayerRef = useRef(null);
  const glowLayerRef = useRef(null);
  const contentLayerRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let frameId;
    const startTime = performance.now();

    const handlePointerMove = (e) => {
      const rect = section.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      target.x = Math.max(-1, Math.min(1, nx));
      target.y = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = () => {
      target.x = 0;
      target.y = 0;
    };

    const animate = (now) => {
      frameId = window.requestAnimationFrame(animate);
      const elapsed = (now - startTime) / 1000;

      // Interpolation très lente et fluide
      current.x += (target.x - current.x) * 0.04;
      current.y += (target.y - current.y) * 0.04;

      // Respiration Ken Burns très lente sur la photo
      const breatheScale = 1.07 + Math.sin(elapsed * 0.25) * 0.012;

      if (bgLayerRef.current) {
        const moveX = -current.x * 16;
        const moveY = -current.y * 12;
        const rotY = current.x * 1.8;
        const rotX = -current.y * 1.4;
        bgLayerRef.current.style.transform = `perspective(1200px) translate3d(${moveX}px, ${moveY}px, 0) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${breatheScale})`;
      }

      if (glowLayerRef.current) {
        const gx = 50 + current.x * 18;
        const gy = 50 + current.y * 16;
        glowLayerRef.current.style.background = `radial-gradient(circle 520px at ${gx}% ${gy}%, rgba(255, 248, 236, 0.09) 0%, rgba(0, 0, 0, 0) 70%)`;
      }

      if (contentLayerRef.current) {
        // Micro-parallaxe inverse sur le texte pour créer le relief 3D subtil
        const textX = current.x * 7;
        const textY = current.y * 5;
        contentLayerRef.current.style.transform = `translate3d(${textX}px, ${textY}px, 0)`;
      }
    };

    section.addEventListener('pointermove', handlePointerMove, { passive: true });
    section.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    frameId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(frameId);
      section.removeEventListener('pointermove', handlePointerMove);
      section.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      style={{
        position: 'relative',
        minHeight: 'calc(100vh - 110px)',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        backgroundColor: '#0A0A0A',
        color: '#FFFFFF'
      }}
    >
      {/* Grande photo plein écran avec léger relief 3D & parallaxe (object-fit: cover — zéro déformation) */}
      <div
        ref={bgLayerRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-32px',
          willChange: 'transform',
          zIndex: 1
        }}
      >
        <img
          src={image}
          alt=""
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 45%',
            filter: 'brightness(0.72) contrast(1.04)',
            display: 'block'
          }}
        />
      </div>

      {/* Voile sombre éditorial pour un contraste impeccable du texte centré */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.36) 0%, rgba(0, 0, 0, 0.56) 100%)',
          pointerEvents: 'none',
          zIndex: 2
        }}
      />

      {/* Reflet de studio très doux suivant le curseur */}
      <div
        ref={glowLayerRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 3
        }}
      />

      {/* Contenu éditorial centré avec micro-relief 3D */}
      <div
        ref={contentLayerRef}
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          willChange: 'transform'
        }}
      >
        {children}
      </div>
    </section>
  );
}
