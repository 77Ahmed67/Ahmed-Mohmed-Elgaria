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
      mobility: "تأرجح وتسلق",
      icon: "web",
    },
    heavyKind: "web_slam",
    signatureKind: "web_bomb",
    toolKind: "web_shot",
    defenseKind: "spider_dodge",
    description:
      "سريع جداً، يتسلق المباني وناطحات السحاب بسهولة، ويتأرجح بالشباك (Space) مع تثبيت الأعداء.",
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
  heroId: HeroId;
  chapterName: string;
  defaultMap: MapTheme;
  bossName: string;
  bossBriefing: string;
}

export const CHAPTERS: ChapterDef[] = [
  {
    chapter: 1,
    heroId: "spiderman",
    chapterName: "فصل سبايدرمان: تايمز سكوير وكوينز",
    defaultMap: "newyork",
    bossName: "راينو المدرع",
    bossBriefing:
      "تأرجح بين ناطحات السحاب في تايمز سكوير بنيويورك وأوقف هجوم راينو وعصاباته.",
  },
  {
    chapter: 2,
    heroId: "superman",
    chapterName: "فصل سوبرمان: سماء مانهاتن العليا",
    defaultMap: "newyork",
    bossName: "الجنرال زود المدرع",
    bossBriefing:
      "حلّق فوق أبراج نيويورك واستخدم أشعة الليزر والنفخة الجليدية ضد غزو زود.",
  },
  {
    chapter: 3,
    heroId: "batman",
    chapterName: "فصل باتمان: أزقة مانهاتن الليلية",
    defaultMap: "newyork",
    bossName: "باين العملاق المدرع",
    bossBriefing:
      "استخدم الخطاف والباتارانغ بين أحياء نيويورك لإسقاط جيش المرتزقة وباين.",
  },
  {
    chapter: 4,
    heroId: "thor",
    chapterName: "فصل ثور: عاصفة وسط نيويورك",
    defaultMap: "newyork",
    bossName: "المدمر الأسغاردي (Destroyer)",
    bossBriefing:
      "حلّق فوق شوارع ميدتاون نيويورك وحطّم الآلة العملاقة بصواعق ميولنير.",
  },
  {
    chapter: 5,
    heroId: "ironman",
    chapterName: "فصل آيرون مان: دفاع برج الأفنجرز",
    defaultMap: "newyork",
    bossName: "أولترون الفولاذي",
    bossBriefing:
      "انطلق من برج الأفنجرز في قلب نيويورك ودمّر أسطول أولترون بأشعة الريبولسور.",
  },
  {
    chapter: 6,
    heroId: "hulk",
    chapterName: "فصل هالك: معركة هارلم وسنترال بارك",
    defaultMap: "newyork",
    bossName: "أبومينيشن المدرع",
    bossBriefing:
      "اقفز فوق حدائق سنترال بارك ومباني نيويورك واسحق الوحوش المدرعة بقبضتيك.",
  },
  {
    chapter: 7,
    heroId: "cap",
    chapterName: "فصل كابتن أمريكا: تحرير بروكلين وميدتاون",
    defaultMap: "newyork",
    bossName: "الجمجمة الحمراء المدرع",
    bossBriefing:
      "قُد الهجوم في جادات نيويورك بدرع الفايبرانيوم المرتد لتحرير الأحياء.",
  },
  {
    chapter: 8,
    heroId: "black_panther",
    chapterName: "فصل بلاك بانثر: حماية سفارة نيويورك",
    defaultMap: "newyork",
    bossName: "كيل مونغر المدرع",
    bossBriefing:
      "دافع عن قطاع واكاندا الدبلوماسي في قلب نيويورك وامتص طاقة الغزاة.",
  },
  {
    chapter: 9,
    heroId: "doctor_strange",
    chapterName: "فصل دكتور سترينج: معبد سانكتوم نيويورك",
    defaultMap: "newyork",
    bossName: "سيد الظلام كايسيليوس",
    bossBriefing:
      "حلّق فوق شوارع غرينتش فيليدج في نيويورك وأغلق بوابات الظلام بتعاويذ الماندالا.",
  },
  {
    chapter: 10,
    heroId: "black_widow",
    chapterName: "فصل بلاك ويدو: عملية وول ستريت السرية",
    defaultMap: "newyork",
    bossName: "تاسك ماستر التكتيكي",
    bossBriefing:
      "أحبط اختراق أحياء المال في نيويورك بالمسدسات والصعقات الكهربائية.",
  },
  {
    chapter: 11,
    heroId: "scarlet_witch",
    chapterName: "فصل سكارليت ويتش: عاصفة الجادة الخامسة",
    defaultMap: "newyork",
    bossName: "أولترون برايم",
    bossBriefing:
      "حلّق بطاقة الفوضى فوق تقاطعات نيويورك وارفع الغزاة في الهواء ثم اسحقهم.",
  },
  {
    chapter: 12,
    heroId: "hawkeye",
    chapterName: "فصل هوك آي: المعركة الكبرى في نيويورك",
    defaultMap: "newyork",
    bossName: "ثانوس غازي المجرات",
    bossBriefing:
      "الوقفة الأخيرة لجميع الأبطال في قلب مدينة نيويورك ضد جيش ثانوس الكامل!",
  },
];

export type MissionPattern =
  | "shrines_minotaur"
  | "rescue_oracle"
  | "ambush_wave"
  | "gates_ally"
  | "phalanx_break"
  | "meteor_altar"
  | "warlord_gauntlet"
  | "boss_titan";

const MISSION_TEMPLATES: {
  pattern: MissionPattern;
  titlePrefix: string;
  briefing: string;
}[] = [
  {
    pattern: "shrines_minotaur",
    titlePrefix: "تدمير مولدات الطاقة",
    briefing: "حطّم مولدات العدو المضيئة بين المباني ثم اهزم قائد الآليات.",
  },
  {
    pattern: "rescue_oracle",
    titlePrefix: "إنقاذ عالم شيلد",
    briefing: "انطلق عبر الشوارع لإنقاذ العالم المحاصر وحمايته من الغزاة.",
  },
  {
    pattern: "ambush_wave",
    titlePrefix: "صد موجات الغزو",
    briefing: "تصدَّ لوحدات الهجوم السريعة وطائرات البلازما المتلاحقة.",
  },
  {
    pattern: "gates_ally",
    titlePrefix: "تدمير بوابات الإنزال",
    briefing: "قاتل بجانب عميل شيلد وحطّم بوابات الغزو قبل وصول التعزيزات.",
  },
  {
    pattern: "phalanx_break",
    titlePrefix: "اختراق فرقة الدروع",
    briefing: "اكسر تشكيلات الدروع التكتيكية باستخدام قدراتك الجوية والخاصة.",
  },
  {
    pattern: "meteor_altar",
    titlePrefix: "تحت القصف الجوي",
    briefing: "حطّم أبراج التشويش الأربع مع تفادي الصواريخ الساقطة من السماء.",
  },
  {
    pattern: "warlord_gauntlet",
    titlePrefix: "مواجهة وحدات النخبة",
    briefing: "اقضِ على قادة الآليات الثقيلة والحراس المدرعين بالتعاون مع حليفك.",
  },
  {
    pattern: "ambush_wave",
    titlePrefix: "معركة قلب المدينة",
    briefing: "قتال واسع النطاق في التقاطع الرئيسي ضد فرق المشاة والوحوش الآلية.",
  },
  {
    pattern: "shrines_minotaur",
    titlePrefix: "تعطيل خطوط الإمداد",
    briefing: "دمّر محطات الشحن المركزية لإضعاف دفاعات زعيم الفصل.",
  },
  {
    pattern: "boss_titan",
    titlePrefix: "معركة الزعيم النهائي",
    briefing: "اقضِ على الحرس المدرع ثم واجه زعيم الفصل في معركة حاسمة.",
  },
];

export interface MissionDef {
  id: number;
  chapter: number;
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
  const chIdx = Math.floor(idx / 10);
  const subIdx = idx % 10;
  const chapter = CHAPTERS[chIdx];
  const tpl = MISSION_TEMPLATES[subIdx];
  const isBoss = subIdx === 9;
  const hero = HEROES[chapter.heroId];
  return {
    id,
    chapter: chapter.chapter,
    heroId: chapter.heroId,
    title: isBoss ? chapter.bossName : `${tpl.titlePrefix} (${id})`,
    subtitle: `${hero.name} · الفصل ${chapter.chapter} — مهمة ${subIdx + 1}/10`,
    briefing: isBoss ? chapter.bossBriefing : tpl.briefing,
    defaultMap: chapter.defaultMap,
    pattern: tpl.pattern,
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
  missionTitle: string;
  objectiveText: string;
  objectiveCurrent: number;
  objectiveTarget: number;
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
}

export const INITIAL_HUD: HudState = {
  hp: 138,
  maxHp: 138,
  rage: 35,
  maxRage: 100,
  rageActive: false,
  heroId: "spiderman",
  mapTheme: "newyork",
  missionId: 1,
  totalMissions: 120,
  missionTitle: "تدمير مولدات الطاقة (1)",
  objectiveText: "",
  objectiveCurrent: 0,
  objectiveTarget: 3,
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
};

export interface SectorDef {
  name: string;
  x: number;
  z: number;
}

export const SECTORS: SectorDef[] = [
  { name: "تايمز سكوير", x: 0, z: 0 },
  { name: "برج الأفنجرز · مانهاتن", x: 0, z: -176 },
  { name: "حديقة سنترال بارك الكبرى", x: -176, z: -176 },
  { name: "جادة وول ستريت والمال", x: 176, z: 0 },
  { name: "ميناء مانهاتن والجسور", x: 264, z: 176 },
  { name: "سانكتوم سانكتوروم · غرينتش", x: -176, z: 176 },
];

export type GraphicsQuality = "auto" | "balanced" | "high";
export type TouchMoveStyle = "joystick" | "dpad" | "both";

export interface MobileSettings {
  graphics: GraphicsQuality;
  touchMoveStyle: TouchMoveStyle;
  cameraSensitivity: number;
  controlScale: number;
  haptics: boolean;
}

export const DEFAULT_MOBILE_SETTINGS: MobileSettings = {
  graphics: "auto",
  touchMoveStyle: "joystick",
  cameraSensitivity: 1.15,
  controlScale: 0.8,
  haptics: true,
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


