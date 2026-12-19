/* ==========================================================================
   SABARI BUILDERS — Structured Catalog & Configuration Data
   ========================================================================== */

(function (global) {
  'use strict';

  var SabariSite = global.SabariSite = global.SabariSite || {};

  SabariSite.CONFIG = {
    whatsappNumber: '919876543210',
    phoneDisplay: '+91 98765 43210',
    web3FormsEndpoint: 'https://api.web3forms.com/submit',
    fetchTimeoutMs: 15000
  };

  /**
   * Specification tiers for the South Bangalore cost estimator.
   * Rates represent indicative per-sqft residential build ballparks.
   */
  SabariSite.TIERS = {
    essential: {
      id: 'essential',
      name: 'Essential Craft',
      rateMin: 1850,
      rateMax: 2050,
      inclusions: [
        'Fe550D TMT reinforcement steel & ISI branded cement',
        'Solid concrete block masonry & anti-termite soil treatment',
        'Standard vitrified tile flooring & branded CP sanitary fittings'
      ]
    },
    signature: {
      id: 'signature',
      name: 'Signature Custom',
      rateMin: 2150,
      rateMax: 2450,
      inclusions: [
        'Fe550D TMT steel & ISI branded OPC/PPC cement',
        'Teak wood main entrance & UPVC sliding windows',
        'Concealed copper wiring & multi-coat terrace waterproofing'
      ]
    },
    turnkey: {
      id: 'turnkey',
      name: 'Bespoke Turnkey',
      rateMin: 2600,
      rateMax: 3050,
      inclusions: [
        'Custom architectural facade cladding & granite/marble options',
        'Premium teak joinery, glass balcony railings & branded fixtures',
        'End-to-end civil, electrical, waterproofing & interior readiness'
      ]
    }
  };

  /**
   * Floor configuration multipliers for indicative schedule estimation.
   */
  SabariSite.FLOORS = {
    'G': { label: 'Ground Only (G)', formValue: 'Independent House', baseMonths: 6, extraMonthsPer1000: 1.0 },
    'G+1': { label: 'Duplex / G+1', formValue: 'Duplex', baseMonths: 7, extraMonthsPer1000: 1.2 },
    'G+2': { label: 'G+2 Residence', formValue: 'G+2 Building', baseMonths: 9, extraMonthsPer1000: 1.2 },
    'G+3/G+4': { label: 'G+3 / G+4 Block', formValue: 'G+3/G+4 Apartment', baseMonths: 11, extraMonthsPer1000: 1.1 }
  };

  /**
   * Completed project dossiers used by the filterable showcase & modal.
   */
  SabariSite.PROJECTS = {
    'modern-g2': {
      id: 'modern-g2',
      title: 'Modern G+2 Residence',
      badge: 'Independent Villa',
      location: 'Sarjapur Road',
      area: '3,200 sqft',
      areaNumeric: '3200 sqft',
      config: 'G+2 • 40×50 Plot',
      duration: '12 Months',
      buildType: 'G+2 Building',
      image: 'assets/images/project-2.png',
      alt: 'Modern G+2 independent house in Sarjapur Road with cantilevered balconies and warm stone cladding',
      summary: 'A multi-level family residence combining natural stone ground-floor cladding, expansive glass balconies, wooden ceiling soffits, and shaded terrace sit-outs.',
      highlights: [
        'Full structural RCC frame with Fe550D reinforcement steel',
        'Natural stone ground facade paired with weatherproof exterior textures',
        'Custom glass & stainless balcony railings with recessed warm lighting',
        'Covered car porch and landscaped perimeter setback'
      ]
    },
    'contemporary-duplex': {
      id: 'contemporary-duplex',
      title: 'Contemporary Duplex',
      badge: 'Duplex Home',
      location: 'Hosa Road',
      area: '2,400 sqft',
      areaNumeric: '2400 sqft',
      config: 'G+1 • 30×40 Plot',
      duration: '10 Months',
      buildType: 'Duplex',
      image: 'assets/images/project-1.png',
      alt: 'Contemporary duplex home in Hosa Road featuring terracotta jali ventilation and stone cladding',
      summary: 'Designed for cross-ventilation and natural daylight on a 30×40 plot, incorporating signature terracotta breeze-blocks and granite driveway paving.',
      highlights: [
        'Terracotta jali screen column for passive cooling & visual privacy',
        'Granite front steps, covered car bay, and landscaped pocket garden',
        'UPVC balcony sliders with wooden soffit ceiling finish',
        'Stage-verified waterproofing across terrace and wet zones'
      ]
    },
    'nisarga-residency': {
      id: 'nisarga-residency',
      title: 'G+3 Residential Block',
      badge: 'Multi-Floor Apartment',
      location: 'JP Nagar',
      area: '6,800 sqft',
      areaNumeric: '6800 sqft',
      config: 'Stilt + G+3 • Multi-Unit',
      duration: '15 Months',
      buildType: 'G+3/G+4 Apartment',
      image: 'assets/images/project-3.png',
      alt: 'G+3 residential apartment block in JP Nagar with stilt parking and wood-accent facade',
      summary: 'A multi-family residential apartment engineered with spacious stilt car parking, durable exterior wood-grain tile cladding, and dedicated utility balconies.',
      highlights: [
        'Reinforced stilt parking column grid for multi-car manoeuvrability',
        'Dedicated cross-ventilated utility and balcony bays on every floor',
        'Heavy-duty plumbing shafts & rooftop overhead tank infrastructure',
        'Low-maintenance exterior elevation built for long-term durability'
      ]
    },
    'classic-family': {
      id: 'classic-family',
      title: 'Classic Family Home',
      badge: 'Heritage Villa',
      location: 'Banashankari',
      area: '2,800 sqft',
      areaNumeric: '2800 sqft',
      config: 'G+1 • Courtyard Plan',
      duration: '11 Months',
      buildType: 'Villa',
      image: 'assets/images/project-4.png',
      alt: 'Traditional blend villa in Banashankari featuring Mangalorean clay roof tiles and carved verandah',
      summary: 'A timeless South Indian blend home showcasing Mangalorean clay-tile sloping roofs, sandstone jali screens, and a shaded carved-pillar sit-out verandah.',
      highlights: [
        'Authentic clay-tile pitched roofing with thermal heat insulation',
        'Sandstone elevation detailing and intricately carved jali panels',
        'Turnkey verandah joinery with handcrafted timber columns',
        'Rainwater-friendly landscaped garden pathways'
      ]
    },
    'shanti-niwas': {
      id: 'shanti-niwas',
      title: 'Shanti Niwas Residence',
      badge: 'Independent House',
      location: 'Electronic City',
      area: '1,800 sqft',
      areaNumeric: '1800 sqft',
      config: 'G+1 • Custom Gable',
      duration: '9 Months',
      buildType: 'Independent House',
      image: 'assets/images/hero.png',
      alt: 'Warm terracotta gable residence in Electronic City with brick pier and balcony terrace',
      summary: 'A warm terracotta-toned independent home featuring an architectural double-height gable, exposed wire-cut brick spine, and teak main entrance.',
      highlights: [
        'Exposed kiln-brick structural accent column & pitched roof profile',
        'Solid teak entrance door set within a sheltered porch alcove',
        'Wide-span balcony overlooking landscaped compound garden',
        'Delivered on schedule with transparent milestone billing'
      ]
    }
  };
})(window);
