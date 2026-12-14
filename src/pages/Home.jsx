import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Scissors, Sparkles, ShieldCheck, Clock, Star, MessageCircle } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import HeroCouture3D from '../components/HeroCouture3D';
import { CATEGORIES, TESTIMONIALS, STYLIST_WHATSAPP_NUMBER } from '../data/products';
import { useStore } from '../context/StoreContext';

const REALISATIONS = [
  {
    id: 'real-1',
    title: 'Costume Croisé 3 Pièces',
    category: 'Sur-Mesure Cérémonie',
    image: '/assets/img/creation-1.jpg',
    desc: 'Coupe droite élégante, veste structurée et finitions soignées pour mariage.',
    badge: 'Cérémonie'
  },
  {
    id: 'real-2',
    title: 'Robe Sculpturale Monochrome',
    category: 'Haute Couture',
    image: '/assets/img/creation-2.jpg',
    desc: 'Jeu de contrastes noir et blanc fluide pour soirée de gala.',
    badge: 'Édition Privée'
  },
  {
    id: 'real-3',
    title: 'Gilet Artistique Imprimé',
    category: 'Signature Styliste',
    image: '/images/look-imprime-2.jpg',
    desc: 'La création signature portée par le styliste créateur AllFashion.',
    badge: 'Créateur'
  }
];

export default function Home() {
  const { products, categories, realisations } = useStore();
  // 4 catégories sur une ligne
  const mainCategories = (categories && categories.length > 1 ? categories.slice(1, 5) : CATEGORIES.slice(1, 5));
  const displayRealisations = realisations && realisations.length > 0 ? realisations : REALISATIONS;
  const [activeHeroPiece, setActiveHeroPiece] = useState({
    index: 0,
    total: 8,
    item: REALISATIONS[0]
  });

  const stepHeroGallery = (dir) => {
    window.dispatchEvent(new CustomEvent('hero-couture-step', { detail: dir }));
  };

  return (
    <div style={{ backgroundColor: '#FFFFFF', color: '#000000', overflowX: 'hidden' }}>

      {/* =========================================================================
          1. HERO 3D PLEIN ÉCRAN : GALERIE DE SOIE COURBE INTERACTIVE (WEBGL)
          ========================================================================= */}
      <section style={{
        position: 'relative',
        minHeight: 'calc(100vh - 110px)',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
        backgroundColor: '#050507',
        color: '#FFFFFF'
      }}>
        {/* SCÈNE 3D PLEIN ÉCRAN : TOILES DE SOIE COURBES, FOCUS COULEUR/N&B, ZÉRO DÉFORMATION */}
        <HeroCouture3D items={displayRealisations} onActiveChange={setActiveHeroPiece} />

        {/* DÉGRADÉ VELOURS EN HAUT ET EN BAS : GARDE LES CRÉATIONS 100% VISIBLES ET LE TEXTE 100% LISIBLE */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to bottom, rgba(5, 5, 7, 0.65) 0%, rgba(5, 5, 7, 0.04) 22%, rgba(5, 5, 7, 0.04) 56%, rgba(5, 5, 7, 0.78) 80%, rgba(5, 5, 7, 0.96) 100%)',
          pointerEvents: 'none',
          zIndex: 2
        }} />

        {/* BANDEAU HAUT DISCRET : SIGNATURE DE LA MAISON */}
        <div
          className="editorial-container"
          style={{
            position: 'relative',
            zIndex: 10,
            width: '100%',
            paddingTop: '1.6rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.8rem',
            pointerEvents: 'none'
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.68rem',
              letterSpacing: '0.28em',
              textTransform: 'uppercase',
              color: '#D4C19C',
              fontWeight: 600
            }}
          >
            ALLFASHION — MAISON DE COUTURE • COTONOU
          </span>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.64rem',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: 'rgba(255, 255, 255, 0.55)'
            }}
          >
            GLISSEZ OU CLIQUEZ UNE CRÉATION
          </span>
        </div>

        {/* BANDEAU ÉDITORIAL BAS : TITRE, BOUTONS & CARTEL DE LA TENUE VEDETTE EN DIRECT */}
        <div
          className="editorial-container"
          style={{
            position: 'relative',
            zIndex: 10,
            width: '100%',
            paddingBottom: 'clamp(2rem, 4vw, 3rem)',
            paddingTop: '2rem',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '2rem',
            pointerEvents: 'none'
          }}
        >
          {/* TITRE & APPELS À L'ACTION */}
          <div style={{ maxWidth: '640px', pointerEvents: 'auto' }}>
            <h1
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(2.1rem, 4.4vw, 3.9rem)',
                lineHeight: 1.06,
                fontWeight: 400,
                letterSpacing: '-0.02em',
                marginBottom: '0.85rem',
                color: '#FFFFFF'
              }}
            >
              Votre Style, Sur-Mesure.
            </h1>

            <p
              style={{
                fontSize: 'clamp(0.92rem, 1.3vw, 1.05rem)',
                color: '#D4D4D4',
                lineHeight: 1.55,
                marginBottom: '1.6rem',
                maxWidth: '500px'
              }}
            >
              Prêt-à-porter et confection sur-mesure à Cotonou. Le styliste se déplace chez vous ou à votre bureau pour vos mesures.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.9rem' }}>
              <Link
                to="/boutique"
                className="btn-stylist-inverse"
                style={{
                  padding: '0.92rem 2rem',
                  fontSize: '0.76rem',
                  backgroundColor: '#FFFFFF',
                  color: '#000000',
                  border: '1px solid #FFFFFF'
                }}
              >
                <span>VOIR LA BOUTIQUE</span>
                <ArrowRight size={15} />
              </Link>

              <Link
                to="/sur-mesure"
                className="btn-stylist-outline"
                style={{
                  padding: '0.92rem 2rem',
                  fontSize: '0.76rem',
                  color: '#FFFFFF',
                  borderColor: 'rgba(255, 255, 255, 0.65)',
                  backgroundColor: 'rgba(5, 5, 7, 0.45)',
                  backdropFilter: 'blur(6px)'
                }}
              >
                <span>PRENDRE RENDEZ-VOUS</span>
              </Link>
            </div>
          </div>

          {/* CARTEL DE LA CRÉATION ACTIVE + CONTRÔLES DE ROTATION */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1.4rem',
              padding: '0.95rem 1.25rem',
              backgroundColor: 'rgba(8, 8, 12, 0.62)',
              border: '1px solid rgba(212, 193, 156, 0.28)',
              backdropFilter: 'blur(10px)',
              pointerEvents: 'auto'
            }}
          >
            <div style={{ textAlign: 'left', minWidth: '175px' }}>
              <span
                style={{
                  display: 'block',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.62rem',
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: '#D4C19C',
                  marginBottom: '0.25rem'
                }}
              >
                {String(activeHeroPiece.index + 1).padStart(2, '0')} / {String(activeHeroPiece.total).padStart(2, '0')} — {activeHeroPiece.item?.tag || 'SUR-MESURE'}
              </span>
              <span
                style={{
                  display: 'block',
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.05rem',
                  color: '#FFFFFF',
                  fontWeight: 400
                }}
              >
                {activeHeroPiece.item?.title || 'Création AllFashion'}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '0.45rem' }}>
              <button
                type="button"
                aria-label="Création précédente"
                onClick={() => stepHeroGallery(-1)}
                style={{
                  width: '36px',
                  height: '36px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.22)',
                  color: '#FFFFFF',
                  cursor: 'pointer'
                }}
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                aria-label="Création suivante"
                onClick={() => stepHeroGallery(1)}
                style={{
                  width: '36px',
                  height: '36px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.22)',
                  color: '#FFFFFF',
                  cursor: 'pointer'
                }}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          2. SHOP BY CATEGORY : 4 GRANDES IMAGES SUR LA LIGNE AVEC ANIMATIONS DÉCALÉES
          ========================================================================= */}
      <section style={{ padding: 'clamp(3.5rem, 6vw, 5.5rem) 0', backgroundColor: '#FFFFFF', borderBottom: '1px solid #E5E5E5' }}>
        <div className="editorial-container">
          <div
            data-aos="fade-up"
            style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', marginBottom: '2.8rem' }}
          >
            <div>
              <span className="tracking-wide-caps" style={{ color: '#888888', display: 'block', marginBottom: '0.4rem' }}>
                COLLECTIONS
              </span>
              <h2 style={{ fontSize: 'clamp(2rem, 4vw, 2.6rem)', fontFamily: 'var(--font-serif)', color: '#000000' }}>
                Nos Catégories
              </h2>
            </div>

            <Link to="/boutique" className="link-editorial">
              <span>Voir tout</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="home-categories-grid">
            {mainCategories.map((cat, idx) => (
              <div
                key={cat.id}
                data-aos="fade-up"
                data-aos-delay={idx * 100}
              >
                <Link
                  to={`/boutique?category=${cat.id}`}
                  style={{
                    textDecoration: 'none',
                    color: '#000000',
                    display: 'flex',
                    flexDirection: 'column',
                    backgroundColor: '#FFFFFF',
                    border: 'none',
                    padding: 0
                  }}
                >
                  <div style={{ aspectRatio: '3/4', overflow: 'hidden', backgroundColor: '#F0F0F0', border: 'none' }}>
                    <img
                      src={cat.image}
                      alt={cat.name}
                      loading="lazy"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        filter: 'none',
                        opacity: 1,
                        transition: 'transform 0.45s ease'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                      onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    />
                  </div>
                  <div style={{ paddingTop: '0.75rem' }}>
                    <span style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: 'clamp(1rem, 3.5vw, 1.3rem)',
                      fontWeight: 600,
                      display: 'block',
                      lineHeight: 1.2
                    }}>
                      {cat.name}
                    </span>
                    <span style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.72rem',
                      color: '#888888',
                      display: 'block',
                      marginTop: '0.25rem'
                    }}>
                      {cat.count} pièces
                    </span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          3. NOUVELLES ARRIVÉES : 3 GRANDES PIÈCES ANIMÉES AU SCROLL
          ========================================================================= */}
      <section style={{ padding: 'clamp(3.5rem, 6vw, 6rem) 0', backgroundColor: '#FFFFFF', borderBottom: '1px solid #E5E5E5' }}>
        <div className="editorial-container">
          <div
            data-aos="fade-up"
            style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', marginBottom: '3rem' }}
          >
            <div>
              <span className="tracking-wide-caps" style={{ color: '#888888', display: 'block', marginBottom: '0.4rem' }}>
                NOUVEAUTÉS
              </span>
              <h2 style={{ fontSize: 'clamp(2.2rem, 4.5vw, 2.8rem)', fontFamily: 'var(--font-serif)' }}>
                Nouvelles Arrivées
              </h2>
            </div>
            <Link to="/boutique" className="link-editorial">
              <span>Voir tout</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="home-products-grid-3">
            {(products && products.length > 0 ? products.slice(0, 3) : []).map((product, idx) => (
              <div
                key={product.id}
                data-aos="fade-up"
                data-aos-delay={idx * 120}
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          4. LE CRÉATEUR & LE SUR-MESURE (SECTION NOIRE ARCHITECTURALE & IMPRESSIONNANTE)
          ========================================================================= */}
      <section className="home-creator-section">
        <div className="editorial-container">
          <div data-aos="fade-up" className="home-creator-grid">
            
            {/* Colonne Gauche : Portrait Majestueux du Styliste */}
            <div className="home-creator-photo-box" data-aos="fade-right">
              <span className="home-creator-badge-top">
                LE STYLISTE ALLFASHION
              </span>
              <img
                src="/images/look-imprime-2.jpg"
                alt="Le Styliste Créateur AllFashion"
                loading="lazy"
              />
              <div className="home-creator-badge-bottom">
                <span>DIRECTION ARTISTIQUE • COTONOU</span>
              </div>
            </div>

            {/* Colonne Droite : Présentation Charismatique & Prise de RDV */}
            <div data-aos="fade-left">
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem', padding: '0.35rem 0.8rem', border: '1px solid #333333', backgroundColor: 'rgba(255,255,255,0.05)', marginBottom: '1.2rem' }}>
                <Scissors size={14} color="#FFFFFF" />
                <span style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.7rem',
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: '#CCCCCC',
                  fontWeight: 600
                }}>
                  LE CRÉATEUR & LE SUR-MESURE
                </span>
              </div>

              <h2 style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(2.1rem, 4vw, 3.4rem)',
                lineHeight: 1.08,
                marginBottom: '1.2rem',
                color: '#FFFFFF'
              }}>
                L’Élégance du Vêtement,<br />
                Façonné Pour Vous.
              </h2>

              <p style={{
                fontFamily: 'var(--font-serif)',
                fontStyle: 'italic',
                fontSize: 'clamp(1.1rem, 1.8vw, 1.35rem)',
                color: '#E0E0E0',
                lineHeight: 1.5,
                marginBottom: '1.4rem'
              }}>
                « Un bon vêtement ne se contente pas d’habiller : il révèle votre personnalité et vous donne de l’assurance. »
              </p>

              <p style={{
                color: '#AAAAAA',
                fontSize: '0.95rem',
                lineHeight: 1.65,
                marginBottom: '2rem',
                maxWidth: '540px'
              }}>
                Pour vos mariages, réceptions ou votre quotidien, le styliste se déplace directement chez vous ou à votre bureau à Cotonou avec sa sélection de tissus. Vos mesures sont prises avec soin pour créer une tenue sur-mesure unique.
              </p>

              {/* 3 Piliers de Prestige */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                gap: '1rem',
                paddingBottom: '2rem',
                marginBottom: '2rem',
                borderBottom: '1px solid #222222'
              }}>
                <div>
                  <span style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: '1.1rem', fontWeight: 700, color: '#FFFFFF' }}>100%</span>
                  <span style={{ fontSize: '0.78rem', color: '#888888', marginTop: '0.2rem', display: 'block' }}>Sur-Mesure Précis</span>
                </div>
                <div>
                  <span style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: '1.1rem', fontWeight: 700, color: '#FFFFFF' }}>Domicile</span>
                  <span style={{ fontSize: '0.78rem', color: '#888888', marginTop: '0.2rem', display: 'block' }}>Déplacement Chez Vous</span>
                </div>
                <div>
                  <span style={{ display: 'block', fontFamily: 'var(--font-mono)', fontSize: '1.1rem', fontWeight: 700, color: '#FFFFFF' }}>Direct</span>
                  <span style={{ fontSize: '0.78rem', color: '#888888', marginTop: '0.2rem', display: 'block' }}>Échange WhatsApp</span>
                </div>
              </div>

              {/* Actions Directes */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                <Link
                  to="/sur-mesure"
                  className="btn-stylist-inverse"
                  style={{ padding: '0.95rem 2rem', fontSize: '0.78rem' }}
                >
                  <span>PRENDRE RENDEZ-VOUS AVEC LE STYLISTE</span>
                  <ArrowRight size={14} />
                </Link>

                <a
                  href={`https://wa.me/${STYLIST_WHATSAPP_NUMBER}?text=${encodeURIComponent("Bonjour AllFashion, je souhaite prendre rendez-vous avec le styliste pour une confection sur-mesure.")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-stylist-outline"
                  style={{ padding: '0.95rem 1.6rem', fontSize: '0.78rem', color: '#FFFFFF', borderColor: '#FFFFFF' }}
                >
                  <MessageCircle size={15} />
                  <span>DISCUTER SUR WHATSAPP</span>
                </a>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          5. NOS RÉALISATIONS (REMPLACE LA DOUBLE SECTION DE PRODUITS)
          ========================================================================= */}
      <section style={{ padding: 'clamp(3.5rem, 6vw, 6rem) 0', backgroundColor: '#FFFFFF', borderBottom: '1px solid #E5E5E5' }}>
        <div className="editorial-container">
          <div
            data-aos="fade-up"
            style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1rem', marginBottom: '3rem' }}
          >
            <div>
              <span className="tracking-wide-caps" style={{ color: '#888888', display: 'block', marginBottom: '0.4rem' }}>
                PORTFOLIO & ATELIER
              </span>
              <h2 style={{ fontSize: 'clamp(2.2rem, 4.5vw, 2.8rem)', fontFamily: 'var(--font-serif)' }}>
                Nos Réalisations
              </h2>
              <p style={{ color: '#666666', fontSize: '0.95rem', marginTop: '0.4rem', maxWidth: '560px' }}>
                Découvrez nos créations sur-mesure et nos pièces signatures confectionnées avec soin dans notre atelier.
              </p>
            </div>
            <Link to="/lookbook" className="link-editorial">
              <span>Voir toute la galerie</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="home-realisations-grid">
            {displayRealisations.map((item, idx) => (
              <div
                key={item.id}
                data-aos="fade-up"
                data-aos-delay={idx * 80}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  backgroundColor: '#FFFFFF'
                }}
              >
                <div style={{
                  position: 'relative',
                  aspectRatio: '3/4',
                  overflow: 'hidden',
                  backgroundColor: '#F5F5F5',
                  marginBottom: '0.85rem'
                }}>
                  <span style={{
                    position: 'absolute',
                    top: '0.8rem',
                    left: '0.8rem',
                    backgroundColor: '#000000',
                    color: '#FFFFFF',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.62rem',
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    padding: '0.3rem 0.6rem',
                    zIndex: 2
                  }}>
                    {item.badge}
                  </span>

                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: item.id === 'real-3' ? 'center 35%' : 'center center',
                      transition: 'transform 0.45s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                  />
                </div>

                <div>
                  <span style={{
                    display: 'block',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.68rem',
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    color: '#888888',
                    marginBottom: '0.2rem'
                  }}>
                    {item.category}
                  </span>
                  <h3 style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.25rem',
                    fontWeight: 600,
                    lineHeight: 1.25,
                    marginBottom: '0.35rem',
                    color: '#000000'
                  }}>
                    {item.title}
                  </h3>
                  <p style={{
                    fontSize: '0.82rem',
                    color: '#666666',
                    lineHeight: 1.45,
                    marginBottom: '0.6rem'
                  }}>
                    {item.desc}
                  </p>
                  <a
                    href={`https://wa.me/${STYLIST_WHATSAPP_NUMBER}?text=${encodeURIComponent(`Bonjour AllFashion, je suis intéressé(e) par votre réalisation : "${item.title}". Pouvez-vous me donner plus de détails pour une confection ?`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-editorial"
                    style={{ fontSize: '0.72rem' }}
                  >
                    <span>Commander ce modèle</span>
                    <ArrowRight size={12} />
                  </a>
                </div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: '3.5rem', textAlign: 'center' }}>
            <Link to="/lookbook" className="btn-stylist-dark" style={{ padding: '1rem 2.4rem' }}>
              <span>EXPLORER LA GALERIE COMPLÈTE</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================================
          6. VALEURS & ENGAGEMENTS DE L'ATELIER (4 Colonnes animées avec AOS)
          ========================================================================= */}
      <section style={{ padding: 'clamp(3rem, 5vw, 4.5rem) 0', backgroundColor: '#FFFFFF', borderBottom: '1px solid #E5E5E5' }}>
        <div className="editorial-container">
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '2.5rem',
            textAlign: 'center'
          }}>
            <div data-aos="fade-up" data-aos-delay="50">
              <Scissors size={24} style={{ margin: '0 auto 0.8rem', display: 'block' }} />
              <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', marginBottom: '0.3rem' }}>Sur-Mesure</h4>
              <p style={{ fontSize: '0.82rem', color: '#666666', lineHeight: 1.5 }}>
                Des vêtements adaptés exactement à votre taille et à vos envies.
              </p>
            </div>

            <div data-aos="fade-up" data-aos-delay="150">
              <Clock size={24} style={{ margin: '0 auto 0.8rem', display: 'block' }} />
              <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', marginBottom: '0.3rem' }}>Déplacement Chez Vous</h4>
              <p style={{ fontSize: '0.82rem', color: '#666666', lineHeight: 1.5 }}>
                Le styliste vient chez vous ou au bureau à Cotonou pour vos mesures.
              </p>
            </div>

            <div data-aos="fade-up" data-aos-delay="250">
              <Sparkles size={24} style={{ margin: '0 auto 0.8rem', display: 'block' }} />
              <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', marginBottom: '0.3rem' }}>Personnalisation & Flocage</h4>
              <p style={{ fontSize: '0.82rem', color: '#666666', lineHeight: 1.5 }}>
                Ajoutez votre nom et numéro sur vos vêtements avec le style d’écriture de votre choix.
              </p>
            </div>

            <div data-aos="fade-up" data-aos-delay="350">
              <ShieldCheck size={24} style={{ margin: '0 auto 0.8rem', display: 'block' }} />
              <h4 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', marginBottom: '0.3rem' }}>Contact Direct WhatsApp</h4>
              <p style={{ fontSize: '0.82rem', color: '#666666', lineHeight: 1.5 }}>
                Échangez directement avec le styliste pour toutes vos questions et commandes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          8. TÉMOIGNAGES CLIENTS
          ========================================================================= */}
      <section style={{ padding: 'clamp(3rem, 6vw, 5rem) 0', backgroundColor: '#FFFFFF', borderBottom: '1px solid #E5E5E5' }}>
        <div className="editorial-container" style={{ maxWidth: '850px', textAlign: 'center' }}>
          <span
            data-aos="fade-down"
            className="tracking-wide-caps"
            style={{ color: '#888888', display: 'block', marginBottom: '0.5rem' }}
          >
            EXPÉRIENCE CLIENT
          </span>

          <h2
            data-aos="fade-up"
            style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2rem, 4vw, 2.6rem)', marginBottom: '2rem' }}
          >
            Ce que disent nos clients
          </h2>

          <div
            data-aos="zoom-in"
            style={{ padding: 'clamp(1.5rem, 3vw, 2.5rem)', border: '1px solid #000000', backgroundColor: '#FFFFFF' }}
          >
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.3rem', marginBottom: '1.2rem' }}>
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={15} fill="#000000" color="#000000" />
              ))}
            </div>

            <p style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(1.2rem, 2.2vw, 1.55rem)',
              lineHeight: 1.45,
              fontStyle: 'italic',
              marginBottom: '1.8rem',
              color: '#000000'
            }}>
              "{TESTIMONIALS[0].quote}"
            </p>

            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', display: 'block' }}>
              {TESTIMONIALS[0].author}
            </span>
            <span style={{ fontSize: '0.72rem', color: '#666666', fontFamily: 'var(--font-mono)' }}>
              {TESTIMONIALS[0].role} • Client Vérifié
            </span>
          </div>
        </div>
      </section>

      {/* =========================================================================
          9. L'ATELIER EN IMAGES
          ========================================================================= */}
      <section style={{ padding: 'clamp(3rem, 5vw, 4.5rem) 0', backgroundColor: '#FFFFFF' }}>
        <div className="editorial-container">
          <div
            data-aos="fade-up"
            style={{ textAlign: 'center', marginBottom: '2.5rem' }}
          >
            <span className="tracking-wide-caps" style={{ color: '#888888', display: 'block', marginBottom: '0.4rem' }}>
              UNIVERS VISUEL
            </span>
            <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.8rem, 3.5vw, 2.4rem)' }}>
              L’Atelier en Images
            </h2>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: '0.8rem'
          }}>
            {[
              '/assets/img/creation-1.jpg',
              '/assets/img/creation-2.jpg',
              '/assets/img/creation-3.jpg',
              '/assets/img/creation-4.jpg',
              '/assets/img/creation-5.jpg'
            ].map((img, i) => (
              <div
                key={i}
                data-aos="fade-up"
                data-aos-delay={i * 80}
                style={{ aspectRatio: '1/1', overflow: 'hidden', border: 'none' }}
              >
                <img
                  src={img}
                  alt={`Création ${i + 1}`}
                  loading="lazy"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    filter: 'none',
                    opacity: 1,
                    transition: 'transform 0.4s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.06)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
