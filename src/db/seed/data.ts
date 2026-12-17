import cpnsSkdHotsBank from "./cpns-skd-hots.json";
import {
  BEHAVIOR_PRESETS,
  type AnswerKey,
  type AssessmentCategory,
  type AssessmentStatus,
  type BehaviorConfig,
  type InteractionType,
  type OrganizationBranding,
  type QuestionPayload,
  type ScoringConfig,
  type ScoringStrategy,
  type UiTheme,
} from "@/engine/schemas";

export interface SeedOrganization {
  id: string;
  slug: string;
  name: string;
  brandingJson: OrganizationBranding;
  plan: string;
  creditBalance: number;
}

export interface SeedUser {
  id: string;
  name: string;
  email: string;
  globalRole: string;
}

export interface SeedMembership {
  id: string;
  organizationId: string;
  userId: string;
  role: "owner" | "author" | "psychologist" | "proctor" | "participant";
}

export interface SeedSection {
  id: string;
  assessmentId: string;
  code: string;
  title: string;
  instructions: string;
  orderIndex: number;
  durationSeconds: number | null;
  passingThreshold: number | null;
}

export interface SeedQuestion {
  id: string;
  assessmentId: string;
  sectionId: string;
  orderIndex: number;
  interactionType: InteractionType;
  payload: QuestionPayload;
  answerKey: AnswerKey;
  explanationMd: string | null;
  metadata?: Record<string, unknown>;
}

export interface SeedAssessment {
  id: string;
  organizationId: string;
  slug: string;
  title: string;
  description: string;
  category: AssessmentCategory;
  status: AssessmentStatus;
  uiTheme: UiTheme;
  behaviorConfig: BehaviorConfig;
  scoringStrategy: ScoringStrategy;
  scoringConfig: ScoringConfig;
  isPublic: boolean;
  durationSeconds: number;
  priceIdr: number;
  reportPriceIdr: number;
  version: number;
}

export interface SeedAccessToken {
  id: string;
  organizationId: string;
  assessmentId: string;
  code: string;
  maxUses: number;
  usedCount: number;
  expiresAt: string;
}

export const SEED_ORGANIZATIONS: SeedOrganization[] = [
  {
    id: "org_platform",
    slug: "platform",
    name: "bacaaa",
    brandingJson: {
      primaryColor: "#0F766E",
      tagline: "Mesin Asesmen Dinamis Indonesia",
    },
    plan: "enterprise",
    creditBalance: 10000,
  },
  {
    id: "org_bimbel_nusantara",
    slug: "bimbel-nusantara",
    name: "Bimbel Nusantara CPNS",
    brandingJson: {
      primaryColor: "#0F4C81",
      tagline: "Simulasi CAT Terpadu & Pembinaan ASN",
    },
    plan: "b2b_pro",
    creditBalance: 500,
  },
];

export const SEED_USERS: SeedUser[] = [
  {
    id: "usr_raka_pratama",
    name: "Raka Pratama",
    email: "raka@bacaaa.id",
    globalRole: "admin",
  },
  {
    id: "usr_sari_wulandari",
    name: "Dr. Sari Wulandari, M.Psi.",
    email: "sari@bacaaa.id",
    globalRole: "psychologist",
  },
];

export const SEED_MEMBERSHIPS: SeedMembership[] = [
  {
    id: "mem_raka_platform",
    organizationId: "org_platform",
    userId: "usr_raka_pratama",
    role: "owner",
  },
  {
    id: "mem_raka_bimbel",
    organizationId: "org_bimbel_nusantara",
    userId: "usr_raka_pratama",
    role: "owner",
  },
  {
    id: "mem_sari_platform",
    organizationId: "org_platform",
    userId: "usr_sari_wulandari",
    role: "psychologist",
  },
];

export const SEED_ASSESSMENTS: SeedAssessment[] = [
  {
    id: "asm_cpns_skd_hots_2026",
    organizationId: "org_platform",
    slug: "tryout-cpns-skd-hots-kemenpanrb",
    title: "Tryout Akbar CPNS SKD HOTS KemenPANRB (30 Soal Penalaran)",
    description:
      "Paket soal penalaran HOTS orisinal mengacu kisi-kisi KemenPANRB meliputi TWK studi kasus kebangsaan & EYD V, TIU verbal-numerik terverifikasi, serta TKP dilema kerja ASN berbobot 1-5.",
    category: "cpns",
    status: "published",
    uiTheme: "formal",
    behaviorConfig: {
      ...BEHAVIOR_PRESETS.cpns,
      requireFullscreen: false,
      maxTabSwitches: 3,
    },
    scoringStrategy: "weighted_category",
    scoringConfig: {
      strategy: "weighted_category",
      requireAllSectionsPass: true,
      totalPassingScore: 113,
      sections: {
        TWK: { title: "Tes Wawasan Kebangsaan", passingThreshold: 35, maxScore: 50 },
        TIU: { title: "Tes Intelegensia Umum", passingThreshold: 40, maxScore: 50 },
        TKP: { title: "Tes Karakteristik Pribadi", passingThreshold: 38, maxScore: 50 },
      },
    },
    isPublic: true,
    durationSeconds: 2700,
    priceIdr: 0,
    reportPriceIdr: 29000,
    version: 1,
  },
  {
    id: "asm_cpns_skd_2026",
    organizationId: "org_platform",
    slug: "tryout-cpns-skd-nasional-batch-1",
    title: "Tryout CPNS SKD Nasional Batch 1",
    description:
      "Simulasi CAT standar BKN terdiri dari sub-tes TWK, TIU, dan TKP dengan ambang batas resmi, timer server ketat, serta analisis ranking nasional.",
    category: "cpns",
    status: "published",
    uiTheme: "formal",
    behaviorConfig: {
      ...BEHAVIOR_PRESETS.cpns,
      requireFullscreen: false,
      maxTabSwitches: 3,
    },
    scoringStrategy: "weighted_category",
    scoringConfig: {
      strategy: "weighted_category",
      requireAllSectionsPass: true,
      totalPassingScore: 44,
      sections: {
        TWK: { title: "Tes Wawasan Kebangsaan", passingThreshold: 15, maxScore: 20 },
        TIU: { title: "Tes Intelegensia Umum", passingThreshold: 15, maxScore: 20 },
        TKP: { title: "Tes Karakteristik Pribadi", passingThreshold: 14, maxScore: 20 },
      },
    },
    isPublic: true,
    durationSeconds: 1800,
    priceIdr: 0,
    reportPriceIdr: 25000,
    version: 1,
  },
  {
    id: "asm_disc_v1",
    organizationId: "org_platform",
    slug: "tes-kepribadian-disc-profesional",
    title: "Tes Kepribadian DISC Profesional",
    description:
      "Asesmen psikologi forced-choice untuk memetakan gaya kerja, kepemimpinan, dan pola komunikasi pada empat dimensi Dominance, Influence, Steadiness, dan Conscientiousness.",
    category: "psychology",
    status: "published",
    uiTheme: "minimal",
    behaviorConfig: BEHAVIOR_PRESETS.psychology,
    scoringStrategy: "dimension_matrix",
    scoringConfig: {
      strategy: "dimension_matrix",
      dimensions: ["D", "I", "S", "C"],
      dimensionLabels: {
        D: "Dominance (Tegas & Berorientasi Hasil)",
        I: "Influence (Persuasif & Komunikatif)",
        S: "Steadiness (Stabil & Kolaboratif)",
        C: "Conscientiousness (Teliti & Sistematis)",
      },
      minRawScore: -8,
      maxRawScore: 16,
      profiles: {
        D: {
          code: "D",
          label: "Decisive Driver",
          teaser:
            "Anda bergerak cepat, berani mengambil keputusan sulit, dan fokus menuntaskan target ambisius.",
          summary:
            "Profil Dominance menonjol pada ketegasan, kendali terhadap hasil, serta keberanian menghadapi tantangan baru. Anda efektif memimpin inisiatif berkecepatan tinggi namun perlu memberi ruang mendengarkan ritme tim.",
          strengths: [
            "Cepat mengurai kebuntuan dan menetapkan prioritas utama",
            "Nyaman mengambil tanggung jawab di situasi penuh tekanan",
            "Berorientasi pada dampak terukur dan penyelesaian konkret",
          ],
          growthAreas: [
            "Melatih kesabaran terhadap proses konsultasi yang bertahap",
            "Menyeimbangkan ketegasan dengan empati komunikasi interpersonal",
          ],
          recommendedRoles: ["Product Lead", "Operations Manager", "Founder / Project Director"],
        },
        I: {
          code: "I",
          label: "Catalyst Communicator",
          teaser:
            "Anda mudah membangun relasi baru, menghidupkan suasana tim, dan persuasif dalam menyampaikan ide.",
          summary:
            "Profil Influence unggul dalam energi sosial, optimisme, dan kemampuan menggerakkan orang lain menuju visi bersama. Anda paling produktif pada lingkungan kolaboratif yang dinamis.",
          strengths: [
            "Membangun kepercayaan cepat dengan lintas pemangku kepentingan",
            "Mampu menerjemahkan ide kompleks menjadi narasi yang menarik",
            "Menjaga semangat tim saat menghadapi perubahan",
          ],
          growthAreas: [
            "Menjaga konsistensi dokumentasi detail setelah fase ideasi",
            "Mengatur prioritas agar tidak terlalu banyak komitmen paralel",
          ],
          recommendedRoles: ["Partnership Lead", "People & Culture", "Account Strategist"],
        },
        S: {
          code: "S",
          label: "Steady Anchor",
          teaser:
            "Anda dapat diandalkan, menjaga harmoni tim, dan konsisten menuntaskan pekerjaan hingga tuntas.",
          summary:
            "Profil Steadiness membawa ketenangan, loyalitas, dan ritme kerja berkelanjutan. Rekan kerja melihat Anda sebagai penyeimbang yang sabar dan sangat suportif terhadap keberhasilan kolektif.",
          strengths: [
            "Pendengar aktif yang meredam konflik secara konstruktif",
            "Eksekusi stabil dengan tingkat keandalan tinggi jangka panjang",
            "Membangun rasa aman psikologis bagi anggota tim",
          ],
          growthAreas: [
            "Lebih tegas menyuarakan batasan dan kebutuhan pribadi",
            "Beradaptasi lebih cepat saat arah prioritas berubah mendadak",
          ],
          recommendedRoles: ["Customer Success Lead", "Operations Specialist", "Educator / Mentor"],
        },
        C: {
          code: "C",
          label: "Analytical Architect",
          teaser:
            "Anda mengutamakan akurasi, berpikir terstruktur, dan memastikan kualitas standar terpenuhi.",
          summary:
            "Profil Conscientiousness unggul dalam pemikiran analitis, ketelitian prosedur, dan verifikasi berbasis data. Anda menjadi penjaga mutu terbaik ketika keputusan memerlukan presisi tinggi.",
          strengths: [
            "Mendeteksi risiko dan celah logika sebelum eksekusi berjalan",
            "Menyusun standar kerja, dokumentasi, dan sistem yang rapi",
            "Mengambil keputusan objektif berbasis bukti dan data",
          ],
          growthAreas: [
            "Menghindari penundaan keputusan karena mengejar kesempurnaan mutlak",
            "Menyampaikan umpan balik kritis dengan nada yang lebih hangat",
          ],
          recommendedRoles: ["Systems Architect", "Quality & Risk Analyst", "Data / Financial Analyst"],
        },
      },
    },
    isPublic: true,
    durationSeconds: 900,
    priceIdr: 0,
    reportPriceIdr: 49000,
    version: 1,
  },
  {
    id: "asm_kraepelin_v1",
    organizationId: "org_platform",
    slug: "tes-ketelitian-kraepelin-kerja",
    title: "Tes Ketelitian & Ketahanan Kraepelin",
    description:
      "Uji kecepatan penjumlahan satuan berulang per kolom untuk mengukur kecepatan kerja, ketelitian, stabilitas emosi, dan tren daya tahan konsentrasi.",
    category: "psychology",
    status: "published",
    uiTheme: "minimal",
    behaviorConfig: {
      ...BEHAVIOR_PRESETS.psychology,
      strictTimer: true,
      allowBackNavigation: false,
      sectionLocked: true,
    },
    scoringStrategy: "speed_accuracy",
    scoringConfig: {
      strategy: "speed_accuracy",
      targetItemsPerColumn: 8,
      highAccuracyThreshold: 0.9,
    },
    isPublic: true,
    durationSeconds: 300,
    priceIdr: 0,
    reportPriceIdr: 39000,
    version: 1,
  },
  {
    id: "asm_kids_calistung_v1",
    organizationId: "org_platform",
    slug: "tes-kesiapan-calistung-usia-5-6",
    title: "Asesmen Kesiapan Calistung (Usia 5-6 Tahun)",
    description:
      "Observasi interaktif ramah tablet untuk literasi awal, numerasi dasar, dan pencocokan visual anak lengkap dengan panduan stimulasi positif bagi orang tua.",
    category: "kids",
    status: "published",
    uiTheme: "playful",
    behaviorConfig: BEHAVIOR_PRESETS.kids,
    scoringStrategy: "rubric_developmental",
    scoringConfig: {
      strategy: "rubric_developmental",
      domains: {
        literasi_awal: {
          title: "Literasi Awal & Pengenalan Bunyi",
          stimulationTips: [
            "Bacakan buku cerita bergambar 15 menit setiap malam sambil menunjuk suku kata awal.",
            "Ajak anak bermain tebak benda di rumah yang diawali huruf tertentu.",
          ],
        },
        numerasi_awal: {
          title: "Numerasi Dasar & Berhitung Benda",
          stimulationTips: [
            "Libatkan anak menghitung buah, sendok, atau balok mainan saat beraktivitas harian.",
            "Gunakan permainan mengelompokkan benda berdasarkan jumlah dan ukuran.",
          ],
        },
        motorik_visual: {
          title: "Kognitif Visual & Pengelompokan",
          stimulationTips: [
            "Latih permainan mencocokkan kartu warna, bentuk geometri, dan puzzle 12 keping.",
            "Dorong aktivitas menggunting pola sederhana dan menempel kolase bersama orang tua.",
          ],
        },
      },
      bands: [
        {
          code: "perlu_stimulasi",
          label: "Perlu Stimulasi Bertahap",
          minRatio: 0,
          maxRatio: 0.49,
          description:
            "Anak sedang mengenal konsep dasar. Pendampingan bermain singkat dan rutin akan mempercepat kemandiriannya.",
        },
        {
          code: "mulai_berkembang",
          label: "Mulai Berkembang Baik",
          minRatio: 0.5,
          maxRatio: 0.79,
          description:
            "Anak sudah memahami sebagian besar pola dasar dan menunjukkan rasa ingin tahu yang sehat.",
        },
        {
          code: "sesuai_harapan",
          label: "Berkembang Sesuai Harapan",
          minRatio: 0.8,
          maxRatio: 1,
          description:
            "Anak menunjukkan kesiapan sangat baik pada literasi, numerasi awal, dan pencocokan visual.",
        },
      ],
    },
    isPublic: true,
    durationSeconds: 1800,
    priceIdr: 0,
    reportPriceIdr: 35000,
    version: 1,
  },
];

export const SEED_SECTIONS: SeedSection[] = [
  // CPNS HOTS 30 Soal
  {
    id: "sec_hots_twk",
    assessmentId: "asm_cpns_skd_hots_2026",
    code: "TWK",
    title: "Tes Wawasan Kebangsaan (HOTS)",
    instructions:
      "Studi kasus nasionalisme, integritas, bela negara, pilar negara, dan bahasa negara (benar = 5, salah/kosong = 0).",
    orderIndex: 1,
    durationSeconds: null,
    passingThreshold: 35,
  },
  {
    id: "sec_hots_tiu",
    assessmentId: "asm_cpns_skd_hots_2026",
    code: "TIU",
    title: "Tes Intelegensia Umum (Verbal & Numerik)",
    instructions:
      "Penalaran verbal (analogi, silogisme, analitis) dan kuantitatif numerik (benar = 5, salah/kosong = 0).",
    orderIndex: 2,
    durationSeconds: null,
    passingThreshold: 40,
  },
  {
    id: "sec_hots_tkp",
    assessmentId: "asm_cpns_skd_hots_2026",
    code: "TKP",
    title: "Tes Karakteristik Pribadi (Dilema ASN)",
    instructions:
      "Setiap opsi memiliki gradasi bobot unik 1 hingga 5 poin sesuai standar pelayanan dan profesionalisme ASN.",
    orderIndex: 3,
    durationSeconds: null,
    passingThreshold: 38,
  },
  // CPNS
  {
    id: "sec_cpns_twk",
    assessmentId: "asm_cpns_skd_2026",
    code: "TWK",
    title: "Tes Wawasan Kebangsaan",
    instructions: "Setiap jawaban benar bernilai 5 poin, salah atau kosong bernilai 0 poin.",
    orderIndex: 1,
    durationSeconds: null,
    passingThreshold: 15,
  },
  {
    id: "sec_cpns_tiu",
    assessmentId: "asm_cpns_skd_2026",
    code: "TIU",
    title: "Tes Intelegensia Umum",
    instructions: "Ukur kemampuan verbal, numerik, dan penalaran logis Anda.",
    orderIndex: 2,
    durationSeconds: null,
    passingThreshold: 15,
  },
  {
    id: "sec_cpns_tkp",
    assessmentId: "asm_cpns_skd_2026",
    code: "TKP",
    title: "Tes Karakteristik Pribadi",
    instructions: "Setiap opsi memiliki bobot 1 hingga 5 poin. Tidak ada jawaban bernilai nol jika terisi.",
    orderIndex: 3,
    durationSeconds: null,
    passingThreshold: 14,
  },
  // DISC
  {
    id: "sec_disc_main",
    assessmentId: "asm_disc_v1",
    code: "DISC_MAIN",
    title: "Pemetaan Gaya Perilaku DISC",
    instructions:
      "Pada setiap nomor, pilih satu pernyataan yang PALING menggambarkan diri Anda (M) dan satu yang PALING TIDAK menggambarkan diri Anda (L).",
    orderIndex: 1,
    durationSeconds: null,
    passingThreshold: null,
  },
  // Kraepelin
  {
    id: "sec_kraepelin_cols",
    assessmentId: "asm_kraepelin_v1",
    code: "KRAEPELIN",
    title: "Kolom Penjumlahan Cepat",
    instructions:
      "Jumlahkan setiap pasangan angka berdekatan dan ketik hanya DIGIT SATUAN (contoh: 7 + 8 = 15, ketik 5).",
    orderIndex: 1,
    durationSeconds: null,
    passingThreshold: null,
  },
  // Kids
  {
    id: "sec_kids_literasi",
    assessmentId: "asm_kids_calistung_v1",
    code: "LITERASI",
    title: "Petualangan Huruf & Kata",
    instructions: "Dengarkan atau baca petunjuk bersama anak, lalu ketuk gambar yang paling cocok.",
    orderIndex: 1,
    durationSeconds: null,
    passingThreshold: null,
  },
  {
    id: "sec_kids_numerasi",
    assessmentId: "asm_kids_calistung_v1",
    code: "NUMERASI",
    title: "Bermain Angka",
    instructions: "Hitung bersama anak dengan santai tanpa terburu-buru.",
    orderIndex: 2,
    durationSeconds: null,
    passingThreshold: null,
  },
  {
    id: "sec_kids_motorik",
    assessmentId: "asm_kids_calistung_v1",
    code: "MOTORIK",
    title: "Pasangkan Gambar",
    instructions: "Ketuk kartu di sebelah kiri lalu ketuk pasangannya di sebelah kanan.",
    orderIndex: 3,
    durationSeconds: null,
    passingThreshold: null,
  },
];

function computeAdjacentSums(digits: number[]): number[] {
  const sums: number[] = [];
  for (let i = 0; i < digits.length - 1; i++) {
    sums.push((digits[i]! + digits[i + 1]!) % 10);
  }
  return sums;
}

const KRAEPELIN_COLUMNS: number[][] = [
  [3, 8, 5, 7, 4, 9, 2, 6, 7],
  [6, 4, 9, 3, 8, 5, 7, 2, 6],
  [7, 5, 6, 8, 2, 9, 4, 3, 8],
  [4, 9, 7, 6, 5, 3, 8, 7, 4],
  [8, 6, 4, 9, 7, 5, 3, 8, 5],
];

const HOTS_SECTION_ID_MAP: Record<string, string> = {
  TWK: "sec_hots_twk",
  TIU: "sec_hots_tiu",
  TKP: "sec_hots_tkp",
};

const HOTS_CPNS_SEED_QUESTIONS: SeedQuestion[] = cpnsSkdHotsBank.questions.map(
  (q) => ({
    id: `q_hots_${q.sectionCode.toLowerCase()}_${String(q.orderIndex).padStart(2, "0")}`,
    assessmentId: "asm_cpns_skd_hots_2026",
    sectionId: HOTS_SECTION_ID_MAP[q.sectionCode] ?? "sec_hots_twk",
    orderIndex: q.orderIndex,
    interactionType: q.interactionType as InteractionType,
    payload: q.payload as QuestionPayload,
    answerKey: q.answerKey as AnswerKey,
    explanationMd: q.explanationMd,
    metadata: q.metadata,
  })
);

export const SEED_QUESTIONS: SeedQuestion[] = [
  ...HOTS_CPNS_SEED_QUESTIONS,
  // ================= CPNS TWK (4 soal) =================
  {
    id: "q_twk_001",
    assessmentId: "asm_cpns_skd_2026",
    sectionId: "sec_cpns_twk",
    orderIndex: 1,
    interactionType: "single_choice",
    payload: {
      prompt:
        "Pasal dalam UUD Negara Republik Indonesia Tahun 1945 yang menegaskan bahwa Negara Indonesia adalah negara hukum tercantum pada...",
      options: [
        { id: "a", text: "Pasal 1 ayat (1)" },
        { id: "b", text: "Pasal 1 ayat (2)" },
        { id: "c", text: "Pasal 1 ayat (3)" },
        { id: "d", text: "Pasal 2 ayat (1)" },
        { id: "e", text: "Pasal 27 ayat (1)" },
      ],
    },
    answerKey: {
      type: "exact_option",
      correctOptionId: "c",
      correctScore: 5,
      wrongScore: 0,
      emptyScore: 0,
    },
    explanationMd:
      "Pasal 1 ayat (3) UUD NRI 1945 hasil amandemen ketiga secara eksplisit menyatakan bahwa 'Negara Indonesia adalah negara hukum'.",
  },
  {
    id: "q_twk_002",
    assessmentId: "asm_cpns_skd_2026",
    sectionId: "sec_cpns_twk",
    orderIndex: 2,
    interactionType: "single_choice",
    payload: {
      prompt:
        "Nilai dasar bela negara yang tercermin ketika seorang ASN menjaga integritas anggaran publik dan menolak gratifikasi adalah...",
      options: [
        { id: "a", text: "Cinta tanah air melalui pelestarian budaya lokal" },
        { id: "b", text: "Sadar berbangsa dan bernegara serta setia pada Pancasila" },
        { id: "c", text: "Kemampuan awal bela negara secara fisik" },
        { id: "d", text: "Rela berkorban demi kepentingan kelompok" },
        { id: "e", text: "Netralitas administratif terbatas" },
      ],
    },
    answerKey: {
      type: "exact_option",
      correctOptionId: "b",
      correctScore: 5,
      wrongScore: 0,
      emptyScore: 0,
    },
    explanationMd:
      "Menolak gratifikasi dan menjaga transparansi anggaran merupakan perwujudan kesadaran berbangsa, taat hukum, dan pengamalan sila ke-2 serta ke-5 Pancasila.",
  },
  {
    id: "q_twk_003",
    assessmentId: "asm_cpns_skd_2026",
    sectionId: "sec_cpns_twk",
    orderIndex: 3,
    interactionType: "single_choice",
    payload: {
      prompt:
        "Kalimat berikut yang seluruh penulisannya sesuai dengan Ejaan Yang Disempurnakan (EYD) V adalah...",
      options: [
        { id: "a", text: "Analisa resiko proyek itu diserahkan kepada sekertaris dinas." },
        { id: "b", text: "Analisis risiko proyek itu diserahkan kepada sekretaris dinas." },
        { id: "c", text: "Analisis resiko proyek itu di serahkan kepada sekretaris dinas." },
        { id: "d", text: "Analisa risiko proyek itu diserahkan ke pada sekretaris dinas." },
        { id: "e", text: "Analisis risiko proyek itu di serahkan kepada sekertaris dinas." },
      ],
    },
    answerKey: {
      type: "exact_option",
      correctOptionId: "b",
      correctScore: 5,
      wrongScore: 0,
      emptyScore: 0,
    },
    explanationMd:
      "Bentuk baku KBBI adalah 'analisis', 'risiko', 'diserahkan' (imbuhan di- dirangkai), dan 'sekretaris'.",
  },
  {
    id: "q_twk_004",
    assessmentId: "asm_cpns_skd_2026",
    sectionId: "sec_cpns_twk",
    orderIndex: 4,
    interactionType: "single_choice",
    payload: {
      prompt:
        "Lembaga negara yang berwenang memutus perselisihan tentang hasil pemilihan umum di Indonesia adalah...",
      options: [
        { id: "a", text: "Mahkamah Agung" },
        { id: "b", text: "Komisi Yudisial" },
        { id: "c", text: "Dewan Perwakilan Rakyat" },
        { id: "d", text: "Mahkamah Konstitusi" },
        { id: "e", text: "Badan Pengawas Pemilu" },
      ],
    },
    answerKey: {
      type: "exact_option",
      correctOptionId: "d",
      correctScore: 5,
      wrongScore: 0,
      emptyScore: 0,
    },
    explanationMd:
      "Berdasarkan Pasal 24C ayat (1) UUD NRI 1945, Mahkamah Konstitusi berwenang memutus perselisihan tentang hasil pemilihan umum pada tingkat pertama dan terakhir.",
  },

  // ================= CPNS TIU (4 soal) =================
  {
    id: "q_tiu_001",
    assessmentId: "asm_cpns_skd_2026",
    sectionId: "sec_cpns_tiu",
    orderIndex: 5,
    interactionType: "single_choice",
    payload: {
      prompt: "Lanjutkan deret angka berikut: 4, 7, 13, 25, 49, ...",
      options: [
        { id: "a", text: "85" },
        { id: "b", text: "91" },
        { id: "c", text: "97" },
        { id: "d", text: "98" },
        { id: "e", text: "101" },
      ],
    },
    answerKey: {
      type: "exact_option",
      correctOptionId: "c",
      correctScore: 5,
      wrongScore: 0,
      emptyScore: 0,
    },
    explanationMd:
      "Selisih antar suku berlipat ganda: +3, +6, +12, +24, sehingga suku berikutnya 49 + 48 = 97 (atau pola 2n - 1).",
  },
  {
    id: "q_tiu_002",
    assessmentId: "asm_cpns_skd_2026",
    sectionId: "sec_cpns_tiu",
    orderIndex: 6,
    interactionType: "single_choice",
    payload: {
      prompt:
        "Semua peserta yang lulus tahap administrasi wajib mengikuti tes CAT. Sebagian pelamar dari Kabupaten A tidak mengikuti tes CAT. Kesimpulan yang paling tepat adalah...",
      options: [
        { id: "a", text: "Semua pelamar dari Kabupaten A tidak lulus tahap administrasi." },
        { id: "b", text: "Sebagian pelamar dari Kabupaten A tidak lulus tahap administrasi." },
        { id: "c", text: "Semua peserta tes CAT berasal dari Kabupaten A." },
        { id: "d", text: "Sebagian peserta yang lulus administrasi tidak ikut tes CAT." },
        { id: "e", text: "Tidak ada pelamar dari Kabupaten A yang ikut tes CAT." },
      ],
    },
    answerKey: {
      type: "exact_option",
      correctOptionId: "b",
      correctScore: 5,
      wrongScore: 0,
      emptyScore: 0,
    },
    explanationMd:
      "Dengan modus tollens: jika lulus administrasi -> wajib ikut CAT. Karena sebagian pelamar Kabupaten A tidak ikut CAT, maka sebagian pelamar tersebut pasti tidak lulus tahap administrasi.",
  },
  {
    id: "q_tiu_003",
    assessmentId: "asm_cpns_skd_2026",
    sectionId: "sec_cpns_tiu",
    orderIndex: 7,
    interactionType: "single_choice",
    payload: {
      prompt:
        "Sebuah tim beranggotakan 6 analis dapat memverifikasi 180 berkas dalam 4 jam. Jika ditambahkan 3 analis dengan kecepatan kerja sama, berapa berkas yang dapat diverifikasi dalam 6 jam?",
      options: [
        { id: "a", text: "320 berkas" },
        { id: "b", text: "360 berkas" },
        { id: "c", text: "405 berkas" },
        { id: "d", text: "420 berkas" },
        { id: "e", text: "450 berkas" },
      ],
    },
    answerKey: {
      type: "exact_option",
      correctOptionId: "c",
      correctScore: 5,
      wrongScore: 0,
      emptyScore: 0,
    },
    explanationMd:
      "Kecepatan 1 analis = 180 / (6 x 4) = 7,5 berkas/jam. Dengan 9 analis selama 6 jam: 9 x 6 x 7,5 = 405 berkas.",
  },
  {
    id: "q_tiu_004",
    assessmentId: "asm_cpns_skd_2026",
    sectionId: "sec_cpns_tiu",
    orderIndex: 8,
    interactionType: "single_choice",
    payload: {
      prompt: "ARSITEK : DENAH = KOMPONIS : ...",
      options: [
        { id: "a", text: "Panggung" },
        { id: "b", text: "Partitur" },
        { id: "c", text: "Orkestra" },
        { id: "d", text: "Instrumen" },
        { id: "e", text: "Konser" },
      ],
    },
    answerKey: {
      type: "exact_option",
      correctOptionId: "b",
      correctScore: 5,
      wrongScore: 0,
      emptyScore: 0,
    },
    explanationMd:
      "Hubungan profesi dan rancangan tertulis yang dihasilkan: Arsitek merancang denah, sedangkan komponis menulis partitur.",
  },

  // ================= CPNS TKP (4 soal berbobot 1-5) =================
  {
    id: "q_tkp_001",
    assessmentId: "asm_cpns_skd_2026",
    sectionId: "sec_cpns_tkp",
    orderIndex: 9,
    interactionType: "weighted_choice",
    payload: {
      prompt:
        "Antrean layanan kependudukan di loket Anda sedang sangat panjang, sementara sistem verifikasi digital tiba-tiba melambat. Seorang warga lansia mengeluh karena sudah menunggu lama. Tindakan Anda adalah...",
      options: [
        {
          id: "a",
          text: "Menjelaskan kondisi sistem secara tenang, mengarahkan warga lansia ke kursi prioritas, dan menginformasikan estimasi layanan sambil berkoordinasi dengan tim TI.",
        },
        {
          id: "b",
          text: "Meminta warga tersebut bersabar karena semua orang di ruangan juga menunggu.",
        },
        {
          id: "c",
          text: "Menutup loket sementara sampai jaringan benar-benar normal tanpa memberi pengumuman.",
        },
        {
          id: "d",
          text: "Mencatat berkas warga lansia terlebih dahulu agar dapat diproses segera saat jaringan pulih.",
        },
        {
          id: "e",
          text: "Menyarankan warga pulang dan datang lagi keesokan harinya.",
        },
      ],
    },
    answerKey: {
      type: "weighted_options",
      weights: { a: 5, d: 4, b: 3, e: 2, c: 1 },
    },
    explanationMd:
      "Aspek Pelayanan Publik: Opsi A (poin 5) menggabungkan empati bagi kelompok rentan, komunikasi transparan, serta solusi operasional aktif dengan tim TI.",
  },
  {
    id: "q_tkp_002",
    assessmentId: "asm_cpns_skd_2026",
    sectionId: "sec_cpns_tkp",
    orderIndex: 10,
    interactionType: "weighted_choice",
    payload: {
      prompt:
        "Instansi Anda memperkenalkan aplikasi pelaporan kinerja baru berbasis cloud, namun dua rekan senior merasa kesulitan mengoperasikannya sehingga menghambat jadwal laporan tim. Sikap Anda adalah...",
      options: [
        {
          id: "a",
          text: "Menyelesaikan bagian saya sendiri agar tidak ikut terlambat.",
        },
        {
          id: "b",
          text: "Mengajukan diri membuat panduan ringkas bergambar dan meluangkan waktu mendampingi rekan senior berlatih langsung.",
        },
        {
          id: "c",
          text: "Mengambil alih seluruh pengisian data mereka setiap minggu agar cepat selesai.",
        },
        {
          id: "d",
          text: "Melaporkan langsung ke pimpinan bahwa mereka menghambat kinerja tim.",
        },
        {
          id: "e",
          text: "Mengirimkan tautan video tutorial panjang dari internet agar dipelajari sendiri.",
        },
      ],
    },
    answerKey: {
      type: "weighted_options",
      weights: { b: 5, e: 4, c: 3, a: 2, d: 1 },
    },
    explanationMd:
      "Aspek TIK & Jejaring Kerja: Opsi B (poin 5) memberdayakan rekan kerja secara berkelanjutan sekaligus memastikan target tim tercapai.",
  },
  {
    id: "q_tkp_003",
    assessmentId: "asm_cpns_skd_2026",
    sectionId: "sec_cpns_tkp",
    orderIndex: 11,
    interactionType: "weighted_choice",
    payload: {
      prompt:
        "Dalam rapat lintas bidang, usulan program Anda dikritik cukup tajam oleh rekan dari divisi lain karena dinilai terlalu mahal. Respons Anda adalah...",
      options: [
        {
          id: "a",
          text: "Mempertahankan rancangan awal tanpa perubahan karena sudah disusun lama.",
        },
        {
          id: "b",
          text: "Mencatat poin efisiensi yang disampaikan, memaparkan data manfaat program, dan mengajak menyusun simulasi anggaran bersama.",
        },
        {
          id: "c",
          text: "Langsung menarik seluruh usulan agar perdebatan tidak berlanjut.",
        },
        {
          id: "d",
          text: "Mendengarkan kritik tersebut namun tetap berharap pimpinan memilih usulan saya.",
        },
        {
          id: "e",
          text: "Membalas dengan menyoroti kelemahan program dari divisi rekan tersebut.",
        },
      ],
    },
    answerKey: {
      type: "weighted_options",
      weights: { b: 5, d: 4, c: 3, a: 2, e: 1 },
    },
    explanationMd:
      "Aspek Profesionalisme & Kolaborasi: Opsi B (poin 5) menunjukkan keterbukaan berbasis data dan semangat mencari solusi terbaik bagi organisasi.",
  },
  {
    id: "q_tkp_004",
    assessmentId: "asm_cpns_skd_2026",
    sectionId: "sec_cpns_tkp",
    orderIndex: 12,
    interactionType: "weighted_choice",
    payload: {
      prompt:
        "Anda baru dipindahtugaskan ke daerah dengan latar belakang adat istiadat dan bahasa daerah yang sangat berbeda dari asal Anda. Langkah pertama Anda untuk beradaptasi adalah...",
      options: [
        {
          id: "a",
          text: "Menjaga jarak sebatas urusan formal kantor agar terhindar dari salah paham.",
        },
        {
          id: "b",
          text: "Mempelajari tata krama setempat, menyapa warga sekitar dengan ramah, dan berkolaborasi dengan tokoh lokal dalam pelayanan.",
        },
        {
          id: "c",
          text: "Menunggu rekan kerja lokal mengajak berbicara terlebih dahulu.",
        },
        {
          id: "d",
          text: "Mengajukan mutasi kembali ke kota asal setelah masa percobaan.",
        },
        {
          id: "e",
          text: "Hanya bergaul dengan sesama perantau yang satu bahasa daerah.",
        },
      ],
    },
    answerKey: {
      type: "weighted_options",
      weights: { b: 5, c: 4, a: 3, e: 2, d: 1 },
    },
    explanationMd:
      "Aspek Sosial Budaya: Opsi B (poin 5) memperlihatkan inisiatif inklusif, penghormatan keberagaman, dan dukungan langsung terhadap efektivitas tugas.",
  },

  // ================= PSIKOLOGI DISC (8 soal forced_choice) =================
  ...[
    {
      id: "q_disc_001",
      orderIndex: 1,
      options: [
        { id: "a", text: "Cepat mengambil keputusan saat situasi mendesak" },
        { id: "b", text: "Mudah mencairkan suasana dengan orang baru" },
        { id: "c", text: "Sabar mendengarkan keluhan rekan satu tim" },
        { id: "d", text: "Teliti memeriksa ulang angka dan dokumen" },
      ],
    },
    {
      id: "q_disc_002",
      orderIndex: 2,
      options: [
        { id: "a", text: "Tertantang ketika diberi target yang tinggi" },
        { id: "b", text: "Antusias membagikan gagasan di depan banyak orang" },
        { id: "c", text: "Nyaman bekerja dengan ritme yang teratur dan jelas" },
        { id: "d", text: "Mengutamakan standar kualitas dan aturan baku" },
      ],
    },
    {
      id: "q_disc_003",
      orderIndex: 3,
      options: [
        { id: "a", text: "Berani menyuarakan pendapat berbeda secara langsung" },
        { id: "b", text: "Optimis melihat sisi positif dalam setiap perubahan" },
        { id: "c", text: "Setia mendukung kesepakatan tim hingga tuntas" },
        { id: "d", text: "Menganalisis risiko secara logis sebelum bertindak" },
      ],
    },
    {
      id: "q_disc_004",
      orderIndex: 4,
      options: [
        { id: "a", text: "Fokus pada hasil akhir dibanding proses berbelit" },
        { id: "b", text: "Senang berkolaborasi dalam diskusi kreatif" },
        { id: "c", text: "Tenang dan tidak mudah terpancing emosi" },
        { id: "d", text: "Rapi dalam mendokumentasikan setiap langkah kerja" },
      ],
    },
    {
      id: "q_disc_005",
      orderIndex: 5,
      options: [
        { id: "a", text: "Mengambil inisiatif memimpin saat belum ada komando" },
        { id: "b", text: "Persuasif meyakinkan orang lain terhadap suatu ide" },
        { id: "c", text: "Konsisten menyelesaikan tugas rutin tanpa mengeluh" },
        { id: "d", text: "Kritis terhadap ketidakkonsistenan data" },
      ],
    },
    {
      id: "q_disc_006",
      orderIndex: 6,
      options: [
        { id: "a", text: "Menyukai kompetisi sehat untuk memacu prestasi" },
        { id: "b", text: "Ekspresif dan hangat saat memberi apresiasi" },
        { id: "c", text: "Menghindari konflik terbuka demi harmoni kelompok" },
        { id: "d", text: "Bekerja sistematis mengikuti kerangka terukur" },
      ],
    },
    {
      id: "q_disc_007",
      orderIndex: 7,
      options: [
        { id: "a", text: "Tegas memotong pembahasan yang keluar topik" },
        { id: "b", text: "Cepat akrab dengan klien atau mitra kerja baru" },
        { id: "c", text: "Dapat diandalkan saat rekan membutuhkan bantuan" },
        { id: "d", text: "Memastikan seluruh detail teknis bebas kesalahan" },
      ],
    },
    {
      id: "q_disc_008",
      orderIndex: 8,
      options: [
        { id: "a", text: "Mandiri dan percaya diri menentukan arah kerja" },
        { id: "b", text: "Menginspirasi tim dengan cerita dan energi positif" },
        { id: "c", text: "Menjaga stabilitas lingkungan kerja tetap kondusif" },
        { id: "d", text: "Objektif dan berhati-hati sebelum menyetujui usulan" },
      ],
    },
  ].map<SeedQuestion>((item) => ({
    id: item.id,
    assessmentId: "asm_disc_v1",
    sectionId: "sec_disc_main",
    orderIndex: item.orderIndex,
    interactionType: "forced_choice",
    payload: {
      prompt:
        "Pilih satu pernyataan yang PALING menggambarkan diri Anda (M) dan satu pernyataan yang PALING TIDAK menggambarkan diri Anda (L):",
      options: item.options,
    },
    answerKey: {
      type: "dimension_weights",
      mostWeights: {
        a: { D: 2 },
        b: { I: 2 },
        c: { S: 2 },
        d: { C: 2 },
      },
      leastWeights: {
        a: { D: -1 },
        b: { I: -1 },
        c: { S: -1 },
        d: { C: -1 },
      },
    },
    explanationMd: null,
  })),

  // ================= KRAEPELIN (5 kolom speed_grid) =================
  ...KRAEPELIN_COLUMNS.map<SeedQuestion>((digits, idx) => ({
    id: `q_kraepelin_col_0${idx + 1}`,
    assessmentId: "asm_kraepelin_v1",
    sectionId: "sec_kraepelin_cols",
    orderIndex: idx + 1,
    interactionType: "speed_grid",
    payload: {
      prompt: `Kolom ${idx + 1} dari ${KRAEPELIN_COLUMNS.length}: Jumlahkan setiap dua angka berdekatan dan masukkan digit satuannya.`,
      instruction: "Gunakan tombol angka 0-9 pada keyboard atau layar untuk input cepat.",
      columnIndex: idx + 1,
      digits,
      columnDurationSeconds: 25,
    },
    answerKey: {
      type: "speed_column",
      expectedSums: computeAdjacentSums(digits),
    },
    explanationMd: null,
  })),

  // ================= TES ANAK CALISTUNG (6 soal playful) =================
  {
    id: "q_kids_lit_01",
    assessmentId: "asm_kids_calistung_v1",
    sectionId: "sec_kids_literasi",
    orderIndex: 1,
    interactionType: "audio_visual_choice",
    payload: {
      prompt: "Kata mana yang dimulai dengan huruf A?",
      instruction: "Tekan tombol dengarkan suara, lalu ketuk kartu jawaban yang benar.",
      positiveReinforcement: "Hebat sekali! Apel memang dimulai dari huruf A.",
      options: [
        { id: "a", text: "Apel Merah", accentColor: "#FDEBEC" },
        { id: "b", text: "Bola Biru", accentColor: "#E1F3FE" },
        { id: "c", text: "Kucing Lucu", accentColor: "#FBF3DB" },
      ],
    },
    answerKey: {
      type: "developmental_rubric",
      domain: "literasi_awal",
      correctOptionId: "a",
      maxPoints: 1,
    },
    explanationMd: "Menguji pengenalan fonem awal huruf vokal A pada kata sehari-hari.",
  },
  {
    id: "q_kids_lit_02",
    assessmentId: "asm_kids_calistung_v1",
    sectionId: "sec_kids_literasi",
    orderIndex: 2,
    interactionType: "audio_visual_choice",
    payload: {
      prompt: "Susun bunyi: BU + KU dibaca menjadi apa?",
      instruction: "Ucapkan pelan bersama anak: BU... KU...",
      positiveReinforcement: "Pintar! BU dan KU digabung menjadi BUKU.",
      options: [
        { id: "a", text: "BOLA", accentColor: "#E1F3FE" },
        { id: "b", text: "BUKU", accentColor: "#EDF3EC" },
        { id: "c", text: "BATU", accentColor: "#FBF3DB" },
      ],
    },
    answerKey: {
      type: "developmental_rubric",
      domain: "literasi_awal",
      correctOptionId: "b",
      maxPoints: 1,
    },
    explanationMd: "Menguji kemampuan menggabungkan dua suku kata terbuka sederhana.",
  },
  {
    id: "q_kids_num_01",
    assessmentId: "asm_kids_calistung_v1",
    sectionId: "sec_kids_numerasi",
    orderIndex: 3,
    interactionType: "audio_visual_choice",
    payload: {
      prompt: "Di keranjang ada 3 jeruk. Ibu menambah 2 jeruk lagi. Sekarang ada berapa jeruk semuanya?",
      instruction: "Ajak anak menghitung memakai jari tangannya.",
      positiveReinforcement: "Keren! 3 ditambah 2 sama dengan 5 jeruk.",
      options: [
        { id: "a", text: "4 Jeruk", accentColor: "#FBF3DB" },
        { id: "b", text: "5 Jeruk", accentColor: "#EDF3EC" },
        { id: "c", text: "6 Jeruk", accentColor: "#E1F3FE" },
      ],
    },
    answerKey: {
      type: "developmental_rubric",
      domain: "numerasi_awal",
      correctOptionId: "b",
      maxPoints: 1,
    },
    explanationMd: "Menguji konsep penjumlahan konkret bilangan di bawah 10.",
  },
  {
    id: "q_kids_num_02",
    assessmentId: "asm_kids_calistung_v1",
    sectionId: "sec_kids_numerasi",
    orderIndex: 4,
    interactionType: "audio_visual_choice",
    payload: {
      prompt: "Angka mana yang paling besar nilainya?",
      instruction: "Bandingkan ketiga angka berikut bersama anak.",
      positiveReinforcement: "Bagus sekali! Angka 9 lebih besar dari 4 dan 7.",
      options: [
        { id: "a", text: "4", accentColor: "#E1F3FE" },
        { id: "b", text: "7", accentColor: "#FBF3DB" },
        { id: "c", text: "9", accentColor: "#EDF3EC" },
      ],
    },
    answerKey: {
      type: "developmental_rubric",
      domain: "numerasi_awal",
      correctOptionId: "c",
      maxPoints: 1,
    },
    explanationMd: "Menguji pemahaman urutan dan perbandingan besaran bilangan 1-10.",
  },
  {
    id: "q_kids_mot_01",
    assessmentId: "asm_kids_calistung_v1",
    sectionId: "sec_kids_motorik",
    orderIndex: 5,
    interactionType: "drag_drop",
    payload: {
      prompt: "Pasangkan nama benda dengan huruf awalnya!",
      instruction: "Ketuk kartu benda lalu ketuk kotak huruf yang sesuai.",
      positiveReinforcement: "Luar biasa! Kamu berhasil memasangkan huruf awalnya.",
      dragItems: [
        { id: "item_apel", label: "Apel" },
        { id: "item_bola", label: "Bola" },
        { id: "item_cangkir", label: "Cangkir" },
      ],
      dropTargets: [
        { id: "target_a", label: "Huruf A" },
        { id: "target_b", label: "Huruf B" },
        { id: "target_c", label: "Huruf C" },
      ],
    },
    answerKey: {
      type: "developmental_rubric",
      domain: "motorik_visual",
      expectedPairs: [
        { itemId: "item_apel", targetId: "target_a" },
        { itemId: "item_bola", targetId: "target_b" },
        { itemId: "item_cangkir", targetId: "target_c" },
      ],
      maxPoints: 3,
    },
    explanationMd: "Menguji asosiasi visual huruf awal dengan objek sehari-hari.",
  },
  {
    id: "q_kids_mot_02",
    assessmentId: "asm_kids_calistung_v1",
    sectionId: "sec_kids_motorik",
    orderIndex: 6,
    interactionType: "drag_drop",
    payload: {
      prompt: "Pasangkan bentuk bangun dengan jumlah sisinya!",
      instruction: "Cocokkan bentuk di kiri dengan pasangan di kanan.",
      positiveReinforcement: "Mantap! Pengenalan bentuk dan hitungannya sangat baik.",
      dragItems: [
        { id: "item_segitiga", label: "Segitiga" },
        { id: "item_persegi", label: "Persegi" },
      ],
      dropTargets: [
        { id: "target_3", label: "3 Sisi" },
        { id: "target_4", label: "4 Sisi" },
      ],
    },
    answerKey: {
      type: "developmental_rubric",
      domain: "motorik_visual",
      expectedPairs: [
        { itemId: "item_segitiga", targetId: "target_3" },
        { itemId: "item_persegi", targetId: "target_4" },
      ],
      maxPoints: 2,
    },
    explanationMd: "Menguji pengenalan bentuk geometri dasar dan korespondensi jumlah sisi.",
  },
];

export const SEED_ACCESS_TOKENS: SeedAccessToken[] = [
  {
    id: "tok_bimbel_cpns_01",
    organizationId: "org_bimbel_nusantara",
    assessmentId: "asm_cpns_skd_2026",
    code: "BIMBEL-CPNS-2026-X9K2",
    maxUses: 100,
    usedCount: 12,
    expiresAt: "2027-06-30T16:59:59.000Z",
  },
  {
    id: "tok_bimbel_disc_01",
    organizationId: "org_bimbel_nusantara",
    assessmentId: "asm_disc_v1",
    code: "HRD-DISC-2026-M4P7",
    maxUses: 50,
    usedCount: 4,
    expiresAt: "2027-06-30T16:59:59.000Z",
  },
];

export const SEED_LEADERBOARD_SAMPLE = [
  {
    memberId: "sample_01",
    displayName: "Nadia Kusuma",
    score: 58,
    passed: true,
    durationSeconds: 1120,
  },
  {
    memberId: "sample_02",
    displayName: "Dimas Saputra",
    score: 54,
    passed: true,
    durationSeconds: 1245,
  },
  {
    memberId: "sample_03",
    displayName: "Ayu Lestari",
    score: 51,
    passed: true,
    durationSeconds: 1380,
  },
  {
    memberId: "sample_04",
    displayName: "Fajar Hidayat",
    score: 48,
    passed: true,
    durationSeconds: 1490,
  },
];
