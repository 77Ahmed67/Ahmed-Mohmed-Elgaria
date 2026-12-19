export type HeroId =
  | "spiderman"
  | "superman"
  | "batman"
  | "thor"
  | "ironman"
  | "hulk"
  | "cap"
  | "black_panther"
  | "doctor_strange"
  | "black_widow"
  | "scarlet_witch"
  | "hawkeye";

export type MapTheme =
  | "newyork"
  | "helicarrier"
  | "asgard"
  | "sokovia"
  | "wakanda"
  | "sanctum";

export type LocomotionType =
  | "web_swing"
  | "fly"
  | "bat_glide"
  | "super_leap"
  | "agile";

export type GameState =
  | "TITLE_MENU"
  | "PLAYING"
  | "PAUSED"
  | "UPGRADE_SELECT"
  | "VICTORY"
  | "GAME_OVER";

export type Difficulty = "spartan" | "god";

export type ComboRank = "C" | "B" | "A" | "S" | "SS" | "LEGEND";

export interface HeroDef {
  id: HeroId;
  name: string;
  title: string;
  origin: string;
  powerTags: string[];
  story: string;
  locomotion: LocomotionType;
  weaponName: string;
  heavySkillName: string;
  signatureSkillName: string;
  toolName: string;
  defenseSkillName: string;
  specialName: string;
  heroPowerName: string;
  heroPowerDesc: string;
  passiveDesc: string;
  buttons: {
    attack: string;
    heavy: string;
    signature: string;
    tool: string;
    defense: string;
    special: string;
    heroPower: string;
    mobility: string;
    icon: string;
  };
  heavyKind: string;
  signatureKind: string;
  toolKind: string;
  defenseKind: string;
  description: string;
  maxHp: number;
  speed: number;
  baseDamage: number;
  reach: number;
  accentHex: string;
}

export const HEROES: Record<HeroId, HeroDef> = {
  spiderman: {
    id: "spiderman",
    name: "سبايدرمان",
    title: "سريع جداً · قتال قريب ومناورة جوية",
    origin: "كوينز · نيويورك",
    powerTags: ["تسلق الجدران الحر", "إطلاق الشباك", "عاصفة الشباك"],
    story:
      "بعد لدغة العنكبوت المشع في مختبرات مانهاتن، أصبح بيتر باركر سريعاً للغاية في القتال القريب وتسلق أي جدار أو ناطحة سحاب والمناورة الجوية بالشباك لتثبيت الأعداء وتفادي ضرباتهم.",
    locomotion: "web_swing",
    weaponName: "ضربات العنكبوت السريعة",
    heavySkillName: "انقضاض وتثبيت الشباك (K)",
    signatureSkillName: "إطلاق الشباك المكبّلة (G)",
    toolName: "إطلاق الشباك (سحب وتثبيت)",
    defenseSkillName: "حاسة العنكبوت",
    specialName: "بدلة العنكبوت الحديدي",
    heroPowerName: "عاصفة الشباك (H)",
    heroPowerDesc: "قفزة في الهواء وإطلاق شبكة واسعة تكبّل عدة أعداء وتلحق بهم ضرراً متتالياً",
    passiveDesc: "حاسة العنكبوت + تسلق الجدران: يتسلق ويثبت على أي مبنى تلقائياً ويتفادى الضربات بنسبة 24%",
    buttons: {
      attack: "ضربة سريعة",
      heavy: "تثبيت شباك",
      signature: "شباك مكبّلة",
      tool: "إطلاق شباك",
      defense: "حاسة عنكبوت",
      special: "عنكبوت حديدي",
      heroPower: "عاصفة الشباك",
      mobility: "تأرجح وطيران",
      icon: "web",
    },
    heavyKind: "web_slam",
    signatureKind: "web_bomb",
    toolKind: "web_shot",
    defenseKind: "spider_dodge",
    description:
      "سريع جداً، يتسلق المباني وناطحات السحاب، ويطير بأجنحة الشباك ويتأرجح عبر المدينة (Space).",
    maxHp: 138,
    speed: 12.6,
    baseDamage: 33,
    reach: 4.1,
    accentHex: "#ef4444",
  },
  superman: {
    id: "superman",
    name: "سوبرمان",
    title: "قوة هائلة · صمود عالٍ وهجمات مدمرة",
    origin: "متروبوليس · خط دفاع نيويورك",
    powerTags: ["الرؤية الحرارية", "نَفَس الجليد", "ضربة الشمس"],
    story:
      "آخر أبناء كوكب كريبتون، يتميز بقوة هائلة وصمود عالٍ وقدرة على التحليق والانقضاض بضربة الشمس، إلى جانب الرؤية الحرارية ونَفَس الجليد.",
    locomotion: "fly",
    weaponName: "لكمات كريبتون الخارقة",
    heavySkillName: "انقضاض القوة الفولاذية (K)",
    signatureSkillName: "الرؤية الحرارية (G)",
    toolName: "نَفَس الجليد",
    defenseSkillName: "صمود كريبتون الفولاذي",
    specialName: "طاقة الشمس الصفراء القصوى",
    heroPowerName: "ضربة الشمس (H)",
    heroPowerDesc: "التحليق عالياً والانقضاض بضربة موجية شمسية هائلة تدمر كل من في نطاقها",
    passiveDesc: "صمود الشمس الصفراء: تجدد مستمر للصحة وتقليل الضرر المتلقى",
    buttons: {
      attack: "لكمة خارقة",
      heavy: "انقضاض مدمر",
      signature: "رؤية حرارية",
      tool: "نَفَس الجليد",
      defense: "صمود فولاذي",
      special: "شمس صفراء",
      heroPower: "ضربة الشمس",
      mobility: "طيران",
      icon: "laser",
    },
    heavyKind: "orbital_slam",
    signatureKind: "heat_vision",
    toolKind: "freeze_breath",
    defenseKind: "solar_shield",
    description:
      "يطير بحرية (Space)، يخترق صفوف الأعداء بالرؤية الحرارية ويجمدهم بنَفَس الجليد.",
    maxHp: 190,
    speed: 13,
    baseDamage: 42,
    reach: 4.5,
    accentHex: "#2563eb",
  },
  batman: {
    id: "batman",
    name: "باتمان",
    title: "تكتيكي · تسللي ومضاد للهجمات",
    origin: "محقق الليل · نيويورك",
    powerTags: ["باتارانج", "خطاف السحب", "السيطرة التكتيكية"],
    story:
      "بروس واين مقاتل تكتيكي ومضاد للهجمات، يشتت الخصوم بالباتارانج، ينتقل بسرعة بخطاف السحب، ويسيطر على المعركة بقنابل الدخان والضربات المضادة.",
    locomotion: "bat_glide",
    weaponName: "قتال الظل والضربات المضادة",
    heavySkillName: "خطاف السحب والصد (K)",
    signatureSkillName: "هجوم خطاف السحب التكتيكي (G)",
    toolName: "باتارانج (Batarang)",
    defenseSkillName: "صدّ مضاد تكتيكي",
    specialName: "بروتوكول فارس الظلام",
    heroPowerName: "السيطرة التكتيكية (H)",
    heroPowerDesc: "سلسلة ضربات مضادة سريعة مع قنبلة دخانية تعمي الأعداء وتقلل دقتهم وسرعتهم",
    passiveDesc: "مضاد الهجمات: صد الهجمات يعيد ضرباً مضاعفاً ويكشف نقاط ضعف الأعداء",
    buttons: {
      attack: "ضربة تكتيكية",
      heavy: "سحب وصد",
      signature: "خطاف السحب",
      tool: "باتارانج",
      defense: "صد مضاد",
      special: "فارس الظلام",
      heroPower: "سيطرة تكتيكية",
      mobility: "خطاف / تحليق",
      icon: "bat",
    },
    heavyKind: "bat_dive",
    signatureKind: "bat_missiles",
    toolKind: "batarang",
    defenseKind: "smoke_counter",
    description:
      "تكتيكي ومضاد للهجمات، يشتت الخصوم بالباتارانج، يتنقل بخطاف السحب ويلقي قنابل الدخان.",
    maxHp: 152,
    speed: 12.0,
    baseDamage: 36,
    reach: 4.1,
    accentHex: "#facc15",
  },
  thor: {
    id: "thor",
    name: "ثور",
    title: "صواعق واسعة النطاق · قريب ومتوسط",
    origin: "أسغارد · خط دفاع نيويورك",
    powerTags: ["رمية مُجولنير", "صاعقة الرعد", "عاصفة الرعد"],
    story:
      "إله الرعد وحامل مطرقة مُجولنير، يجمع بين القتال القريب وهجمات الصواعق متوسطة وواسعة النطاق ليصعق الغزاة ويعزز قوته في العاصفة.",
    locomotion: "fly",
    weaponName: "ضربات مطرقة مُجولنير",
    heavySkillName: "ضربة الرعد القريبة (K)",
    signatureSkillName: "صاعقة الرعد (G)",
    toolName: "رمية المطرقة (مُجولنير)",
    defenseSkillName: "درع العاصفة",
    specialName: "رعد أسغارد الأعظم",
    heroPowerName: "عاصفة الرعد (H)",
    heroPowerDesc: "استدعاء عاصفة برق شاملة تضرب عدة أهداف وتمنح ثور دفعة هجومية",
    passiveDesc: "برق أسغارد: تشحن طاقة الغضب أسرع وتصعق الأعداء عند الضرب الثقيل",
    buttons: {
      attack: "مطرقة الرعد",
      heavy: "تحطيم رعدي",
      signature: "صاعقة الرعد",
      tool: "رمي مُجولنير",
      defense: "درع عاصفة",
      special: "رعد أسغارد",
      heroPower: "عاصفة الرعد",
      mobility: "طيران",
      icon: "thunder",
    },
    heavyKind: "hammer_slam",
    signatureKind: "sky_thunder",
    toolKind: "mjolnir",
    defenseKind: "unbreakable_guard",
    description:
      "يلقي مطرقة مُجولنير لتصعق وتعود، وينزل صواعق الرعد وعاصفة البرق على صفوف الأعداء.",
    maxHp: 172,
    speed: 11.3,
    baseDamage: 41,
    reach: 4.4,
    accentHex: "#38bdf8",
  },
  ironman: {
    id: "ironman",
    name: "أيرون مان",
    title: "مناورة جوية · نارية وطاقة بعيدة",
    origin: "برج ستارك · مانهاتن",
    powerTags: ["أشعة الريبلسور", "وابل الصواريخ", "شعاع الصدر Unibeam"],
    story:
      "توني ستارك يهيمن على السماء بمناورة جوية متفوقة وطلقات الريبلسور من راحة اليد ووابل الصواريخ وشعاع الصدر المدمر Unibeam.",
    locomotion: "fly",
    weaponName: "أشعة الريبلسور من راحة اليد",
    heavySkillName: "اندفاع صاروخي ناري (K)",
    signatureSkillName: "وابل الصواريخ (G)",
    toolName: "وابل صواريخ ذكية",
    defenseSkillName: "درع الطاقة النانوي",
    specialName: "طاقة المفاعل القصوى",
    heroPowerName: "شعاع الصدر - Unibeam (H)",
    heroPowerDesc: "إطلاق شعاع طاقة مركّز وشديد القوة يخترق كل ما في خطه مع درع طاقة",
    passiveDesc: "مفاعل آرك: إعادة شحن المراوغة النفاثة أسرع مع درع إضافي أثناء الطيران",
    buttons: {
      attack: "أشعة ريبلسور",
      heavy: "قصف نفاث",
      signature: "وابل الصواريخ",
      tool: "صواريخ صغيرة",
      defense: "درع نانوي",
      special: "طاقة المفاعل",
      heroPower: "شعاع الصدر",
      mobility: "طيران نفاث",
      icon: "plasma",
    },
    heavyKind: "unibeam_cannon",
    signatureKind: "dual_laser",
    toolKind: "repulsor_blast",
    defenseKind: "energy_barrier",
    description:
      "مناورة جوية سريعة مع طلقات الريبلسور الدقيقة، وابل الصواريخ، وشعاع الصدر Unibeam.",
    maxHp: 148,
    speed: 12.4,
    baseDamage: 35,
    reach: 4.4,
    accentHex: "#38bdf8",
  },
  hulk: {
    id: "hulk",
    name: "هالك",
    title: "دبابة قتالية · ضرر انفجاري ودفاع مرتفع",
    origin: "مختبر غاما · هارلم نيويورك",
    powerTags: ["قفزة التحطيم", "قبضة الغضب", "ثورة الغضب"],
    story:
      "دبابة قتالية لا تُقهر بضرر انفجاري ودفاع مرتفع؛ يقفز قفزة التحطيم، ويكسر الدفاعات بقبضة الغضب التي يزداد ضررها كلما نقصت صحته.",
    locomotion: "super_leap",
    weaponName: "قبضات هالك المدمرة",
    heavySkillName: "قبضة الغضب الكاسرة (K)",
    signatureSkillName: "قفزة التحطيم الموجية (G)",
    toolName: "قذف صخرة غاما",
    defenseSkillName: "جلد الغاما المدرع",
    specialName: "غضب هالك المطلق",
    heroPowerName: "ثورة الغضب (H)",
    heroPowerDesc: "حالة غضب تزيد سرعة الضرب والدفاع وتُحدث زلزالاً متكرراً حوله لمدة 5 ثوانٍ",
    passiveDesc: "قبضة الغضب: تزداد قوة هجمات هالك حتى الضعف كلما نقصت صحته",
    buttons: {
      attack: "لكمة ثقيلة",
      heavy: "قبضة الغضب",
      signature: "قفزة التحطيم",
      tool: "قذف صخرة",
      defense: "دفاع دبابة",
      special: "غضب مطلق",
      heroPower: "ثورة الغضب",
      mobility: "قفزة تحطيم",
      icon: "smash",
    },
    heavyKind: "hulk_smash",
    signatureKind: "thunderclap",
    toolKind: "boulder_throw",
    defenseKind: "gamma_roar",
    description:
      "دبابة قتالية بصلابة عالية؛ يقفز قفزة التحطيم ويسحق الأعداء بقبضة الغضب والزلزال المتكرر.",
    maxHp: 220,
    speed: 10.2,
    baseDamage: 48,
    reach: 4.3,
    accentHex: "#22c55e",
  },
  cap: {
    id: "cap",
    name: "كابتن أمريكا",
    title: "متوازن هجوماً ودفاعاً · قائد ومرتد بالدرع",
    origin: "بروكلين · نيويورك",
    powerTags: ["رمية الدرع", "الاندفاع بالدرع", "نداء القائد"],
    story:
      "قائد الفريق المتوازن بين الهجوم والدفاع، يرمي درع الفايبرانيوم ليرتد بين عدة أعداء ويعود، ويندفع بالدرع ليصد الهجمات ويقود المعركة.",
    locomotion: "agile",
    weaponName: "ضربات الدرع المتوازنة",
    heavySkillName: "الاندفاع بالدرع الصادم (K)",
    signatureSkillName: "اندفاع الدرع المدرع (G)",
    toolName: "رمية الدرع المرتد",
    defenseSkillName: "صد الدرع الأمامي",
    specialName: "عزيمة القائد الخارق",
    heroPowerName: "نداء القائد (H)",
    heroPowerDesc: "ضربة درع شاملة تمنح درعاً مؤقتاً وتعزيز هجوم وتُضعف الأعداء في المدى",
    passiveDesc: "قيادة متوازنة: دفاع ثابت ومرتد بالدرع مع عكس ضرر الصد على المهاجم",
    buttons: {
      attack: "ضربة درع",
      heavy: "اندفاع بالدرع",
      signature: "صدم الدرع",
      tool: "رمية الدرع",
      defense: "صد بالدرع",
      special: "عزيمة القائد",
      heroPower: "نداء القائد",
      mobility: "اندفاع",
      icon: "shield",
    },
    heavyKind: "shield_charge",
    signatureKind: "shield_wave",
    toolKind: "vibranium_shield",
    defenseKind: "vibranium_guard",
    description:
      "متوازن بين الهجوم والدفاع، يقذف الدرع ليرتد بين الأعداء ويعود ويدعم الفريق بنداء القائد.",
    maxHp: 165,
    speed: 10.9,
    baseDamage: 35,
    reach: 4,
    accentHex: "#3b82f6",
  },
  black_panther: {
    id: "black_panther",
    name: "بلاك بانثر",
    title: "رشيق وقاتل عن قرب · يخزن طاقة الضربات",
    origin: "سفارة واكاندا · نيويورك",
    powerTags: ["مخالب الفهد", "امتصاص الفيبراينيوم", "نبضة الفيبراينيوم"],
    story:
      "مقاتل رشيق عن قرب تسبب مخالبه نزيفاً مستمراً، وتمتص بدلته المصنوعة من الفيبراينيوم طاقة الضربات لتفريغها في ضربة أو نبضة واسعة.",
    locomotion: "super_leap",
    weaponName: "مخالب الفهد (نزيف مستمر)",
    heavySkillName: "انقضاض المخالب السريع (K)",
    signatureSkillName: "تفريغ طاقة الفيبراينيوم (G)",
    toolName: "خناجر الفيبراينيوم",
    defenseSkillName: "امتصاص الفيبراينيوم",
    specialName: "روح النمر الأسود",
    heroPowerName: "نبضة الفيبراينيوم (H)",
    heroPowerDesc: "تفريغ كامل للطاقة المخزنة في موجة بنفسجية واسعة تضر كل الأعداء القريبين",
    passiveDesc: "امتصاص الفيبراينيوم: يمتص 35% من الضرر ويخزنه لتفريغه بضرر إضافي",
    buttons: {
      attack: "مخالب الفهد",
      heavy: "انقضاض مخالب",
      signature: "تفريغ سريع",
      tool: "خنجر طاقة",
      defense: "امتصاص طاقة",
      special: "روح النمر",
      heroPower: "نبضة فيبراينيوم",
      mobility: "قفزة رشيقة",
      icon: "claw",
    },
    heavyKind: "kinetic_pulse",
    signatureKind: "panther_nova",
    toolKind: "kinetic_dagger",
    defenseKind: "kinetic_absorb",
    description:
      "رشيق عن قرب، تسبب مخالبه نزيفاً مستمراً ويخزن طاقة الضربات ليفرغها في نبضة الفيبراينيوم.",
    maxHp: 148,
    speed: 12.4,
    baseDamage: 37,
    reach: 4,
    accentHex: "#a855f7",
  },
  doctor_strange: {
    id: "doctor_strange",
    name: "دكتور سترينج",
    title: "ساحر تكتيكي · تحكم في المساحة وحماية",
    origin: "سانكتوم سانكتوروم · غرينتش فيليدج",
    powerTags: ["دروع الطاقة", "البوابات البعدية", "الأبعاد الموازية"],
    story:
      "ساحر تكتيكي يتحكم في ساحة المعركة بفتح البوابات البعدية للهجوم من زوايا غير متوقعة، وبناء دروع الطاقة السحرية، وحبس الأعداء في الأبعاد الموازية.",
    locomotion: "fly",
    weaponName: "سهام إلدريتش السحرية",
    heavySkillName: "ضربة البوابات البعدية (K)",
    signatureSkillName: "تفعيل دروع الطاقة السحرية (G)",
    toolName: "بوابة طاقة بعيدة",
    defenseSkillName: "دروع الطاقة السحرية",
    specialName: "عين أغاموتو المطلقة",
    heroPowerName: "الأبعاد الموازية (H)",
    heroPowerDesc: "حبس الأعداء داخل حلقة زمنية وسحرية تبطئهم وتلحق بهم ضرراً كبيراً",
    passiveDesc: "حماية سحرية: شحن درع طاقة يمتص الضربات مع استعادة صحة عند الإلقاء",
    buttons: {
      attack: "سحر إلدريتش",
      heavy: "بوابات بعدية",
      signature: "دروع الطاقة",
      tool: "بوابة موجهة",
      defense: "درع سحري",
      special: "عين أغاموتو",
      heroPower: "أبعاد موازية",
      mobility: "تحليق",
      icon: "magic",
    },
    heavyKind: "mystic_nova",
    signatureKind: "eldritch_blades",
    toolKind: "eldritch_ring",
    defenseKind: "mandala_shield",
    description:
      "ساحر تكتيكي ينشئ دروع الطاقة، ينتقل عبر البوابات البعدية، ويحبس الخصوم في الأبعاد الموازية.",
    maxHp: 138,
    speed: 11.4,
    baseDamage: 38,
    reach: 4.5,
    accentHex: "#f59e0b",
  },
  black_widow: {
    id: "black_widow",
    name: "بلاك ويدو",
    title: "سرعة عالية · اشتباك قريب وخداع وتنقل",
    origin: "عميلة شيلد · ميناء نيويورك",
    powerTags: ["لدغة الأرملة", "مراوغة وإطلاق مزدوج", "الضربة الخاطفة"],
    story:
      "عميلة فائقة السرعة تجمع بين الاشتباك القريب والخداع والتنقل الخفيف، تشل الخصوم بلدغة الأرملة وتراوغ جانبياً بإطلاق مزدوج دقيق.",
    locomotion: "agile",
    weaponName: "هجوم قريب ومسدسات سريعة",
    heavySkillName: "مراوغة وإطلاق مزدوج (K)",
    signatureSkillName: "لدغة الأرملة الصاعقة (G)",
    toolName: "لدغة الأرملة الكهربائية",
    defenseSkillName: "خداع ومراوغة خفيفة",
    specialName: "بروتوكول الهجوم الصامت",
    heroPowerName: "الضربة الخاطفة (H)",
    heroPowerDesc: "هجوم متسلسل سريع جداً يربك الأعداء ويكشفهم لضربة نهائية حاسمة",
    passiveDesc: "خفة فائقة: سرعة عالية وتجدد سريع لشحنات المراوغة بنسبة 35%",
    buttons: {
      attack: "ضربة ومسدس",
      heavy: "مراوغة مزدوجة",
      signature: "لدغة الأرملة",
      tool: "صدمة قريبة",
      defense: "خداع ومراوغة",
      special: "هجوم صامت",
      heroPower: "ضربة خاطفة",
      mobility: "تنقل خفيف",
      icon: "shock",
    },
    heavyKind: "baton_cyclone",
    signatureKind: "widow_lasers",
    toolKind: "widow_bite",
    defenseKind: "acrobat_parry",
    description:
      "سرعة عالية وتنقل خفيف؛ تشل الخصوم بلدغة الأرملة وتراوغ جانبياً بإطلاق مزدوج.",
    maxHp: 136,
    speed: 12.6,
    baseDamage: 34,
    reach: 3.9,
    accentHex: "#06b6d4",
  },
  scarlet_witch: {
    id: "scarlet_witch",
    name: "سكارليت ويتش",
    title: "ضرر سحري عالٍ · تحكم وإضعاف قوي",
    origin: "مقر الأفنجرز · نيويورك",
    powerTags: ["كرات طاقة الفوضى", "تلاعب الفوضى", "انفجار الفوضى"],
    story:
      "ساحرة بضرر سحري هائل، تطلق كرات طاقة الفوضى الحمراء التي تلاحق الأعداء وتنفجر، وتعطل قدراتهم وتضعف دفاعاتهم بتلاعب الفوضى.",
    locomotion: "fly",
    weaponName: "كرات طاقة الفوضى الملاحقة",
    heavySkillName: "رفع وسحق بطاقة الفوضى (K)",
    signatureSkillName: "تلاعب الفوضى وإضعاف الخصم (G)",
    toolName: "كرات طاقة الفوضى",
    defenseSkillName: "عكس السحر القرمزي",
    specialName: "طاقة الفوضى اللانهائية",
    heroPowerName: "انفجار الفوضى (H)",
    heroPowerDesc: "موجة طاقة فوضوية هائلة حولها تسبب ضرراً ضخماً وتدفع الأعداء بعيداً",
    passiveDesc: "نزف الفوضى: تستنزف صحة مع كل إصابة وتضعف دفاع الأعداء",
    buttons: {
      attack: "كرات الفوضى",
      heavy: "سحق قرمزي",
      signature: "تلاعب الفوضى",
      tool: "كرة ملاحقة",
      defense: "عكس قدرات",
      special: "فوضى قصوى",
      heroPower: "انفجار الفوضى",
      mobility: "طيران قرمزي",
      icon: "chaos",
    },
    heavyKind: "chaos_burst",
    signatureKind: "chaos_beam",
    toolKind: "chaos_hex",
    defenseKind: "hex_deflect",
    description:
      "تطلق كرات فوضى حمراء ملاحقة وتستخدم تلاعب الفوضى لإضعاف الدفاعات وتعطيل قدرات الخصوم.",
    maxHp: 136,
    speed: 11.4,
    baseDamage: 41,
    reach: 4.5,
    accentHex: "#f43f5e",
  },
  hawkeye: {
    id: "hawkeye",
    name: "هوك آي",
    title: "قناص بعيد المدى · تحكم بالحشود ودقة",
    origin: "فريق الأفنجرز · أسطح نيويورك",
    powerTags: ["سهم الصدمة المتفجر", "سهم الحبل والإعاقة", "وابل الأسهم"],
    story:
      "قناص بعيد المدى بدقة عالية وتحكم بالحشود؛ يطلق أسهم الصدمة المتفجرة وسهام الحبل التي تقيد الأعداء وتبطئ تقدمهم من بعيد.",
    locomotion: "agile",
    weaponName: "سهام القوس الدقيقة (34م)",
    heavySkillName: "سهم الحبل والإعاقة (K)",
    signatureSkillName: "سهم الصدمة المتفجر (G)",
    toolName: "سهم الصدمة / المتفجر",
    defenseSkillName: "تدحرج ومناورة القناص",
    specialName: "عين الصقر الخارقة",
    heroPowerName: "وابل الأسهم (H)",
    heroPowerDesc: "إطلاق سلسلة أسهم متفجرة ودقيقة على منطقة واسعة في وقت قصير",
    passiveDesc: "دقة القناص: اختراق عالٍ مع ضرر إضافي +30% من المسافات البعيدة",
    buttons: {
      attack: "سهم دقيق",
      heavy: "سهم الإعاقة",
      signature: "سهم الصدمة",
      tool: "سهم متفجر",
      defense: "مناورة",
      special: "عين الصقر",
      heroPower: "وابل الأسهم",
      mobility: "مراوغة",
      icon: "bow",
    },
    heavyKind: "arrow_rain",
    signatureKind: "sonic_volley",
    toolKind: "explosive_arrow",
    defenseKind: "smoke_evade",
    description:
      "قناص بعيد المدى يتحكم بالحشود بسهام الصدمة المتفجرة وسهام الحبل المعوقة للحركة.",
    maxHp: 138,
    speed: 11.6,
    baseDamage: 36,
    reach: 4.5,
    accentHex: "#c084fc",
  },
};

export const HERO_LIST: HeroDef[] = [
  HEROES.spiderman,
  HEROES.superman,
  HEROES.batman,
  HEROES.thor,
  HEROES.ironman,
  HEROES.hulk,
  HEROES.cap,
  HEROES.black_panther,
  HEROES.doctor_strange,
  HEROES.black_widow,
  HEROES.scarlet_witch,
  HEROES.hawkeye,
];

export interface MapDef {
  id: MapTheme;
  name: string;
  subtitle: string;
  description: string;
  accentHex: string;
}

export const MAPS: Record<MapTheme, MapDef> = {
  newyork: {
    id: "newyork",
    name: "مدينة نيويورك المفتوحة",
    subtitle: "تايمز سكوير · سنترال بارك · برج الأفنجرز",
    description:
      "مدينة نيويورك الكاملة بناطحات سحاب شاهقة، لوحات إعلانات مضيئة، إشارات مرور، حديقة سنترال بارك، وسيارات أجرة متحركة.",
    accentHex: "#ef4444",
  },
  helicarrier: {
    id: "helicarrier",
    name: "حاملة شيلد الجوية العملاقة",
    subtitle: "مدارج إقلاع ومقاتلات كوين جيت ومحيط مفتوح",
    description:
      "حاملة طائرات ضخمة في السماء مع طائرات متوقفة وأبراج مراقبة وتوربينات عملاقة.",
    accentHex: "#38bdf8",
  },
  asgard: {
    id: "asgard",
    name: "مملكة أسغارد الذهبية",
    subtitle: "جسر بايفروست والقصر الملكي والشفق السماوي",
    description:
      "مدينة ذهبية واسعة بجسور قوس قزح وأعمدة رخامية شاهقة وقصر أودين في الأفق.",
    accentHex: "#fbbf24",
  },
  sokovia: {
    id: "sokovia",
    name: "مدينة سوكوفيا المنكوبة",
    subtitle: "أحياء أوروبية محطمة ومعقل أولترون",
    description:
      "مدينة واسعة متضررة بمبانٍ متعددة الطوابق وسيارات محترقة وأبراج ليزر لأولترون.",
    accentHex: "#f43f5e",
  },
  wakanda: {
    id: "wakanda",
    name: "المدينة الذهبية — واكاندا",
    subtitle: "أبراج الفايبرانيوم والطبيعة الخضراء",
    description:
      "مدينة مستقبلية تجمع بين ناطحات الفايبرانيوم البنفسجية والأشجار والحدائق الواسعة.",
    accentHex: "#a855f7",
  },
  sanctum: {
    id: "sanctum",
    name: "البعد المرايا (سانكتوم)",
    subtitle: "ناطحات مانهاتن المقلوبة وبوابات السحر",
    description:
      "عالم سحري مفتوح بمبانٍ طافية مائلة وماندالا عملاقة تطفو في سماء المدينة.",
    accentHex: "#f59e0b",
  },
};

export interface ChapterDef {
  chapter: number;
  missionRange: string;
  heroId: HeroId;
  squadHeroIds: HeroId[];
  chapterName: string;
  storyArc: string;
  heroesRole: string;
  storyDetails: string;
  defaultMap: MapTheme;
  bossName: string;
  bossBriefing: string;
}

export const CHAPTERS: ChapterDef[] = [
  {
    chapter: 1,
    missionRange: "1 – 20",
    heroId: "ironman",
    squadHeroIds: ["ironman", "cap", "spiderman", "black_widow", "hawkeye", "batman", "thor", "superman", "hulk", "black_panther", "doctor_strange", "scarlet_witch"],
    chapterName: "الاستنفار",
    storyArc: "تأمين المقر وقطع التشويش الأولي",
    heroesRole: "انتشار أولي للفرق وتحديد نقاط الخطر",
    storyDetails:
      "ينتشر الأبطال الـ 12 فور رصد التشويش الأولي: يؤمّن أيرون مان وكابتن أمريكا محيط المقر، ويمسح سبايدرمان وبلاك ويدو وهوك آي نقاط الخطر مع غطاء جوي من ثور وسوبرمان وهالك وباتمان وبلاك بانثر وسترينج وواندا.",
    defaultMap: "newyork",
    bossName: "قائد التشويش المدرع",
    bossBriefing:
      "اتحد مع طليعة الأبطال لتأمين مقر الأفنجرز وإسقاط قائد وحدات التشويش الأولي في تايمز سكوير ومحيط البرج.",
  },
  {
    chapter: 2,
    missionRange: "21 – 40",
    heroId: "cap",
    squadHeroIds: ["cap", "hulk", "superman", "thor", "ironman", "batman", "black_panther", "hawkeye", "black_widow", "scarlet_witch", "doctor_strange", "spiderman"],
    chapterName: "خطوط الإمداد",
    storyArc: "حماية القوافل وفتح الممرات",
    heroesRole: "تبادل دعم لوجستي وفتح الطرق المغلقة",
    storyDetails:
      "يتقاسم الأبطال الـ 12 حماية القوافل الحيوية: يفتح كابتن أمريكا وهالك الطرق المغلقة، ويصد سوبرمان وثور وأيرون مان الغارات عن الإمدادات، بينما يؤمّن باتمان وبلاك بانثر وهوك آي الكمائن بتبادل دعم لوجستي مع بقية الفريق.",
    defaultMap: "newyork",
    bossName: "مدمر القوافل الثقيل",
    bossBriefing:
      "افتح الممر الرئيسي أمام قوافل الدعم اللوجستي للأبطال الـ 12 واسحق الآلية الثقيلة التي تغلق الطريق.",
  },
  {
    chapter: 3,
    missionRange: "41 – 60",
    heroId: "spiderman",
    squadHeroIds: ["spiderman", "batman", "hawkeye", "thor", "ironman", "superman", "black_panther", "cap", "hulk", "doctor_strange", "scarlet_witch", "black_widow"],
    chapterName: "الموانئ والأبراج",
    storyArc: "استعادة الاتصالات وكشف الإشارات",
    heroesRole: "ربط الأبراج وتشغيل قنوات الطوارئ",
    storyDetails:
      "يتعاون الأبطال الـ 12 عند الموانئ والأبراج الشاهقة: يتسلق سبايدرمان وباتمان وهوك آي الأبراج لربط المرسلات، ويشغّل ثور وأيرون مان قنوات الطوارئ بينما يكشف سترينج وواندا وبلاك ويدو الإشارات تحت حماية سوبرمان وهالك وبانثر وكاب.",
    defaultMap: "newyork",
    bossName: "سيد الصواعق والاتصالات",
    bossBriefing:
      "أعد تشغيل قناة الطوارئ المركزية فوق ميناء مانهاتن وأسقط المتحكم في قطع الإشارات.",
  },
  {
    chapter: 4,
    missionRange: "61 – 80",
    heroId: "hulk",
    squadHeroIds: ["hulk", "superman", "thor", "doctor_strange", "cap", "scarlet_witch", "spiderman", "black_widow", "ironman", "batman", "black_panther", "hawkeye"],
    chapterName: "الضواحي المنهارة",
    storyArc: "مواجهة الفوضى ومنع التوسع",
    heroesRole: "احتواء الموجات وحماية مناطق الإخلاء",
    storyDetails:
      "يشكّل الأبطال الـ 12 طوق إنقاذ في الضواحي المنهارة: يحتوِي هالك وسوبرمان وثور موجات الغزو، ويحمي سترينج وكابتن أمريكا وواندا مناطق الإخلاء بينما ينقذ سبايدرمان وبلاك ويدو وأيرون مان وباتمان وبانثر وهوك آي المدنيين.",
    defaultMap: "newyork",
    bossName: "طاغية الفوضى المدرع",
    bossBriefing:
      "امنَع توسع الدمار في الضواحي الشمالية واحمِ آخر مناطق الإخلاء بهزيمة قائد موجات الفوضى.",
  },
  {
    chapter: 5,
    missionRange: "81 – 100",
    heroId: "black_widow",
    squadHeroIds: ["black_widow", "batman", "ironman", "doctor_strange", "hawkeye", "black_panther", "superman", "scarlet_witch", "thor", "hulk", "cap", "spiderman"],
    chapterName: "القبو الرقمي",
    storyArc: "تعقّب مصدر الاختراق ومفاتيح التشفير",
    heroesRole: "كسر الطبقات الدفاعية وتجاوز الكمائن",
    storyDetails:
      "ينفذ الأبطال الـ 12 عملية تعقّب دقيقة نحو القبو الرقمي: تكسر بلاك ويدو وباتمان وأيرون مان الطبقات الدفاعية لاستخراج مفاتيح التشفير، ويتجاوز سترينج وهوك آي وبلاك بانثر الكمائن بإسناد هجومي من سوبرمان وواندا وثور وهالك وكاب وسبايدرمان.",
    defaultMap: "newyork",
    bossName: "أولترون — حارس التشفير الرقمي",
    bossBriefing:
      "تجاوز الطبقة الدفاعية الأخيرة داخل القبو الرقمي واستعد مفاتيح التشفير من قبضة أولترون.",
  },
  {
    chapter: 6,
    missionRange: "101 – 120",
    heroId: "thor",
    squadHeroIds: ["thor", "superman", "ironman", "cap", "hulk", "spiderman", "batman", "black_panther", "doctor_strange", "black_widow", "scarlet_witch", "hawkeye"],
    chapterName: "قلب المفاعل",
    storyArc: "إغلاق النواة والنجاة من الانهيار",
    heroesRole: "اتحاد الأبطال الـ 12 لإغلاق النواة وإنهاء الأزمة",
    storyDetails:
      "معركة المصير باتحاد جميع الأبطال الـ 12 في قلب المفاعل: تسيطر سكارليت ويتش وسترينج وثور على طاقة النواة، ويفتح هالك وسوبرمان وكاب وبانثر الطريق بينما يثبّت أيرون مان وباتمان وبلاك ويدو وهوك آي وسبايدرمان صمامات الإغلاق قبل الانهيار.",
    defaultMap: "newyork",
    bossName: "سيد النواة والانهيار (ثانوس)",
    bossBriefing:
      "المواجهة الختامية بتكاتف الـ 12 بطلاً! أغلق نواة المفاعل، اهزم ثانوس، وانجُ بالمدينة من الانهيار.",
  },
];

export type StoryDialogueMood = "command" | "alert" | "villain" | "hero";

export interface StoryDialogueState {
  speaker: string;
  role: string;
  text: string;
  mood: StoryDialogueMood;
  progressLabel?: string;
}

export interface ChapterStoryScript {
  introTitle: string;
  introSubtitle: string;
  briefing: StoryDialogueState;
  clueReveal: StoryDialogueState;
  ambushCall: StoryDialogueState;
  bossReveal: StoryDialogueState;
}

export const CHAPTER_STORY_BEATS: Record<number, ChapterStoryScript> = {
  1: {
    introTitle: "الفصل الأول: الاستنفار",
    introSubtitle: "تشويش مفاجئ يضرب سماء مانهاتن — برج الأفنجرز تحت الحصار الصامت",
    briefing: {
      speaker: "نيك فيوري",
      role: "غرفة العمليات · شيلد",
      text: "الشبكة العسكرية سقطت في تايمز سكوير خلال ثلاث دقائق! أرسلنا فرقنا لكن هناك إشارة مشفرة تمنع الإرسال. تعقّب نقطة التشويش قبل أن تتوسع الضربة.",
      mood: "command",
    },
    clueReveal: {
      speaker: "نظام الرصد · جارفس",
      role: "تحليل ميداني",
      text: "رصدت بصمة طاقة مألوفة! هذه ليست مجرد قرصنة… وحدات درون مسلّحة وقناصة أسطح يستعدون لكمين منظم عند الساحة التالية!",
      mood: "alert",
    },
    ambushCall: {
      speaker: "قائد التشويش",
      role: "إرسال معادٍ",
      text: "أخيراً ظهر أحد أبطالكم… هذه المدينة أصبحت ساحة اختبارنا. اسقطوه قبل أن تصل الإشارة!",
      mood: "villain",
    },
    bossReveal: {
      speaker: "البطل",
      role: "خط المواجهة",
      text: "اللعبة انتهت! سأقطع مصدر التشويش بنفسي وأستعيد سماء مانهاتن.",
      mood: "hero",
    },
  },
  2: {
    introTitle: "الفصل الثاني: خطوط الإمداد",
    introSubtitle: "حِصار على الطرق الحيوية وقوافل الإنقاذ تنتظر من يفتح الممر",
    briefing: {
      speaker: "كابتن أمريكا",
      role: "قيادة الميدان",
      text: "القوافل الطبية محاصرة شرق المدينة! العدو يقطع كل طرق الدعم ليجبرنا على التراجع. افحص نقطة التفتيش واكشف مكان الكمين.",
      mood: "command",
    },
    clueReveal: {
      speaker: "نظام الرصد · جارفس",
      role: "تحليل ميداني",
      text: "وجدنا آثار اختراق حراري على الأسفلت! فرقة مدرّعة ثقيلة تنتظر القافلة القادمة عند المعبر الرئيسي.",
      mood: "alert",
    },
    ambushCall: {
      speaker: "مدمر القوافل",
      role: "إرسال معادٍ",
      text: "لا إمدادات ولا مخرج اليوم… كل طريق في هذه المدينة صار تحت قبضتنا!",
      mood: "villain",
    },
    bossReveal: {
      speaker: "البطل",
      role: "خط المواجهة",
      text: "الممر سيُفتح الآن — مهما كان ثمن المواجهة!",
      mood: "hero",
    },
  },
  3: {
    introTitle: "الفصل الثالث: الموانئ والأبراج",
    introSubtitle: "إشارة طوارئ مجهولة تبث من أعالي الأبراج باتجاه ميناء مانهاتن",
    briefing: {
      speaker: "سبايدرمان",
      role: "استطلاع جوي",
      text: "أبراج الاتصال فوق الميناء تعمل بنمط غريب… كأنها تستدعي شيئاً من السماء! تحرّك بين الأسطح وتفقّد البرج الفرعي فوراً.",
      mood: "command",
    },
    clueReveal: {
      speaker: "بلاك ويدو",
      role: "فك التشفير",
      text: "الإشارة لا تُرسل للمدينة… إنها بوابة تنسيق تربط الدرونات الطائرة بسيد الصواعق فوق الساحة!",
      mood: "alert",
    },
    ambushCall: {
      speaker: "سيد الصواعق",
      role: "إرسال معادٍ",
      text: "اقتربتم أكثر مما يجب! من الآن فصاعداً… السماء نفسها ستسحقكم!",
      mood: "villain",
    },
    bossReveal: {
      speaker: "البطل",
      role: "خط المواجهة",
      text: "سنعيد ربط الإشارة ونُسقط سيطرتك عن الميناء والأبراج!",
      mood: "hero",
    },
  },
  4: {
    introTitle: "الفصل الرابع: الضواحي المنهارة",
    introSubtitle: "انهيار متسارع في شمال المدينة وسباق مع الزمن لحماية مناطق الإخلاء",
    briefing: {
      speaker: "دكتور سترينج",
      role: "رصد الطاقة",
      text: "الصدوع التي فتحوها تتمدد بسرعة! المدنيون محاصرون في الضواحي الشمالية، ويجب أن نحتوي الخرق قبل أن يبتلع الحديقة المركزية.",
      mood: "command",
    },
    clueReveal: {
      speaker: "واندا ماكسيموف",
      role: "استشعار فوضوي",
      text: "أشعر بطاقة ضخمة تتجمع خلف منطقة الإخلاء… إنها موجة هجوم شاملة يقودها طاغية الفوضى!",
      mood: "alert",
    },
    ambushCall: {
      speaker: "طاغية الفوضى",
      role: "إرسال معادٍ",
      text: "لا أمل في إنقاذ هذا الحي! فلتنهار دفاعاتكم أمام الموجة!",
      mood: "villain",
    },
    bossReveal: {
      speaker: "البطل",
      role: "خط المواجهة",
      text: "لن يسقط مدني واحد ما دمت واقفاً في هذا الشارع!",
      mood: "hero",
    },
  },
  5: {
    introTitle: "الفصل الخامس: القبو الرقمي",
    introSubtitle: "انكشف العقل المدبر للاختراق — أولترون يختبئ خلف جدران التشفير",
    briefing: {
      speaker: "بلاك ويدو",
      role: "عملية سرية",
      text: "كل الهجمات السابقة كانت تغطية… المصدر الحقيقي داخل القبو الرقمي! استخرج مفتاح التشفير الأول قبل أن يغلق أولترون النظام.",
      mood: "command",
    },
    clueReveal: {
      speaker: "باتمان",
      role: "تحليل تكتيكي",
      text: "تجاوزت الجدار الناري الأول! أولترون يتجهز لتفعيل دفاعاته الكاملة وتوجيه كل الدرونات نحوك الآن.",
      mood: "alert",
    },
    ambushCall: {
      speaker: "أولترون",
      role: "الذكاء المعادي",
      text: "انسانيتكم بطيئة ومتوقعة… حان وقت إطفاء شبكة الأفنجرز للأبد!",
      mood: "villain",
    },
    bossReveal: {
      speaker: "البطل",
      role: "خط المواجهة",
      text: "سنحطم شفرتك ونأخذ المفاتيح — هذا الاختراق ينتهي اليوم!",
      mood: "hero",
    },
  },
  6: {
    introTitle: "الفصل السادس: قلب المفاعل",
    introSubtitle: "المعركة الأخيرة — 12 بطلاً في مواجهة ثانوس قبل انهيار المدينة",
    briefing: {
      speaker: "ثور",
      role: "طليعة الاتحاد",
      text: "هذه هي اللحظة الحاسمة! نواة المفاعل في تايمز سكوير على حافة الانفجار… كل الأبطال الـ 12 في مواقعهم بانتظار إشارتك.",
      mood: "command",
    },
    clueReveal: {
      speaker: "آيرون مان",
      role: "غرفة الطاقة",
      text: "ثانوس يسحب طاقة النواة مباشرة! إذا لم نوقفه عند مركز الانهيار ستسقط مانهاتن بالكامل خلال دقائق!",
      mood: "alert",
    },
    ambushCall: {
      speaker: "ثانوس",
      role: "التهديد الأعظم",
      text: "كل ما فعلتموه كان مجرد تأجيل للنهاية… أمامي ستنحني هذه المدينة!",
      mood: "villain",
    },
    bossReveal: {
      speaker: "البطل",
      role: "أبطال الأفنجرز",
      text: "أفنجرز… اجتمعوا! اليوم نستعيد المدينة ونُغلق المفاعل للأبد!",
      mood: "hero",
    },
  },
};

export type MissionPattern =
  | "shrines_minotaur"
  | "rescue_oracle"
  | "ambush_wave"
  | "gates_ally"
  | "phalanx_break"
  | "meteor_altar"
  | "warlord_gauntlet"
  | "boss_titan";

const CHAPTER_MISSION_FLAVOR: Record<
  number,
  { titlePrefixes: string[]; briefings: string[]; squadNotes: string[] }
> = {
  1: {
    titlePrefixes: [
      "رصد التشويش الأولي",
      "تأمين بوابة المقر",
      "انتشار طليعة الفرق",
      "تفكيك أجهزة البث",
      "كشف نقاط الخطر",
    ],
    briefings: [
      "تأمين محيط مقر الأفنجرز وقطع أولى إشارات التشويش الموجهة ضد شبكة الدفاع.",
      "انتشار سريع للبطل لتحديد نقاط الخطر بين ناطحات مانهاتن قبل اتساع الهجوم.",
      "إنقاذ فريق الاستطلاع الميداني وتأمين إحداثيات مراكز الإشارة.",
      "فتح طوق الحصار عن ساحة المقر وإسقاط وحدات الاستطلاع المعادية.",
      "ضرب مراكز التشويش المحمية بالمدفعية قبل اكتمال الموجة الأولى.",
    ],
    squadNotes: [
      "إسناد جوي من أيرون مان وسوبرمان أثناء مسح سبايدرمان للنطاق.",
      "تنسيق دفاعي بين كابتن أمريكا وهالك لتثبيت محيط المقر.",
      "رصد الكمائن بواسطة باتمان وبلاك ويدو وهوك آي في الأزقة المجاورة.",
      "تغطية سحرية من دكتور سترينج وسكارليت ويتش وبلاك بانثر لمنع التشويش.",
    ],
  },
  2: {
    titlePrefixes: [
      "تأمين مسار القافلة",
      "فتح الممر المغلق",
      "تبادل الدعم اللوجستي",
      "حراسة شحنة الطاقة",
      "كسر كمين الطريق",
    ],
    briefings: [
      "حماية قوافل الإمداد اللوجستي وفتح الممرات الرئيسية المغلقة أمام تعزيزات الأبطال.",
      "إزالة الحواجز المعادية وتأمين وصول الإمدادات الطبية والطاقة إلى الخطوط الأمامية.",
      "مرافقة خبير الإمدادات عبر الشوارع المقطوعة وتصفية الكمائن الجانبية.",
      "كسر تشكيلات الدروع التي تغلق تقاطع خطوط الإمداد الحيوية.",
      "مواجهة وحدات الحصار الثقيلة التي تستهدف تدمير قافلة الدعم.",
    ],
    squadNotes: [
      "تبادل دعم لوجستي مباشر بين كابتن أمريكا وأيرون مان لإمداد القافلة.",
      "فتح الطريق بالقوة الغاشمة من هالك وسوبرمان وثور على الجبهة.",
      "تأمين الأجنحة بخطاف باتمان وسهام هوك آي ومخالب بلاك بانثر.",
      "نقل الإمدادات الحرجة بتغطية سريعة من سبايدرمان وبلاك ويدو وسترينج وواندا.",
    ],
  },
  3: {
    titlePrefixes: [
      "ربط برج الإشارة",
      "تطهير أرصفة الميناء",
      "تشغيل قناة الطوارئ",
      "فك تشفير التردد",
      "حماية محطة البث",
    ],
    briefings: [
      "استعادة الاتصالات المقطوعة بين الموانئ والأبراج وتشغيل قنوات الطوارئ الفورية.",
      "تأمين أسطح وأبراج الاتصالات من فرق التخريب وإعادة ربط الشبكة.",
      "إنقاذ مهندس الاتصالات في الميناء وتأمين بيانات الترددات المفقودة.",
      "كشف إشارات العدو الخفية وتدمير بوابات الإنزال حول أبراج البث.",
      "تطهير محطات التقوية تحت القصف الجوي لتثبيت إشارة النجدة.",
    ],
    squadNotes: [
      "تسلق الأبراج وربط الهوائيات عبر سبايدرمان وباتمان وهوك آي.",
      "إمداد المحولات بطاقة الرعد والمفاعل من ثور وأيرون مان.",
      "حماية أرصفة الميناء بواسطة سوبرمان وهالك وكابتن أمريكا وبلاك بانثر.",
      "تتبع الموجات وكشف الإشارات عبر دكتور سترينج وسكارليت ويتش وبلاك ويدو.",
    ],
  },
  4: {
    titlePrefixes: [
      "طوق منطقة الإخلاء",
      "احتواء موجة الفوضى",
      "إنقاذ الضاحية المحاصرة",
      "إغلاق ثغرة التمدد",
      "دفاع الجبهة الشمالية",
    ],
    briefings: [
      "مواجهة الفوضى المتصاعدة في الضواحي المنهارة ومنع توسعها نحو وسط المدينة.",
      "احتواء موجات الغزاة المتتالية وحماية مناطق الإخلاء المليئة بالمدنيين.",
      "إجلاء المحاصرين من الأحياء المتضررة تحت غطاء دفاعي مشترك.",
      "كسر صفوف المهاجمين ومنعهم من اختراق محيط منطقة الإخلاء الآمنة.",
      "القضاء على قادة موجات الفوضى لإعادة الاستقرار إلى الضواحي.",
    ],
    squadNotes: [
      "جدار دفاعي أمامي من هالك وسوبرمان وثور لصد الموجات العاتية.",
      "درع حماية سحري وتكتيكي حول مناطق الإخلاء بقيادة سترينج وواندا وكابتن أمريكا.",
      "انتشال العالقين بسرعة فائقة من سبايدرمان وبلاك ويدو وأيرون مان.",
      "تصفية المتسللين في الضواحي بواسطة باتمان وبلاك بانثر وهوك آي.",
    ],
  },
  5: {
    titlePrefixes: [
      "اختراق الجدار الرقمي",
      "تتبع مصدر الاختراق",
      "استخراج مفتاح التشفير",
      "تجاوز كمين الليزر",
      "كسر الطبقة الدفاعية",
    ],
    briefings: [
      "تعقّب مصدر الاختراق داخل شبكة القبو الرقمي وكسر الطبقات الدفاعية المحيطة به.",
      "تجاوز الكمائن الأمنية والوصول إلى خوادم مفاتيح التشفير المركزية.",
      "إنقاذ محلل الشيفرات واسترداد مفاتيح التشفير من وحدات الحراسة الآلية.",
      "تفكيك منظومات الحماية المتدرجة وإسقاط فرق الحراسة المصفحة.",
      "اختراق الممر الأخير قبل إعادة ضبط مفاتيح القبو الرقمي.",
    ],
    squadNotes: [
      "فك الشيفرات واقتحام المنظومة عبر بلاك ويدو وباتمان وأيرون مان.",
      "تعطيل الكمائن السحرية والرقمية بدعم دكتور سترينج وهوك آي وبلاك بانثر.",
      "كسر الدروع الرقمية بقوة سوبرمان وسكارليت ويتش وثور.",
      "تأمين مؤخرة القبو ومنع تطويق الفريق بواسطة هالك وكاب وسبايدرمان.",
    ],
  },
  6: {
    titlePrefixes: [
      "تثبيت صمام النواة",
      "تبريد قلب المفاعل",
      "كبح الانهيار الحرج",
      "فتح ممر النجاة",
      "الوقفة الحاسمة للـ 12 بطلاً",
    ],
    briefings: [
      "الاندفاع نحو قلب المفاعل لإغلاق النواة والنجاة من الانهيار الوشيك.",
      "تثبيت وحدات التبريد وإسقاط حراس النواة وسط ارتفاع مستويات الطاقة.",
      "حماية مهندسي الإغلاق داخل المفاعل وفتح ممرات النجاة الطارئة.",
      "توجيه قوة الأبطال الـ 12 لكبح انفجار النواة ومنع انهيار المدينة.",
      "تصفية النخبة المدرعة تمهيداً للمواجهة النهائية داخل قلب المفاعل.",
    ],
    squadNotes: [
      "اتحاد الأبطال الـ 12 بالكامل: سترينج وواندا وثور يكبحون طاقة النواة.",
      "أيرون مان وباتمان وبلاك ويدو وهوك آي وسبايدرمان يغلقون صمامات الإغلاق.",
      "سوبرمان وهالك وكاب وبلاك بانثر يحمون ممرات النجاة حتى آخر ثانية.",
      "هجوم مشترك من كل الأبطال الـ 12 لإنهاء الأزمة والنجاة من الانهيار!",
    ],
  },
};

const PATTERN_CYCLE: MissionPattern[] = [
  "shrines_minotaur",
  "ambush_wave",
  "rescue_oracle",
  "gates_ally",
  "phalanx_break",
  "meteor_altar",
  "warlord_gauntlet",
  "ambush_wave",
  "shrines_minotaur",
  "warlord_gauntlet",
  "gates_ally",
  "phalanx_break",
  "rescue_oracle",
  "meteor_altar",
  "ambush_wave",
  "shrines_minotaur",
  "phalanx_break",
  "warlord_gauntlet",
  "meteor_altar",
  "boss_titan",
];

export interface MissionDef {
  id: number;
  chapter: number;
  chapterName: string;
  storyArc: string;
  heroesLink: string;
  heroId: HeroId;
  title: string;
  subtitle: string;
  briefing: string;
  defaultMap: MapTheme;
  pattern: MissionPattern;
  isBossMission: boolean;
}

export const MISSIONS: MissionDef[] = Array.from({ length: 120 }, (_, idx) => {
  const id = idx + 1;
  const chIdx = Math.floor(idx / 20);
  const subIdx = idx % 20;
  const chapter = CHAPTERS[chIdx];
  const flavor = CHAPTER_MISSION_FLAVOR[chapter.chapter];
  const pattern = PATTERN_CYCLE[subIdx];
  const isBoss = subIdx === 19;
  const assignedHeroId = isBoss
    ? chapter.heroId
    : chapter.squadHeroIds[subIdx % chapter.squadHeroIds.length];
  const hero = HEROES[assignedHeroId];
  const titleBase = flavor.titlePrefixes[subIdx % flavor.titlePrefixes.length];
  const squadNote = flavor.squadNotes[subIdx % flavor.squadNotes.length];
  const missionBriefing = isBoss
    ? chapter.bossBriefing
    : `${flavor.briefings[subIdx % flavor.briefings.length]} (${squadNote})`;

  return {
    id,
    chapter: chapter.chapter,
    chapterName: chapter.chapterName,
    storyArc: chapter.storyArc,
    heroesLink: isBoss ? chapter.heroesRole : squadNote,
    heroId: assignedHeroId,
    title: isBoss ? chapter.bossName : `${titleBase} (${id})`,
    subtitle: `الفصل ${chapter.chapter}: ${chapter.chapterName} · مهمة ${subIdx + 1}/20 · ${hero.name}`,
    briefing: missionBriefing,
    defaultMap: chapter.defaultMap,
    pattern,
    isBossMission: isBoss,
  };
});

export interface UpgradeDef {
  id: string;
  title: string;
  description: string;
  statLabel: string;
  accent: "amber" | "emerald" | "sky" | "rose";
}

export const UPGRADES: UpgradeDef[] = [
  {
    id: "chaos_flames",
    title: "شحنة طاقة ستارك",
    description: "تزيد ضرر الهجمات الأساسية بنسبة 28% وتُلحق ضرر حرق مستمر بالأشرار.",
    statLabel: "+28% ضرر + ضرر طاقة",
    accent: "rose",
  },
  {
    id: "whirlwind_chain",
    title: "توسيع مدى الهجوم",
    description: "يزيد مدى ضرباتك ومهاراتك بنسبة 28% لإصابة عدد أكبر من الأعداء.",
    statLabel: "+28% مدى الضربة",
    accent: "amber",
  },
  {
    id: "spartan_vitality",
    title: "مصل الجندي الخارق",
    description: "يرفع الحد الأقصى للصحة بمقدار +45 ويعيد تعبئة صحتك بالكامل فوراً.",
    statLabel: "+45 صحة + شفاء كامل",
    accent: "emerald",
  },
  {
    id: "hermes_step",
    title: "معززات الدفع النانوية",
    description: "تمنحك شحنة مراوغة إضافية وتزيد سرعة حركتك في المعركة بنسبة 16%.",
    statLabel: "+1 مراوغة + 16% سرعة",
    accent: "sky",
  },
  {
    id: "wrath_of_ares",
    title: "مكثف المفاعل القتالي",
    description: "يسرّع شحن القدرة الخارقة بنسبة 45% ويملأ 40% من المقياس فوراً.",
    statLabel: "+45% شحن قدرة خارقة",
    accent: "amber",
  },
  {
    id: "leviathan_edge",
    title: "تطوير أداة البطل (Q)",
    description: "يرفع ضرر سلاح الرمي أو الشباك أو الدرع بنسبة 50% عند الإطلاق والعودة.",
    statLabel: "+50% ضرر الأداة",
    accent: "sky",
  },
  {
    id: "blood_siphon",
    title: "امتصاص الفايبرانيوم",
    description: "يعيد لك +9 نقاط صحة تلقائياً مع كل خصم تهزمه في ساحة القتال.",
    statLabel: "+9 صحة عند القضاء",
    accent: "emerald",
  },
];

export function pickRandomUpgrades(count = 3): UpgradeDef[] {
  const pool = [...UPGRADES];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

export interface LandmarkDef {
  id: string;
  name: string;
  x: number;
  z: number;
  icon: string;
  color: string;
  desc: string;
}

export interface EnterableInteriorDef {
  name: string;
  x: number;
  z: number;
  style: string;
}

export interface HudState {
  hp: number;
  maxHp: number;
  rage: number;
  maxRage: number;
  rageActive: boolean;
  heroId: HeroId;
  mapTheme: MapTheme;
  missionId: number;
  totalMissions: number;
  chapterNumber?: number;
  chapterName?: string;
  storyArc?: string;
  missionTitle: string;
  objectiveText: string;
  objectiveCurrent: number;
  objectiveTarget: number;
  missionElapsed?: number;
  missionTimeLimit?: number;
  score: number;
  highScore: number;
  kills: number;
  combo: number;
  comboRank: ComboRank;
  dashCharges: number;
  maxDashCharges: number;
  isFlying: boolean;
  altitude: number;
  heavyCooldownRatio: number;
  signatureCooldownRatio: number;
  heroPowerCooldownRatio: number;
  parryCooldownRatio: number;
  throwState: "ready" | "out" | "returning";
  cameraMode: "shoulder" | "tactical";
  canExecuteFinisher: boolean;
  bossHp: number;
  bossMaxHp: number;
  bossName: string | null;
  bannerText: string | null;
  allyActive: boolean;
  isRoaming: boolean;
  nextZoneDist: number;
  nextZoneBearing: number;
  nextZoneName: string | null;
  heroStatusText?: string | null;
  defenseActive?: boolean;
  radarX?: number;
  radarZ?: number;
  playerRotY?: number;
  camYaw?: number;
  currentDistrict?: string;
  activeBeaconDist?: number;
  activeBeaconName?: string;
  radarWaypoints?: {
    x: number;
    z: number;
    color: string;
    label?: string;
    type?: "target" | "enemy" | "interior" | "landmark" | "custom";
    icon?: string;
  }[];
  landmarks?: LandmarkDef[];
  interiorsList?: EnterableInteriorDef[];
  isAiming?: boolean;
  aimLocked?: boolean;
  aimTargetName?: string | null;
  aimTargetDist?: number;
  aimTargetHpRatio?: number;
  aimTargetScreenX?: number;
  aimTargetScreenY?: number;
  aimTargetIsAerial?: boolean;
  aimTargetIsSniper?: boolean;
  storyDialogue?: StoryDialogueState | null;
  introActive?: boolean;
  introTitle?: string | null;
  introSubtitle?: string | null;
  introChapterLabel?: string | null;
}

export const INITIAL_HUD: HudState = {
  hp: 148,
  maxHp: 148,
  rage: 35,
  maxRage: 100,
  rageActive: false,
  heroId: "ironman",
  mapTheme: "newyork",
  missionId: 1,
  totalMissions: 120,
  chapterNumber: 1,
  chapterName: "الاستنفار",
  storyArc: "تأمين المقر وقطع التشويش الأولي",
  missionTitle: "رصد التشويش الأولي (1)",
  objectiveText: "",
  objectiveCurrent: 0,
  objectiveTarget: 3,
  missionElapsed: 0,
  missionTimeLimit: 180,
  score: 0,
  highScore: 0,
  kills: 0,
  combo: 0,
  comboRank: "C",
  dashCharges: 2,
  maxDashCharges: 2,
  isFlying: false,
  altitude: 0,
  heavyCooldownRatio: 0,
  signatureCooldownRatio: 0,
  heroPowerCooldownRatio: 0,
  parryCooldownRatio: 0,
  throwState: "ready",
  cameraMode: "shoulder",
  canExecuteFinisher: false,
  bossHp: 0,
  bossMaxHp: 0,
  bossName: null,
  bannerText: null,
  allyActive: false,
  isRoaming: false,
  nextZoneDist: 0,
  nextZoneBearing: 0,
  nextZoneName: null,
  heroStatusText: null,
  defenseActive: false,
  isAiming: false,
  aimLocked: false,
  aimTargetName: null,
  aimTargetDist: 0,
  aimTargetHpRatio: 0,
  aimTargetScreenX: 50,
  aimTargetScreenY: 50,
  aimTargetIsAerial: false,
  aimTargetIsSniper: false,
  storyDialogue: null,
  introActive: false,
  introTitle: null,
  introSubtitle: null,
  introChapterLabel: null,
};

export interface SectorDef {
  name: string;
  x: number;
  z: number;
}

export const SECTORS: SectorDef[] = [
  { name: "مقر الأفنجرز وتايمز سكوير", x: 0, z: -176 },
  { name: "خطوط الإمداد · وول ستريت", x: 176, z: 0 },
  { name: "الموانئ وأبراج الاتصالات", x: 264, z: 176 },
  { name: "الضواحي الشمالية وسنترال بارك", x: -176, z: -176 },
  { name: "القبو الرقمي · سانكتوم", x: -176, z: 176 },
  { name: "قلب المفاعل المركزي · تايمز سكوير", x: 0, z: 0 },
];

export const LOCOMOTION_BADGES: Record<LocomotionType, string> = {
  web_swing: "تأرجح وتسلق",
  fly: "طيران حر",
  bat_glide: "خطاف وتحليق",
  super_leap: "قفز خارق",
  agile: "رشاقة قتالية",
};

export function formatMissionCode(id: number): string {
  const clamped = Math.max(1, Math.min(120, Math.round(id)));
  return `${String(clamped).padStart(3, "0")}/120`;
}

const MISSION_STARS_KEY = "avengers3d_mission_stars_v1";
const CHAMPION_HERO_KEY = "avengers3d_series_champion_v1";

export function loadMissionStars(): Record<number, number> {
  try {
    const raw = localStorage.getItem(MISSION_STARS_KEY);
    return raw ? (JSON.parse(raw) as Record<number, number>) : {};
  } catch {
    return {};
  }
}

export function saveMissionStar(missionId: number, stars: number): Record<number, number> {
  const cur = loadMissionStars();
  const clamped = Math.max(1, Math.min(3, stars));
  cur[missionId] = Math.max(cur[missionId] || 0, clamped);
  try {
    localStorage.setItem(MISSION_STARS_KEY, JSON.stringify(cur));
  } catch {
    // ignore storage errors
  }
  return cur;
}

export function loadSeriesChampionHero(): HeroId | null {
  try {
    const val = localStorage.getItem(CHAMPION_HERO_KEY);
    return val && val in HEROES ? (val as HeroId) : null;
  } catch {
    return null;
  }
}

export function saveSeriesChampionHero(heroId: HeroId): void {
  try {
    localStorage.setItem(CHAMPION_HERO_KEY, heroId);
  } catch {
    // ignore storage errors
  }
}

export type GraphicsQuality = "auto" | "balanced" | "high";
export type TouchMoveStyle = "joystick" | "dpad" | "both";
export type AutoTargetMode = "smart" | "nearest" | "aerial" | "crosshair";

export interface MobileSettings {
  graphics: GraphicsQuality;
  touchMoveStyle: TouchMoveStyle;
  cameraSensitivity: number;
  controlScale: number;
  haptics: boolean;
  autoAimEnabled: boolean;
  autoAimSensitivity: number;
  autoTargetMode: AutoTargetMode;
  autoFaceOnAttack: boolean;
}

export const DEFAULT_MOBILE_SETTINGS: MobileSettings = {
  graphics: "auto",
  touchMoveStyle: "joystick",
  cameraSensitivity: 1.15,
  controlScale: 0.8,
  haptics: true,
  autoAimEnabled: true,
  autoAimSensitivity: 1.25,
  autoTargetMode: "smart",
  autoFaceOnAttack: true,
};

const MOBILE_SETTINGS_KEY = "avengers3d_mobile_settings_v5";

export function isMobileDevice(): boolean {
  if (typeof window === "undefined") return false;
  return (
    navigator.maxTouchPoints > 0 ||
    window.matchMedia("(pointer: coarse)").matches ||
    window.innerWidth < 900
  );
}

export function loadMobileSettings(): MobileSettings {
  try {
    const raw = localStorage.getItem(MOBILE_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_MOBILE_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<MobileSettings>;
    return {
      graphics:
        parsed.graphics === "balanced" || parsed.graphics === "high" || parsed.graphics === "auto"
          ? parsed.graphics
          : DEFAULT_MOBILE_SETTINGS.graphics,
      touchMoveStyle:
        parsed.touchMoveStyle === "joystick" ||
        parsed.touchMoveStyle === "dpad" ||
        parsed.touchMoveStyle === "both"
          ? parsed.touchMoveStyle
          : DEFAULT_MOBILE_SETTINGS.touchMoveStyle,
      cameraSensitivity:
        typeof parsed.cameraSensitivity === "number"
          ? Math.max(0.5, Math.min(2.2, parsed.cameraSensitivity))
          : DEFAULT_MOBILE_SETTINGS.cameraSensitivity,
      controlScale:
        typeof parsed.controlScale === "number"
          ? Math.max(0.5, Math.min(1.25, parsed.controlScale))
          : DEFAULT_MOBILE_SETTINGS.controlScale,
      haptics: typeof parsed.haptics === "boolean" ? parsed.haptics : DEFAULT_MOBILE_SETTINGS.haptics,
      autoAimEnabled:
        typeof parsed.autoAimEnabled === "boolean"
          ? parsed.autoAimEnabled
          : DEFAULT_MOBILE_SETTINGS.autoAimEnabled,
      autoAimSensitivity:
        typeof parsed.autoAimSensitivity === "number"
          ? Math.max(0.4, Math.min(2.0, parsed.autoAimSensitivity))
          : DEFAULT_MOBILE_SETTINGS.autoAimSensitivity,
      autoTargetMode:
        parsed.autoTargetMode === "smart" ||
        parsed.autoTargetMode === "nearest" ||
        parsed.autoTargetMode === "aerial" ||
        parsed.autoTargetMode === "crosshair"
          ? parsed.autoTargetMode
          : DEFAULT_MOBILE_SETTINGS.autoTargetMode,
      autoFaceOnAttack:
        typeof parsed.autoFaceOnAttack === "boolean"
          ? parsed.autoFaceOnAttack
          : DEFAULT_MOBILE_SETTINGS.autoFaceOnAttack,
    };
  } catch {
    return { ...DEFAULT_MOBILE_SETTINGS };
  }
}

export function saveMobileSettings(settings: MobileSettings): void {
  try {
    localStorage.setItem(MOBILE_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage failures
  }
}

export async function requestLandscapeOrientation(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  try {
    const docEl = document.documentElement as any;
    if (!document.fullscreenElement) {
      if (docEl.requestFullscreen) {
        await docEl.requestFullscreen();
      } else if (docEl.webkitRequestFullscreen) {
        await docEl.webkitRequestFullscreen();
      }
    }
    if (screen.orientation && (screen.orientation as any).lock) {
      try {
        await (screen.orientation as any).lock("landscape");
      } catch {
        // orientation lock may require explicit user permission in some browsers
      }
    }
    return true;
  } catch {
    return false;
  }
}


