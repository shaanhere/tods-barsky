export type Lang = 'en' | 'es';

export type CameraZoneId =
  | 'reception'
  | 'suite'
  | 'lab'
  | 'consultation';

export type SpecialtyId =
  | 'full-mouth'
  | 'implants'
  | 'veneers'
  | 'sedation'
  | 'invisalign';

export interface BarskyVideo {
  id: string;
  youtubeId: string;
  category: 'press' | 'qa';
  durationHint: string;
  titleEn: string;
  titleEs: string;
  subtitleEn: string;
  subtitleEs: string;
}

export interface HotspotInfo {
  id: string;
  position: [number, number, number];
  camPos: [number, number, number];
  camTarget: [number, number, number];
  titleEn: string;
  titleEs: string;
  descEn: string;
  descEs: string;
  videoId?: string;
}

export interface SpecialtyCase {
  id: SpecialtyId;
  hologramMode: 'reconstruct' | 'implant' | 'veneer' | 'calm' | 'aligner';
  accentHex: string;
  primaryVideoId: string;
  secondaryVideoIds: string[];
  cameraOffset: {
    pos: [number, number, number];
    target: [number, number, number];
  };
  en: {
    tabLabel: string;
    badge: string;
    title: string;
    subtitle: string;
    rootCause: string;
    clinicalApproach: string;
    patientProof: string;
    proofAuthor: string;
    primaryVideoLabel: string;
    metrics: { label: string; value: string }[];
  };
  es: {
    tabLabel: string;
    badge: string;
    title: string;
    subtitle: string;
    rootCause: string;
    clinicalApproach: string;
    patientProof: string;
    proofAuthor: string;
    primaryVideoLabel: string;
    metrics: { label: string; value: string }[];
  };
}

export const CLINIC_CONSTANTS = {
  placeId: 'ChIJ78yWyeXH2YgRaQBhU-vERSg',
  name: 'TODD BARSKY, DDS, FACP',
  subtitle: 'Prosthodontics · South Miami',
  rating: '4.8',
  reviewCount: 47,
  address: '7600 SW 57th Ave, South Miami, FL 33143',
  suiteNote: '7600 S. Red Road · Suite 116',
  phoneDisplay: '(305) 667-7543',
  phoneIntl: '+1 (305) 667-7543',
  phoneHref: 'tel:+13056677543',
  email: 'info@barskydds.com',
  emailHref: 'mailto:info@barskydds.com',
  website: 'https://barskydds.com/',
  youtubeChannelUrl: 'https://www.youtube.com/@toddbarskyddsfacp4312',
  youtubeVideosUrl: 'https://www.youtube.com/@toddbarskyddsfacp4312/videos',
  youtubeHandle: '@toddbarskyddsfacp4312',
  googleMapsUrl:
    'https://www.google.com/maps/place/Todd+Barsky+DDS,+FACP/@25.7002754,-80.2856533,17z',
  googleWriteReviewUrl:
    'https://search.google.com/local/writereview?placeid=ChIJ78yWyeXH2YgRaQBhU-vERSg',
  googleAllReviewsUrl:
    'https://search.google.com/local/reviews?placeid=ChIJ78yWyeXH2YgRaQBhU-vERSg',
  coordinates: {
    lat: 25.7002754,
    lng: -80.2856533,
  },
} as const;

export const BARSKY_VIDEOS: BarskyVideo[] = [
  {
    id: 'cbs-sunday-morning',
    youtubeId: '-6y7QPxJXUQ',
    category: 'press',
    durationHint: 'Featured Television Segment',
    titleEn: 'CBS Sunday Morning Feature · Dr. Todd Barsky',
    titleEs: 'Reportaje en CBS Sunday Morning · Dr. Todd Barsky',
    subtitleEn: 'National broadcast spotlight featuring Dr. Todd B. Barsky, DDS, FACP',
    subtitleEs: 'Segmento televisivo nacional con el Dr. Todd B. Barsky, DDS, FACP',
  },
  {
    id: 'meet-dr-barsky',
    youtubeId: 'ErYZeSON3B8',
    category: 'press',
    durationHint: 'Specialist Introduction',
    titleEn: 'Meet Dr. Todd B. Barsky, DDS, FACP',
    titleEs: 'Conozca al Dr. Todd B. Barsky, DDS, FACP',
    subtitleEn: 'Board-certified prosthodontic philosophy & patient-first care in South Miami',
    subtitleEs: 'Filosofía prostodóntica certificada y atención personalizada en South Miami',
  },
  {
    id: 'smile-makeovers',
    youtubeId: 'JfSDJIr8pCQ',
    category: 'qa',
    durationHint: 'Prosthodontic Q&A · 01',
    titleEn: 'About Smile Makeovers & Full-Mouth Rehabilitation',
    titleEs: 'Sobre Diseño de Sonrisa y Rehabilitación Completa',
    subtitleEn: 'How a board-certified prosthodontist architects lasting function and aesthetics',
    subtitleEs: 'Cómo un prostodoncista certificado diseña función y estética duraderas',
  },
  {
    id: 'barsky-at-work',
    youtubeId: 'edODwAuUrDk',
    category: 'qa',
    durationHint: 'Clinical Precision · 02',
    titleEn: 'Dr. Barsky at Work · Precision Prosthodontics',
    titleEs: 'El Dr. Barsky en Acción · Precisión Clínica',
    subtitleEn: 'Inside Suite 116: meticulous occlusal engineering and clinical artistry',
    subtitleEs: 'Dentro de la Suite 116: ingeniería oclusal meticulosa y arte clínico',
  },
  {
    id: 'dental-implants',
    youtubeId: 'PuoGunQtYqM',
    category: 'qa',
    durationHint: 'Prosthodontic Q&A · 03',
    titleEn: 'Dental Implants Explained by a Specialist',
    titleEs: 'Implantes Dentales Explicados por un Especialista',
    subtitleEn: 'Restoring missing or failing teeth with custom-engineered implant prosthetics',
    subtitleEs: 'Reemplazo dental con prótesis sobre implantes diseñadas a medida',
  },
  {
    id: 'dental-crowns',
    youtubeId: 'DopOykfBycA',
    category: 'qa',
    durationHint: 'Prosthodontic Q&A · 04',
    titleEn: 'Custom Dental Crowns & Structural Longevity',
    titleEs: 'Coronas Dentales Personalizadas y Durabilidad',
    subtitleEn: 'Why custom margins, emergence profiles, and laboratory ceramics matter',
    subtitleEs: 'La importancia del ajuste microscópico y la cerámica de laboratorio',
  },
  {
    id: 'digital-dentures-day',
    youtubeId: 'O5GxMnksXVk',
    category: 'qa',
    durationHint: 'Digital Dentistry · 05',
    titleEn: 'Dentures in a Day / All-on-4® & Digital Dentistry',
    titleEs: 'Prótesis en un Día / All-on-4® y Odontología Digital',
    subtitleEn: 'Same-day full-arch implant restorations powered by digital prosthodontics',
    subtitleEs: 'Rehabilitación fija de arco completo guiada por flujo digital',
  },
  {
    id: 'porcelain-veneers',
    youtubeId: 'IPaEcaMUCXU',
    category: 'qa',
    durationHint: 'Prosthodontic Q&A · 06',
    titleEn: 'Natural Porcelain Veneers · Aesthetic Mastery',
    titleEs: 'Carillas de Porcelana Natural · Estética Dental',
    subtitleEn: 'Crafting lifelike translucency, proportion, and multi-year bite harmony',
    subtitleEs: 'Translucidez natural, proporción facial y armonía oclusal duradera',
  },
  {
    id: 'veneers-tooth-structure',
    youtubeId: 'YyIrk74EkhA',
    category: 'qa',
    durationHint: 'Veneers Q&A · 07',
    titleEn: 'Veneers Q&A: Preserving Natural Tooth Structure',
    titleEs: 'Preguntas sobre Carillas: Conservación del Esmalte',
    subtitleEn: 'Conservative preparation principles that protect healthy enamel',
    subtitleEs: 'Principios de preparación conservadora para proteger el diente natural',
  },
  {
    id: 'veneers-timeline',
    youtubeId: 'BD4yH1EccDI',
    category: 'qa',
    durationHint: 'Veneers Q&A · 08',
    titleEn: 'Veneers Q&A: Smile Design & Treatment Timeline',
    titleEs: 'Preguntas sobre Carillas: Proceso y Tiempos',
    subtitleEn: 'Step-by-step timeline from diagnostic mock-up to final porcelain seating',
    subtitleEs: 'Etapas paso a paso desde la prueba estética hasta la colocación final',
  },
  {
    id: 'practice-intro',
    youtubeId: 'ayBFc68zGZk',
    category: 'press',
    durationHint: 'Boutique Experience',
    titleEn: 'Welcome to Barsky DDS · South Miami Suite 116',
    titleEs: 'Bienvenido a Barsky DDS · Suite 116 South Miami',
    subtitleEn: 'Unhurried fee-for-service hospitality and multidisciplinary care',
    subtitleEs: 'Hospitalidad sin prisas y excelencia clínica en South Miami',
  },
];

export function getVideoByYoutubeId(youtubeId: string): BarskyVideo {
  return (
    BARSKY_VIDEOS.find((v) => v.youtubeId === youtubeId) ?? BARSKY_VIDEOS[0]
  );
}

export function getYoutubeThumbUrl(youtubeId: string): string {
  return `https://i.ytimg.com/vi/${youtubeId}/mqdefault.jpg`;
}

export function getYoutubeWatchUrl(youtubeId: string): string {
  return youtubeId === '-6y7QPxJXUQ'
    ? `https://www.youtube.com/watch?v=${youtubeId}&t=8s`
    : `https://www.youtube.com/watch?v=${youtubeId}`;
}

export const ARCHITECTURAL_HOTSPOTS: HotspotInfo[] = [
  {
    id: 'reception-desk',
    position: [1.55, 1.22, 2.55],
    camPos: [-0.65, 1.54, 4.45],
    camTarget: [1.55, 1.18, 2.1],
    titleEn: 'Suite 116 Concierge Desk',
    titleEs: 'Recepción Concierge Suite 116',
    descEn:
      'Travertine stone welcome desk where Katrina coordinates unhurried 1-on-1 visits, pre-visit X-rays & out-of-state patient travel.',
    descEs:
      'Mostrador en piedra travertino donde Katrina coordina visitas personalizadas 1-a-1 sin prisas.',
    videoId: 'ayBFc68zGZk',
  },
  {
    id: 'ergonomic-chair',
    position: [0.35, 1.08, -4.05],
    camPos: [-1.15, 1.56, -1.75],
    camTarget: [0.45, 1.02, -4.05],
    titleEn: 'Sculpted Prosthodontic Suite',
    titleEs: 'Sillón Prostodóntico Ergonómico',
    descEn:
      'Contoured champagne-leather operatory chair & articulated LED luminaire—gentle enough that anxious patients drift to sleep.',
    descEs:
      'Sillón ergonómico y luz LED articulada diseñados para una atención sumamente suave y libre de ansiedad.',
    videoId: 'edODwAuUrDk',
  },
  {
    id: 'implant-hologram',
    position: [1.72, 2.02, -4.15],
    camPos: [0.25, 1.52, -2.25],
    camTarget: [1.72, 1.36, -4.15],
    titleEn: 'Interactive 3D Implant & Crown',
    titleEs: 'Holograma 3D de Implante y Corona',
    descEn:
      'Click & drag directly on the 3D ceramic crown, custom gold-titanium abutment & threaded implant to inspect every angle.',
    descEs:
      'Haga clic y arrastre directamente la corona cerámica, el pilar personalizado y el implante de titanio.',
    videoId: 'PuoGunQtYqM',
  },
  {
    id: 'consultation-lounge',
    position: [0.45, 1.02, -11.95],
    camPos: [1.55, 1.55, -8.35],
    camTarget: [0.15, 1.18, -11.85],
    titleEn: 'Suite 116 Smile Design Lounge',
    titleEs: 'Consultorio de Diseño de Sonrisa',
    descEn:
      "Dr. Barsky's sunlit consultation office—board diplomas, dual monitors & transparent treatment roadmaps.",
    descEs:
      'Oficina privada del Dr. Barsky para diagnósticos integrales y planes de tratamiento transparentes.',
    videoId: 'ErYZeSON3B8',
  },
];

export const SPECIALTY_CASES: SpecialtyCase[] = [
  {
    id: 'full-mouth',
    hologramMode: 'reconstruct',
    accentHex: '#dcc18d',
    primaryVideoId: 'JfSDJIr8pCQ',
    secondaryVideoIds: ['edODwAuUrDk', 'O5GxMnksXVk'],
    cameraOffset: {
      pos: [-1.35, 1.62, -1.55],
      target: [1.35, 1.28, -4.15],
    },
    en: {
      tabLabel: 'Full-Mouth Reconstruction',
      badge: 'Prosthodontic Bite Architecture',
      title: 'Complex Full-Mouth Reconstruction',
      subtitle:
        'Comprehensive bite rehabilitation, multi-crown precision, and custom milled abutments engineered for structural harmony.',
      rootCause:
        'Severe tooth wear, failing restorations, or collapsed vertical dimension rarely stem from a single tooth—Dr. Barsky diagnoses occlusal force distribution, TMJ mechanics, and periodontal foundation first.',
      clinicalApproach:
        'ADA-approved prosthodontic planning combining diagnostic wax-ups, custom-contoured abutments, and high-translucency ceramics coordinated with our in-house laboratory.',
      patientProof:
        'Complex 27-crown prosthodontic rehabilitation with custom abutments—every phase thoroughly explained and executed with unhurried precision.',
      proofAuthor: 'Verified Google Review · Barbara Cole',
      primaryVideoLabel: 'Watch Dr. Barsky Explain Smile Makeovers',
      metrics: [
        { label: 'Specialty Training', value: '+3 Yrs Post-DDS' },
        { label: 'Documented Case Complexity', value: 'Up to 28-Unit Rehab' },
      ],
    },
    es: {
      tabLabel: 'Rehabilitación Oral Completa',
      badge: 'Arquitectura Oclusal Prostodóntica',
      title: 'Reconstrucción Bucal Completa',
      subtitle:
        'Rehabilitación integral de la mordida, precisión en múltiples coronas y pilares personalizados para una armonía duradera.',
      rootCause:
        'El desgaste severo o las restauraciones fallidas rara vez provienen de un solo diente; el Dr. Barsky evalúa primero la oclusión, la articulación TMJ y el soporte periodontal.',
      clinicalApproach:
        'Planificación prostodóntica especializada con encerados diagnósticos, pilares a medida y cerámicas translúcidas junto a nuestro laboratorio interno.',
      patientProof:
        'Caso prostodóntico complejo de 27 coronas y pilares personalizados, explicado paso a paso con dedicación excepcional.',
      proofAuthor: 'Reseña Verificada en Google · Barbara Cole',
      primaryVideoLabel: 'Ver al Dr. Barsky Explicar Rehabilitación',
      metrics: [
        { label: 'Especialidad Post-DDS', value: '+3 Años Residencia' },
        { label: 'Complejidad Clínica', value: 'Rehabilitación Integral' },
      ],
    },
  },
  {
    id: 'implants',
    hologramMode: 'implant',
    accentHex: '#7dd3fc',
    primaryVideoId: 'PuoGunQtYqM',
    secondaryVideoIds: ['DopOykfBycA', 'O5GxMnksXVk'],
    cameraOffset: {
      pos: [-0.95, 1.54, -1.85],
      target: [1.65, 1.32, -4.1],
    },
    en: {
      tabLabel: 'Implant Crowns & Prosthetics',
      badge: 'Fellow · Academy of Osseointegration Member',
      title: 'Implant Crowns, Custom Abutments & All-on-4®',
      subtitle:
        'Resolving complex restorative implant challenges—including difficult replacement crowns other offices could not solve.',
      rootCause:
        'Legacy implant components, tricky angulations, or mismatched emergence profiles require specialist prosthetic engineering rather than off-the-shelf stock parts.',
      clinicalApproach:
        'Component-level implant identification, custom titanium/zirconia abutment fabrication, digital dentures-in-a-day (All-on-4®), and precision torque verification.',
      patientProof:
        'Successfully engineered and seated a difficult replacement implant crown after multiple prior dentists were unable to resolve the case.',
      proofAuthor: 'Verified Google Review · Zachary Rubin',
      primaryVideoLabel: 'Watch Dr. Barsky Explain Implants',
      metrics: [
        { label: 'Board Credential', value: 'FACP Certified' },
        { label: 'Prosthetic Scope', value: 'Single to Full-Arch' },
      ],
    },
    es: {
      tabLabel: 'Coronas sobre Implantes',
      badge: 'Miembro · Academy of Osseointegration',
      title: 'Coronas sobre Implantes y Prótesis All-on-4®',
      subtitle:
        'Resolución de casos complejos de implantes restaurativos que otros consultorios no lograron solucionar.',
      rootCause:
        'Componentes antiguos o angulaciones complejas requieren ingeniería protésica especializada en lugar de piezas estándar.',
      clinicalApproach:
        'Identificación precisa de implantes, pilares personalizados en titanio/circonio y prótesis digitales All-on-4®.',
      patientProof:
        'Resolvió con éxito una corona de reemplazo sobre implante sumamente difícil que varios dentistas anteriores no pudieron completar.',
      proofAuthor: 'Reseña Verificada en Google · Zachary Rubin',
      primaryVideoLabel: 'Ver al Dr. Barsky Explicar Implantes',
      metrics: [
        { label: 'Certificación', value: 'Especialista FACP' },
        { label: 'Alcance Protésico', value: 'Unitario a Arco Completo' },
      ],
    },
  },
  {
    id: 'veneers',
    hologramMode: 'veneer',
    accentHex: '#f5eedc',
    primaryVideoId: 'IPaEcaMUCXU',
    secondaryVideoIds: ['YyIrk74EkhA', 'BD4yH1EccDI'],
    cameraOffset: {
      pos: [-1.15, 1.66, -1.4],
      target: [1.5, 1.35, -4.05],
    },
    en: {
      tabLabel: 'Natural Porcelain Veneers',
      badge: 'Biomimetic Ceramic Aesthetics',
      title: 'Natural-Looking Porcelain Veneers',
      subtitle:
        'Hand-layered translucency, facial proportion balance, and occlusal protection built to hold up effortlessly year after year.',
      rootCause:
        'Veneers chip or look artificial when placed without respecting anterior guidance, enamel preservation, and natural incisal light transmission.',
      clinicalApproach:
        'Conservative enamel preparation, custom shade/micro-texture mapping, and bite-balanced ceramics so veneers look indistinguishable from healthy natural teeth.',
      patientProof:
        'Natural-looking porcelain veneers that continue to look and function effortlessly more than 4+ years after placement.',
      proofAuthor: 'Verified Google Review · Nina',
      primaryVideoLabel: 'Watch Dr. Barsky Explain Veneers',
      metrics: [
        { label: 'Aesthetic Standard', value: 'Biomimetic Enamel' },
        { label: 'Verified Longevity', value: 'Multi-Year Harmony' },
      ],
    },
    es: {
      tabLabel: 'Carillas de Porcelana Natural',
      badge: 'Estética Cerámica Biomimética',
      title: 'Carillas de Porcelana de Aspecto Natural',
      subtitle:
        'Translucidez natural, proporción facial y equilibrio funcional diseñados para perdurar durante años.',
      rootCause:
        'Las carillas fallan o lucen artificiales cuando no se respeta la guía anterior, el esmalte ni el paso natural de la luz.',
      clinicalApproach:
        'Preparación conservadora, mapeo personalizado de color/textura y cerámica equilibrada con la mordida.',
      patientProof:
        'Carillas de porcelana sumamente naturales que siguen impecables y cómodas después de más de 4 años.',
      proofAuthor: 'Reseña Verificada en Google · Nina',
      primaryVideoLabel: 'Ver al Dr. Barsky Explicar Carillas',
      metrics: [
        { label: 'Estándar Estético', value: 'Esmalte Biomimético' },
        { label: 'Durabilidad', value: 'Armonía Multianual' },
      ],
    },
  },
  {
    id: 'sedation',
    hologramMode: 'calm',
    accentHex: '#fda4af',
    primaryVideoId: 'ErYZeSON3B8',
    secondaryVideoIds: ['ayBFc68zGZk'],
    cameraOffset: {
      pos: [-1.55, 1.58, -1.2],
      target: [0.85, 1.15, -3.85],
    },
    en: {
      tabLabel: 'Sedation & Anxiety-Free Care',
      badge: 'Unhurried Boutique Comfort',
      title: 'Gentle, Anxiety-Free & Sedation Dentistry',
      subtitle:
        'Calm, single-patient focus and ultra-gentle technique where even anxious visitors feel genuinely at ease.',
      rootCause:
        'Dental anxiety is often triggered by rushed high-volume clinics, abrupt anesthesia, and feeling unheard before treatment starts.',
      clinicalApproach:
        'Unhurried appointment blocks, feather-light local anesthesia, tailored sedation dentistry options, and calm step-by-step communication.',
      patientProof:
        'Restorative cavity care performed so gently and comfortably that the patient actually felt sleepy and relaxed in the dental chair.',
      proofAuthor: 'Verified Google Review · Stefano T',
      primaryVideoLabel: 'Meet Dr. Barsky & His Philosophy',
      metrics: [
        { label: 'Practice Pacing', value: '1-on-1 Unhurried' },
        { label: 'Comfort Options', value: 'Sedation Available' },
      ],
    },
    es: {
      tabLabel: 'Sedación y Cuidado Sin Ansiedad',
      badge: 'Confort Boutique Sin Prisas',
      title: 'Odontología Suave y Sedación Consciente',
      subtitle:
        'Atención serena y personalizada donde incluso los pacientes con ansiedad se sienten completamente relajados.',
      rootCause:
        'La ansiedad dental suele originarse en clínicas apresuradas de alto volumen y falta de comunicación.',
      clinicalApproach:
        'Citas sin prisas, técnica anestésica delicada, opciones de sedación y acompañamiento humano en cada paso.',
      patientProof:
        'Tratamiento restaurativo tan suave y cómodo que el paciente incluso sintió sueño de lo relajado que estaba en el sillón.',
      proofAuthor: 'Reseña Verificada en Google · Stefano T',
      primaryVideoLabel: 'Conozca al Dr. Barsky y su Filosofía',
      metrics: [
        { label: 'Ritmo Clínico', value: '1-a-1 Sin Prisas' },
        { label: 'Opciones', value: 'Sedación Disponible' },
      ],
    },
  },
  {
    id: 'invisalign',
    hologramMode: 'aligner',
    accentHex: '#6ee7b7',
    primaryVideoId: 'O5GxMnksXVk',
    secondaryVideoIds: ['YyIrk74EkhA', 'ayBFc68zGZk'],
    cameraOffset: {
      pos: [-1.05, 1.62, -1.65],
      target: [1.55, 1.3, -4.1],
    },
    en: {
      tabLabel: 'Invisalign & Conservative Care',
      badge: 'Tooth-Preserving Digital Care',
      title: 'Invisalign®, Digital Dentistry & Preventive Care',
      subtitle:
        'Conservative clear-aligner orthodontics, digital prosthodontics, bonding, whitening, and decade-long maintenance.',
      rootCause:
        'Crowding, uneven tooth wear, and periodontal inflammation are best intercepted conservatively before invasive crown work is ever needed.',
      clinicalApproach:
        'Prosthodontist-guided Invisalign® arch alignment (prioritizing tooth preservation), digital scanning workflows, conservative bonding, and thorough hygiene exams.',
      patientProof:
        'Trusted by South Miami patients for conservative Invisalign planning and 10+ years of continuous hygiene and restorative care.',
      proofAuthor: 'Verified Google Review · Camille McDowell',
      primaryVideoLabel: 'Watch Digital Dentistry & Care',
      metrics: [
        { label: 'Philosophy', value: 'Tooth-Preserving' },
        { label: 'Patient Continuity', value: '10+ Year Relationships' },
      ],
    },
    es: {
      tabLabel: 'Invisalign y Cuidado Conservador',
      badge: 'Alineación Conservadora y Digital',
      title: 'Invisalign®, Odontología Digital y Prevención',
      subtitle:
        'Ortodoncia invisible conservadora, flujo digital, adhesión estética y cuidado preventivo a largo plazo.',
      rootCause:
        'El apiñamiento y el desgaste desigual se corrigen mejor de forma conservadora preservando la estructura dental sana.',
      clinicalApproach:
        'Planificación de Invisalign® guiada por prostodoncista, flujo digital y exámenes preventivos integrales.',
      patientProof:
        'Más de 10 años de confianza continua con el Dr. Barsky, sus higienistas y todo su equipo clínico.',
      proofAuthor: 'Reseña Verificada en Google · Camille McDowell',
      primaryVideoLabel: 'Ver Odontología Digital y Prevención',
      metrics: [
        { label: 'Filosofía', value: 'Preservación Dental' },
        { label: 'Continuidad', value: '+10 Años de Cuidado' },
      ],
    },
  },
];

export const VERIFIED_REVIEWS = [
  {
    name: 'Julia',
    tagEn: 'Flew In from New York City',
    tagEs: 'Viajó desde Nueva York',
    procedureEn: 'Destination Specialist Care',
    procedureEs: 'Atención Especializada',
    summaryEn:
      'Traveled from New York City to South Miami exclusively to be treated by Dr. Barsky—citing unmatched specialist trust, precision, and personalized care worth every mile.',
    summaryEs:
      'Viajó desde la ciudad de Nueva York hasta South Miami exclusivamente para atenderse con el Dr. Barsky por su nivel de precisión y confianza especializada.',
  },
  {
    name: 'Barbara Cole',
    tagEn: '27 Crowns & Custom Abutments',
    tagEs: '27 Coronas y Pilares a Medida',
    procedureEn: 'Full-Mouth Prosthodontic Rehabilitation',
    procedureEs: 'Rehabilitación Prostodóntica Completa',
    summaryEn:
      'Completed an intricate prosthodontic rehabilitation involving 27 crowns and custom abutments, praising how thoroughly Dr. Barsky explained every clinical detail with genuine care.',
    summaryEs:
      'Completó una rehabilitación prostodóntica compleja de 27 coronas y pilares personalizados, destacando la claridad y calidez en cada etapa.',
  },
  {
    name: 'Zachary Rubin',
    tagEn: 'Complex Implant Resolution',
    tagEs: 'Resolución Compleja de Implante',
    procedureEn: 'Replacement Implant Crown',
    procedureEs: 'Corona de Reemplazo sobre Implante',
    summaryEn:
      'After multiple other dentists were unable to solve a difficult replacement implant crown, Dr. Barsky diagnosed the exact prosthetic solution and restored it seamlessly.',
    summaryEs:
      'Después de que varios dentistas no lograran resolver una difícil corona sobre implante, el Dr. Barsky encontró la solución protésica exacta.',
  },
  {
    name: 'Nina',
    tagEn: '4+ Years Proven Longevity',
    tagEs: '+4 Años de Durabilidad',
    procedureEn: 'Natural Porcelain Veneers',
    procedureEs: 'Carillas de Porcelana Natural',
    summaryEn:
      'Highlights natural-looking porcelain veneers crafted for subtle facial harmony that continue to hold up effortlessly and feel completely natural 4+ years later.',
    summaryEs:
      'Destaca sus carillas de porcelana de apariencia totalmente natural que siguen intactas y cómodas después de más de 4 años.',
  },
  {
    name: 'Stefano T',
    tagEn: 'Anxiety-Free Comfort',
    tagEs: 'Comodidad Total Sin Dolor',
    procedureEn: 'Gentle Restorative Care',
    procedureEs: 'Odontología Restaurativa Suave',
    summaryEn:
      'Shared that his cavity treatment was performed so gently, calmly, and comfortably that he actually got sleepy while relaxing in the dental chair.',
    summaryEs:
      'Compartió que su tratamiento de caries fue tan delicado y tranquilo que incluso le dio sueño mientras descansaba en el sillón.',
  },
  {
    name: 'Camille McDowell',
    tagEn: '10+ Year Patient',
    tagEs: 'Paciente por +10 Años',
    procedureEn: 'Long-Term Specialist & Hygiene Care',
    procedureEs: 'Cuidado Integral a Largo Plazo',
    summaryEn:
      'More than a decade of trusted care with Dr. Barsky, his hygienists, and concierge staff—highlighting consistent excellence, honesty, and warmth every visit.',
    summaryEs:
      'Más de una década de atención continua con el Dr. Barsky, sus higienistas y su equipo, resaltando su honestidad y excelencia.',
  },
] as const;

export const UI_COPY = {
  en: {
    nav: {
      specialties: 'Specialties',
      caseLab: '3D Case Lab',
      team: 'Doctors & Team',
      stories: 'Patient Stories',
      consultation: 'Consultation',
      videoLibrary: 'YouTube Playlist (11)',
      cta: 'Request Specialist Consult',
    },
    hero: {
      eyebrow:
        '4.8 ★ (47 Verified Google Reviews) · Board-Certified Prosthodontist (FACP)',
      cbsBadge: 'Watch CBS Sunday Morning Feature',
      playlistBadge: 'YouTube Playlist (11 Videos)',
      headline: 'Architecture of a Lifetime Smile.',
      subheadline:
        'Multidisciplinary prosthodontics, complex full-mouth reconstruction, and natural aesthetics in South Miami—trusted by patients locally and flown in from New York City.',
      primaryCta: 'Schedule Evaluation',
      secondaryCta: 'Explore 3D Clinic Tour',
      trustPills: [
        'Only ~30% of Prosthodontists Achieve Board Certification',
        'U.S. Army Fort Gordon Specialty Residency',
        'Suite 116 · South Miami (Red Road)',
      ],
    },
    caseLab: {
      eyebrow: 'Interactive 3D Prosthodontic Case Simulator · Zone 02',
      heading: 'Precision Engineered Around Root Cause.',
      subheading:
        'Select a clinical specialty to shift the 3D suite camera, inspect the translucent ceramic & titanium implant hologram, and review verified patient outcomes.',
      rootCauseLabel: 'Root-Cause Philosophy',
      approachLabel: 'Typical Clinical Approach',
      proofLabel: 'Verified Patient Proof',
    },
    team: {
      eyebrow: 'The Doctors & Concierge Team · Zone 03',
      heading: 'Board-Certified Mastery. Unhurried Warmth.',
      subheading:
        'Both doctors practice side-by-side at Suite 116—pairing ADA-recognized prosthodontic engineering with comprehensive restorative care.',
      philosophyTitle: 'Multidisciplinary Root-Cause Philosophy',
      philosophyBody:
        'Dr. Barsky diagnoses occlusal force harmony, joint mechanics, and biological foundation before treating symptoms—engineering restorations built to last.',
      clinicGalleryLabel: 'View Real Suite Photos (4)',
      playlistTitle: 'Dr. Barsky Official YouTube Playlist',
      playlistTriggerLabel: 'Open Full Playlist (11)',
    },
    transparency: {
      eyebrow: 'Dedicated Fee-for-Service Specialist Office',
      title: 'What to Expect at Your Specialist Evaluation',
      subtitle:
        'We operate as a dedicated fee-for-service specialist practice—never a rushed high-volume clinic—so your diagnostic time belongs entirely to you.',
      pillars: [
        {
          step: '01',
          title: 'Comprehensive Diagnostic Review',
          body: 'Unhurried 1-on-1 evaluation of bite mechanics, natural aesthetics, existing restorations, and long-term structural longevity.',
        },
        {
          step: '02',
          title: 'Bring Recent Records',
          body: 'Patients are welcome to share recent dental X-rays with Katrina prior to their visit to streamline diagnostics.',
        },
        {
          step: '03',
          title: 'Transparent Treatment Roadmap',
          body: 'Receive a clear clinical plan and upfront fee breakdown before any procedure begins—zero surprises.',
        },
      ],
    },
    stories: {
      eyebrow: '4.8 ★ Across 47 Verified Google Reviews',
      heading: 'Verified Patient Stories',
      subheading:
        'Real clinical outcomes documented on Google—from 27-crown rehabilitations to cross-country visits.',
    },
    booking: {
      eyebrow: 'Suite 116 · South Miami Specialist Office',
      heading: 'Request Your Specialist Evaluation',
      subheading:
        'Connect with Katrina to arrange an unhurried 1-on-1 consultation with Dr. Todd B. Barsky, DDS, FACP or Dr. Jorge Fernandez-Abril, DDS.',
      formTitle: 'Specialist Consultation Request',
      nameLabel: 'Full Name',
      namePlaceholder: 'Your full name',
      phoneLabel: 'Phone Number',
      phonePlaceholder: '(305) 555-0199',
      emailLabel: 'Email Address',
      emailPlaceholder: 'you@example.com',
      interestLabel: 'Primary Clinical Interest',
      interests: [
        'Full-Mouth Restoration',
        'Dental Implants / Crowns',
        'Porcelain Veneers',
        'Invisalign / Cosmetic',
        'Sedation / General Care',
      ],
      xraysLabel: 'I have recent dental X-rays I can share prior to my visit',
      specialistLabel: 'Preferred Consultant / Doctor',
      specialists: [
        'Dr. Todd B. Barsky, FACP',
        'Dr. Jorge Abril, DDS',
        'First Available',
      ],
      dateLabel: 'Preferred Date',
      timeLabel: 'Adjustable Consultation Time',
      durationLabel: 'Consult Duration',
      durations: [
        { mins: 30, label: '30m Focused' },
        { mins: 45, label: '45m Standard' },
        { mins: 60, label: '60m Comprehensive' },
      ],
      weekendWarning:
        'Suite 116 is closed Sat–Sun. Please pick a Mon–Fri date.',
      nextWeekdayBtn: 'Select Next Weekday',
      fridayHoursHint: 'Fri Hours: 9:00 AM – 12:00 PM',
      weekdayHoursHint: 'Mon–Thu Hours: 8:30 AM – 5:30 PM',
      morning: 'Morning (8:30 AM – 12:00 PM)',
      afternoon: 'Afternoon (1:00 PM – 5:30 PM)',
      submitBtn: 'Request Specialist Evaluation',
      successTitle: 'Consultation Request Received',
      successBody:
        'Thank you. Katrina and our South Miami concierge team will review your preferences and reach out promptly to confirm your appointment window.',
      resetBtn: 'Submit Another Request',
    },
    dock: {
      reception: 'Reception',
      suite: 'Prosthodontic Suite',
      lab: 'Smile Lab',
      consultation: 'Consultation',
      pure3d: 'Hide UI / Pure 3D Tour',
      exit3d: 'Show UI / Exit 3D Tour',
      orbitHint:
        'Pure 3D Tour · Scroll smoothly to walk through rooms · Double-tap / double-click anywhere to zoom · Drag to look',
    },
  },
  es: {
    nav: {
      specialties: 'Especialidades',
      caseLab: 'Laboratorio 3D',
      team: 'Doctores y Equipo',
      stories: 'Testimonios',
      consultation: 'Consulta',
      videoLibrary: 'Playlist YouTube (11)',
      cta: 'Solicitar Evaluación',
    },
    hero: {
      eyebrow:
        '4.8 ★ (47 Reseñas Verificadas en Google) · Prostodoncista Certificado (FACP)',
      cbsBadge: 'Ver Reportaje en CBS Sunday Morning',
      playlistBadge: 'Playlist de YouTube (11)',
      headline: 'La Arquitectura de una Sonrisa para Toda la Vida.',
      subheadline:
        'Prostodoncia multidisciplinaria, reconstrucción bucal compleja y estética natural en South Miami—elegido por pacientes locales y viajeros desde Nueva York.',
      primaryCta: 'Agendar Evaluación',
      secondaryCta: 'Explorar Clínica en 3D',
      trustPills: [
        'Solo ~30% de Prostodoncistas Logran Certificación del Board',
        'Residencia Especializada · U.S. Army Fort Gordon',
        'Suite 116 · South Miami (Red Road)',
      ],
    },
    caseLab: {
      eyebrow: 'Simulador Prostodóntico Interactivo 3D · Zona 02',
      heading: 'Ingeniería Clínica Basada en la Causa Raíz.',
      subheading:
        'Seleccione una especialidad para mover la cámara 3D, inspeccionar el holograma cerámico y de implante de titanio, y revisar resultados reales.',
      rootCauseLabel: 'Filosofía de Causa Raíz',
      approachLabel: 'Enfoque Clínico',
      proofLabel: 'Evidencia de Paciente Verificada',
    },
    team: {
      eyebrow: 'Doctores y Concierge · Zona 03',
      heading: 'Maestría Certificada. Calidez Sin Prisas.',
      subheading:
        'Ambos doctores atienden juntos en la Suite 116, uniendo prostodoncia certificada y odontología restaurativa integral.',
      philosophyTitle: 'Filosofía Multidisciplinaria de Causa Raíz',
      philosophyBody:
        'El Dr. Barsky diagnostica primero la armonía oclusal y biológica antes de tratar síntomas aislados.',
      clinicGalleryLabel: 'Ver Fotos Reales de Suite 116 (4)',
      playlistTitle: 'Playlist Oficial de YouTube · Dr. Barsky',
      playlistTriggerLabel: 'Ver Playlist Completa (11)',
    },
    transparency: {
      eyebrow: 'Consultorio Especializado Fee-for-Service',
      title: 'Qué Esperar en su Evaluación con el Especialista',
      subtitle:
        'Operamos como una práctica especializada dedicada (fee-for-service), nunca como una clínica masiva ni apresurada.',
      pillars: [
        {
          step: '01',
          title: 'Evaluación Diagnóstica Integral',
          body: 'Análisis personalizado 1-a-1 de la mordida, estética natural y longevidad estructural.',
        },
        {
          step: '02',
          title: 'Comparta sus Radiografías Recientes',
          body: 'Puede enviar sus radiografías recientes a Katrina antes de su visita para agilizar el diagnóstico.',
        },
        {
          step: '03',
          title: 'Plan y Presupuesto Transparente',
          body: 'Reciba una hoja de ruta clara y el desglose de honorarios antes de iniciar cualquier tratamiento.',
        },
      ],
    },
    stories: {
      eyebrow: '4.8 ★ en 47 Reseñas Verificadas de Google',
      heading: 'Historias Reales de Pacientes',
      subheading:
        'Resultados reales documentados en Google: desde 27 coronas hasta pacientes desde Nueva York.',
    },
    booking: {
      eyebrow: 'Suite 116 · South Miami',
      heading: 'Solicite su Evaluación Especializada',
      subheading:
        'Comuníquese con Katrina para coordinar una consulta personalizada con el Dr. Todd B. Barsky, DDS, FACP o el Dr. Jorge Fernandez-Abril, DDS.',
      formTitle: 'Solicitud de Consulta con Especialista',
      nameLabel: 'Nombre Completo',
      namePlaceholder: 'Su nombre completo',
      phoneLabel: 'Teléfono',
      phonePlaceholder: '(305) 555-0199',
      emailLabel: 'Correo Electrónico',
      emailPlaceholder: 'usted@ejemplo.com',
      interestLabel: 'Interés Clínico Principal',
      interests: [
        'Full-Mouth Restoration',
        'Dental Implants / Crowns',
        'Porcelain Veneers',
        'Invisalign / Cosmetic',
        'Sedation / General Care',
      ],
      xraysLabel:
        'Tengo radiografías dentales recientes que puedo compartir antes de mi cita',
      specialistLabel: 'Especialista / Consultor Preferido',
      specialists: [
        'Dr. Todd B. Barsky, FACP',
        'Dr. Jorge Abril, DDS',
        'Primer Disponible',
      ],
      dateLabel: 'Fecha Preferida',
      timeLabel: 'Hora de Consulta Ajustable',
      durationLabel: 'Duración de Consulta',
      durations: [
        { mins: 30, label: '30m Puntual' },
        { mins: 45, label: '45m Estándar' },
        { mins: 60, label: '60m Integral' },
      ],
      weekendWarning:
        'Suite 116 cierra sábados y domingos. Elija lunes a viernes.',
      nextWeekdayBtn: 'Elegir Próximo Día Hábil',
      fridayHoursHint: 'Viernes: 9:00 AM – 12:00 PM',
      weekdayHoursHint: 'Lun–Jue: 8:30 AM – 5:30 PM',
      morning: 'Mañana (8:30 AM – 12:00 PM)',
      afternoon: 'Tarde (1:00 PM – 5:30 PM)',
      submitBtn: 'Solicitar Evaluación',
      successTitle: 'Solicitud Recibida',
      successBody:
        'Gracias. Katrina y nuestro equipo en South Miami revisarán su solicitud y se comunicarán pronto.',
      resetBtn: 'Enviar Otra Solicitud',
    },
    dock: {
      reception: 'Recepción',
      suite: 'Suite Prostodóntica',
      lab: 'Laboratorio',
      consultation: 'Consultorio',
      pure3d: 'Ocultar UI / Tour 3D Puro',
      exit3d: 'Mostrar UI / Salir Tour 3D',
      orbitHint:
        'Tour 3D Puro · Desplace suave para recorrer salas · Doble toque / doble clic para acercar · Arrastre para mirar',
    },
  },
} as const;
