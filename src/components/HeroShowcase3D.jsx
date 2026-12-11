import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const DEFAULT_LOOKS = [
  {
    id: 'look-1',
    image: '/assets/img/creation-1.jpg',
    title: 'Costume Croisé 3 Pièces',
    tag: 'Sur-Mesure Cérémonie'
  },
  {
    id: 'look-2',
    image: '/images/look-imprime-2.jpg',
    title: 'Gilet Signature Créateur',
    tag: 'Édition Atelier'
  },
  {
    id: 'look-3',
    image: '/assets/img/creation-2.jpg',
    title: 'Robe Sculpturale Monochrome',
    tag: 'Haute Couture'
  },
  {
    id: 'look-4',
    image: '/images/look-argent-1.jpg',
    title: 'Silhouette Argentée',
    tag: 'Collection Privée'
  },
  {
    id: 'look-5',
    image: '/assets/img/creation-3.jpg',
    title: 'Veste Tailleur Structurée',
    tag: 'Tailoring Sur-Mesure'
  },
  {
    id: 'look-6',
    image: '/images/chemise-imprimee.jpg',
    title: 'Chemise Atelier Imprimée',
    tag: 'Prêt-à-Porter'
  }
];

export default function HeroShowcase3D({ items = [] }) {
  const stageRef = useRef(null);
  const rotationRef = useRef(0);
  const targetOffsetRef = useRef(0);
  const tiltRef = useRef({ x: 0, y: 0 });
  const targetTiltRef = useRef({ x: 0, y: 0 });
  const isPausedRef = useRef(false);

  const [renderAngle, setRenderAngle] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 900 : false
  );

  // Fusion sans doublons des visuels de l'atelier (max 6 pièces pour une géométrie 3D équilibrée)
  const looks = React.useMemo(() => {
    const merged = [];
    const seen = new Set();
    const pushLook = (item) => {
      const img = item?.image || (item?.images && item.images[0]);
      if (img && !seen.has(img) && merged.length < 6) {
        seen.add(img);
        merged.push({
          id: item.id || `hero-look-${merged.length}`,
          image: img,
          title: item.title || item.name || 'Création AllFashion',
          tag: item.badge || item.category || 'Sur-Mesure'
        });
      }
    };
    (items || []).forEach(pushLook);
    DEFAULT_LOOKS.forEach(pushLook);
    return merged;
  }, [items]);

  const count = looks.length;
  const stepAngle = 360 / count;

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 900);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Animation 3D très lente, fluide et continue
  useEffect(() => {
    let frameId;
    let lastTime = performance.now();

    const loop = (now) => {
      frameId = window.requestAnimationFrame(loop);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Rotation lente et posée (env. 55 secondes pour un tour complet)
      if (!isPausedRef.current) {
        rotationRef.current += dt * 6.5;
      }

      // Transition douce quand l'utilisateur clique sur suivant/précédent ou une carte
      if (Math.abs(targetOffsetRef.current) > 0.05) {
        const step = targetOffsetRef.current * Math.min(1, dt * 4.5);
        rotationRef.current += step;
        targetOffsetRef.current -= step;
      }

      // Inclinaison 3D soyeuse au curseur
      tiltRef.current.x += (targetTiltRef.current.x - tiltRef.current.x) * 0.06;
      tiltRef.current.y += (targetTiltRef.current.y - tiltRef.current.y) * 0.06;

      setRenderAngle(rotationRef.current);
      setTilt({ x: tiltRef.current.x, y: tiltRef.current.y });
    };

    frameId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const handlePointerMove = (e) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    targetTiltRef.current = {
      x: -ny * 5.5,
      y: nx * 8.5
    };
  };

  const handlePointerLeave = () => {
    isPausedRef.current = false;
    targetTiltRef.current = { x: 0, y: 0 };
  };

  // Déterminer l'index de la tenue actuellement au premier plan
  const normalizedAngle = ((renderAngle % 360) + 360) % 360;
  const activeIndex = Math.round(normalizedAngle / stepAngle) % count;

  const rotateByStep = (dir) => {
    targetOffsetRef.current += dir * stepAngle;
  };

  const focusCard = (idx) => {
    const desired = idx * stepAngle;
    let delta = desired - normalizedAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    targetOffsetRef.current += delta;
  };

  const radius = isMobile ? 210 : 300;
  const cardWidth = isMobile ? 190 : 250;
  const cardHeight = Math.round(cardWidth * (16 / 10)); // Proche du ratio 9:16 natif, aucune déformation grâce à object-fit: cover

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => {
        isPausedRef.current = true;
      }}
      onPointerLeave={handlePointerLeave}
      style={{
        position: 'relative',
        width: '100%',
        height: isMobile ? '430px' : '540px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        perspective: '1350px',
        userSelect: 'none'
      }}
    >
      {/* Scène 3D orbitale */}
      <div
        style={{
          position: 'relative',
          width: `${cardWidth}px`,
          height: `${cardHeight}px`,
          transformStyle: 'preserve-3d',
          transform: `rotateX(${tilt.x}deg) rotateY(${-renderAngle + tilt.y}deg)`,
          willChange: 'transform'
        }}
      >
        {looks.map((look, idx) => {
          const itemAngle = idx * stepAngle;
          // Angle relatif face à la caméra pour gérer la profondeur, l'opacité et le contraste
          const relRad = ((itemAngle - renderAngle) * Math.PI) / 180;
          const depth = Math.cos(relRad); // 1 = devant, -1 = derrière
          const opacity = Math.max(0.18, 0.35 + (depth + 1) * 0.325);
          const isFront = depth > 0.72;

          return (
            <div
              key={look.id}
              onClick={() => focusCard(idx)}
              style={{
                position: 'absolute',
                inset: 0,
                transform: `rotateY(${itemAngle}deg) translateZ(${radius}px)`,
                backfaceVisibility: 'hidden',
                cursor: 'pointer',
                opacity,
                transition: 'border-color 0.35s ease, box-shadow 0.35s ease',
                border: isFront
                  ? '1px solid rgba(212, 193, 156, 0.75)'
                  : '1px solid rgba(255, 255, 255, 0.14)',
                backgroundColor: '#0A0A0C',
                boxShadow: isFront
                  ? '0 28px 65px rgba(0, 0, 0, 0.78)'
                  : '0 14px 30px rgba(0, 0, 0, 0.45)',
                overflow: 'hidden'
              }}
            >
              {/* Image native HD avec object-fit: cover — ZÉRO déformation */}
              <img
                src={look.image}
                alt={look.title}
                draggable={false}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: 'center 18%',
                  display: 'block',
                  filter: isFront ? 'brightness(1)' : 'brightness(0.68)'
                }}
              />

              {/* Cartel discret en bas de la tenue au premier plan */}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  padding: '2.2rem 1rem 0.9rem',
                  background:
                    'linear-gradient(to top, rgba(5, 5, 7, 0.88) 0%, rgba(5, 5, 7, 0.4) 55%, rgba(5, 5, 7, 0) 100%)',
                  textAlign: 'left',
                  opacity: isFront ? 1 : 0,
                  transition: 'opacity 0.35s ease'
                }}
              >
                <span
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.6rem',
                    letterSpacing: '0.18em',
                    textTransform: 'uppercase',
                    color: '#D4C19C',
                    marginBottom: '0.2rem'
                  }}
                >
                  {look.tag}
                </span>
                <span
                  style={{
                    display: 'block',
                    fontFamily: 'var(--font-serif)',
                    fontSize: '0.98rem',
                    color: '#FFFFFF',
                    fontWeight: 400
                  }}
                >
                  {look.title}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Contrôles discrets et numéro de pièce */}
      <div
        style={{
          marginTop: isMobile ? '1.6rem' : '2.2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          zIndex: 5
        }}
      >
        <button
          type="button"
          aria-label="Création précédente"
          onClick={() => rotateByStep(-1)}
          style={{
            width: '34px',
            height: '34px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(255, 255, 255, 0.06)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: '#FFFFFF',
            cursor: 'pointer'
          }}
        >
          <ChevronLeft size={15} />
        </button>

        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.68rem',
            letterSpacing: '0.22em',
            color: '#D4C19C',
            minWidth: '58px',
            textAlign: 'center'
          }}
        >
          {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
        </span>

        <button
          type="button"
          aria-label="Création suivante"
          onClick={() => rotateByStep(1)}
          style={{
            width: '34px',
            height: '34px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(255, 255, 255, 0.06)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: '#FFFFFF',
            cursor: 'pointer'
          }}
        >
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}
