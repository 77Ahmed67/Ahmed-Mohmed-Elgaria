import React, { useEffect, useRef, useState } from "react";
import {
  CHAPTERS,
  Difficulty,
  HEROES,
  HERO_LIST,
  HeroId,
  HudState,
  MAPS,
  MISSIONS,
  MapTheme,
  UpgradeDef,
} from "../game/types";
import { AvengersEmblem, HeroEmblem } from "./HeroEmblem";
import { PWAInstallButton } from "./PWAComponents";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronRight,
  Compass,
  Gamepad2,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Video,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";

/* ==================== 1. SPLASH SCREEN ==================== */
export const SplashScreen: React.FC<{
  onEnterHeroes: () => void;
  onQuickStart: () => void;
}> = ({ onEnterHeroes, onQuickStart }) => {
  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-2xl rounded-3xl border border-sky-400/25 bg-gradient-to-b from-slate-900/95 via-slate-950/95 to-black/95 p-7 sm:p-10 shadow-2xl text-center space-y-6">
        <div className="mx-auto w-20 h-20 rounded-2xl bg-gradient-to-br from-sky-500/25 to-red-600/25 border border-sky-400/40 flex items-center justify-center shadow-lg shadow-sky-500/20">
          <AvengersEmblem className="w-12 h-12" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>عالم مفتوح ثلاثي الأبعاد · 12 بطلاً · 120 مهمة</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            أبطال الأفنجرز <span className="text-sky-400">3D</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
            حلّق بين ناطحات السحاب في نيويورك، تأرجح بالشباك فوق تايمز سكوير، أطلق
            أشعة الليزر ومطرقة ميولنير ودرع الفايبرانيوم المرتد في حملة ضخمة من
            120 مهمة قتالية.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 text-xs">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="text-sky-400 font-black text-lg font-mono-num">12</div>
            <div className="text-slate-300 font-semibold">بطلاً بقدرات حصرية</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="text-amber-400 font-black text-lg font-mono-num">120</div>
            <div className="text-slate-300 font-semibold">مهمة وزعماء فصول</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="text-emerald-400 font-black text-lg font-mono-num">6</div>
            <div className="text-slate-300 font-semibold">عوالم وقطاعات مفتوحة</div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={onEnterHeroes}
            className="flex-1 py-3.5 px-6 rounded-2xl bg-gradient-to-l from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-black text-base shadow-lg shadow-sky-500/25 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Swords className="w-5 h-5" />
            <span>استعرض الأبطال والقدرات (12 بطل)</span>
          </button>
          <button
            onClick={onQuickStart}
            className="py-3.5 px-6 rounded-2xl bg-gradient-to-l from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-black text-base shadow-lg shadow-red-600/25 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-5 h-5" />
            <span>دخول سريع للمعركة</span>
          </button>
        </div>

        <div className="flex justify-center pt-1">
          <PWAInstallButton variant="hero" />
        </div>
      </div>
    </div>
  );
};

/* ==================== 2. HERO GALLERY SCREEN ==================== */
export const HeroGalleryScreen: React.FC<{
  selectedHero: HeroId;
  onSelectHero: (id: HeroId) => void;
  onContinueToMission: () => void;
  onBack: () => void;
}> = ({ selectedHero, onSelectHero, onContinueToMission, onBack }) => {
  const hero = HEROES[selectedHero];
  const currentIdx = HERO_LIST.findIndex((h) => h.id === selectedHero);

  const stepHero = (delta: number) => {
    const next = (currentIdx + delta + HERO_LIST.length) % HERO_LIST.length;
    onSelectHero(HERO_LIST[next].id);
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-40 pointer-events-none flex flex-col justify-between p-3 sm:p-5 overflow-y-auto"
    >
      {/* Top Bar */}
      <div className="pointer-events-auto flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-950/80 backdrop-blur-md px-4 py-2.5">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-300 hover:text-white px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
          <span>البداية</span>
        </button>

        <div className="text-center">
          <div className="text-xs text-sky-400 font-bold">معرض الأبطال الخارقين</div>
          <div className="text-sm sm:text-base font-black text-white">
            اختر بطلك قبل الدخول في عالم نيويورك
          </div>
        </div>

        <button
          onClick={onContinueToMission}
          className="px-4 py-2 rounded-xl bg-gradient-to-l from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white text-xs sm:text-sm font-black shadow-lg cursor-pointer flex items-center gap-1.5"
        >
          <span>اختيار المهمة</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Middle: Left Hero Story & Right Hero Stats */}
      <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4 my-auto py-2">
        {/* Story Card */}
        <div className="pointer-events-auto w-full lg:max-w-sm rounded-2xl border border-white/15 bg-slate-950/80 backdrop-blur-md p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center border border-white/20 shrink-0"
              style={{ backgroundColor: `${hero.accentHex}22` }}
            >
              <HeroEmblem heroId={hero.id} className="w-8 h-8" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-400">{hero.origin}</div>
              <h2 className="text-xl font-black text-white">{hero.name}</h2>
              <div className="text-xs font-bold" style={{ color: hero.accentHex }}>
                {hero.title}
              </div>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{hero.story}</p>

          <div className="flex flex-wrap gap-1.5">
            {hero.powerTags.map((tag) => (
              <span
                key={tag}
                className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-white/10 text-slate-100 border border-white/10"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Hero Controls Preview & Stats */}
        <div className="pointer-events-auto w-full lg:max-w-sm rounded-2xl border border-white/15 bg-slate-950/80 backdrop-blur-md p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-amber-300">الترسانة والقدرات القتالية</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => stepHero(-1)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                aria-label="البطل السابق"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => stepHero(1)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                aria-label="البطل التالي"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-xl bg-white/5 border border-white/10 p-2">
              <div className="text-slate-400">الصحة</div>
              <div className="text-base font-black text-emerald-400 font-mono-num">
                {hero.maxHp}
              </div>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-2">
              <div className="text-slate-400">الضرر</div>
              <div className="text-base font-black text-rose-400 font-mono-num">
                {hero.baseDamage}
              </div>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-2">
              <div className="text-slate-400">السرعة</div>
              <div className="text-base font-black text-sky-400 font-mono-num">
                {hero.speed}
              </div>
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between bg-white/5 rounded-lg px-2.5 py-1.5">
              <span className="text-slate-400">السلاح (J / يسار):</span>
              <span className="text-white font-bold">{hero.weaponName}</span>
            </div>
            <div className="flex justify-between bg-white/5 rounded-lg px-2.5 py-1.5">
              <span className="text-slate-400">القوية (K / يمين):</span>
              <span className="text-amber-300 font-bold">{hero.heavySkillName}</span>
            </div>
            <div className="flex justify-between bg-white/5 rounded-lg px-2.5 py-1.5">
              <span className="text-slate-400">المميزة (G):</span>
              <span className="text-sky-300 font-bold">{hero.signatureSkillName}</span>
            </div>
            <div className="flex justify-between bg-white/5 rounded-lg px-2.5 py-1.5">
              <span className="text-slate-400">الأداة (Q):</span>
              <span className="text-emerald-300 font-bold">{hero.toolName}</span>
            </div>
            <div className="flex justify-between bg-white/5 rounded-lg px-2.5 py-1.5">
              <span className="text-slate-400">الخارقة (R):</span>
              <span className="text-rose-300 font-bold">{hero.specialName}</span>
            </div>
            <div className="bg-sky-500/10 border border-sky-400/25 rounded-lg px-2.5 py-2 space-y-0.5">
              <div className="flex justify-between items-center">
                <span className="text-sky-300 font-black">الحصرية (H):</span>
                <span className="text-white font-black">{hero.heroPowerName}</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-snug">{hero.heroPowerDesc}</p>
            </div>
            <div className="bg-emerald-500/10 border border-emerald-400/25 rounded-lg px-2.5 py-1.5 space-y-0.5">
              <span className="text-emerald-300 font-black">الميزة الدائمة: </span>
              <span className="text-[11px] text-slate-200">{hero.passiveDesc}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 12-Hero Strip */}
      <div className="pointer-events-auto rounded-2xl border border-white/15 bg-slate-950/85 backdrop-blur-md p-2.5">
        <div className="flex gap-2 overflow-x-auto scrollbar-thin pb-1">
          {HERO_LIST.map((h) => {
            const active = h.id === selectedHero;
            return (
              <button
                key={h.id}
                onClick={() => onSelectHero(h.id)}
                className={`shrink-0 flex items-center gap-2 px-3 py-2 rounded-xl border transition cursor-pointer ${
                  active
                    ? "bg-white/15 border-sky-400 text-white shadow-md shadow-sky-500/20"
                    : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                }`}
              >
                <HeroEmblem heroId={h.id} className="w-6 h-6 shrink-0" />
                <span className="text-xs font-extrabold whitespace-nowrap">{h.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ==================== 3. MISSION & WORLD SELECT SCREEN ==================== */
export const TitleMissionScreen: React.FC<{
  selectedHero: HeroId;
  selectedMap: MapTheme;
  selectedMissionId: number;
  difficulty: Difficulty;
  highScore: number;
  muted: boolean;
  onSelectHero: (id: HeroId) => void;
  onSelectMap: (map: MapTheme) => void;
  onSelectMission: (id: number) => void;
  onSelectDifficulty: (d: Difficulty) => void;
  onToggleMute: () => void;
  onBackToHeroes: () => void;
  onLaunchMission: () => void;
}> = ({
  selectedHero,
  selectedMap,
  selectedMissionId,
  difficulty,
  highScore,
  muted,
  onSelectHero,
  onSelectMap,
  onSelectMission,
  onSelectDifficulty,
  onToggleMute,
  onBackToHeroes,
  onLaunchMission,
}) => {
  const mission = MISSIONS[selectedMissionId - 1] || MISSIONS[0];
  const [activeChapter, setActiveChapter] = useState(mission.chapter);

  useEffect(() => {
    setActiveChapter(mission.chapter);
  }, [mission.chapter]);

  const chapterMissions = MISSIONS.filter((m) => m.chapter === activeChapter);
  const hero = HEROES[selectedHero];
  const mapDef = MAPS[selectedMap];

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-40 pointer-events-none flex flex-col justify-between p-3 sm:p-5 overflow-y-auto"
    >
      {/* Top Header */}
      <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/15 bg-slate-950/85 backdrop-blur-md px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToHeroes}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
            <span>الأبطال</span>
          </button>
          <div className="flex items-center gap-2">
            <HeroEmblem heroId={selectedHero} className="w-7 h-7" />
            <div>
              <div className="text-sm font-black text-white">{hero.name}</div>
              <div className="text-[11px] text-sky-400 font-bold">{mapDef.name}</div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <PWAInstallButton variant="compact" />
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-black">
            <Trophy className="w-4 h-4" />
            <span className="font-mono-num">أعلى نتيجة: {highScore.toLocaleString()}</span>
          </div>
          <button
            onClick={onToggleMute}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
            title={muted ? "تشغيل الصوت" : "كتم الصوت"}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Selection Panel */}
      <div className="pointer-events-auto my-auto grid grid-cols-1 lg:grid-cols-12 gap-4 py-3">
        {/* Chapters & 120 Missions Selector */}
        <div className="lg:col-span-8 rounded-2xl border border-white/15 bg-slate-950/88 backdrop-blur-md p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-black text-white">
              خريطة الحملة — 12 فصلاً (120 مهمة)
            </h2>
            <span className="text-xs font-bold text-sky-400">
              المهمة المحددة: #{selectedMissionId}
            </span>
          </div>

          {/* 12 Chapters Tabs */}
          <div className="flex gap-1.5 overflow-x-auto scrollbar-thin pb-1">
            {CHAPTERS.map((ch) => {
              const isAct = ch.chapter === activeChapter;
              return (
                <button
                  key={ch.chapter}
                  onClick={() => {
                    setActiveChapter(ch.chapter);
                    onSelectMission((ch.chapter - 1) * 10 + 1);
                    onSelectHero(ch.heroId);
                  }}
                  className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    isAct
                      ? "bg-sky-500/25 border-sky-400 text-white"
                      : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  <HeroEmblem heroId={ch.heroId} className="w-4 h-4" />
                  <span>فصل {ch.chapter}</span>
                </button>
              );
            })}
          </div>

          {/* 10 Missions of Active Chapter */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {chapterMissions.map((m) => {
              const selected = m.id === selectedMissionId;
              return (
                <button
                  key={m.id}
                  onClick={() => onSelectMission(m.id)}
                  className={`p-2.5 rounded-xl border text-right transition cursor-pointer ${
                    selected
                      ? "bg-gradient-to-br from-red-600/35 to-amber-500/25 border-amber-400 text-white"
                      : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono-num">
                    <span className="font-black text-sky-400">#{m.id}</span>
                    {m.isBossMission && (
                      <span className="px-1.5 py-0.5 rounded bg-rose-500/30 text-rose-200 font-bold text-[10px]">
                        زعيم
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-bold mt-1 line-clamp-2">{m.title}</div>
                </button>
              );
            })}
          </div>

          {/* Map Themes */}
          <div className="pt-2 border-t border-white/10 space-y-2">
            <div className="text-xs font-black text-slate-300">اختر خريطة العالم المفتوح:</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(Object.keys(MAPS) as MapTheme[]).map((theme) => {
                const md = MAPS[theme];
                const act = theme === selectedMap;
                return (
                  <button
                    key={theme}
                    onClick={() => onSelectMap(theme)}
                    className={`p-2.5 rounded-xl border text-right transition cursor-pointer ${
                      act
                        ? "bg-white/15 border-sky-400 text-white"
                        : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    <div className="text-xs font-black">{md.name}</div>
                    <div className="text-[10px] text-slate-400 truncate">{md.subtitle}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Mission Briefing & Launch */}
        <div className="lg:col-span-4 rounded-2xl border border-white/15 bg-slate-950/88 backdrop-blur-md p-4 sm:p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-500/20 border border-red-400/30 text-red-300 text-xs font-black">
              <span>{mission.subtitle}</span>
            </div>
            <h3 className="text-xl font-black text-white">{mission.title}</h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {mission.briefing}
            </p>

            {/* Quick Hero Override */}
            <div className="space-y-1.5 pt-2 border-t border-white/10">
              <div className="text-xs font-bold text-slate-400">البطل النشط:</div>
              <div className="flex gap-1.5 overflow-x-auto scrollbar-thin pb-1">
                {HERO_LIST.map((h) => (
                  <button
                    key={h.id}
                    onClick={() => onSelectHero(h.id)}
                    title={h.name}
                    className={`shrink-0 p-1.5 rounded-xl border transition cursor-pointer ${
                      h.id === selectedHero
                        ? "bg-white/20 border-sky-400"
                        : "bg-white/5 border-white/10 opacity-75 hover:opacity-100"
                    }`}
                  >
                    <HeroEmblem heroId={h.id} className="w-6 h-6" />
                  </button>
                ))}
              </div>
              <div className="rounded-xl bg-sky-500/10 border border-sky-400/25 px-2.5 py-2 text-[11px] space-y-0.5">
                <div className="font-black text-sky-300">
                  {hero.name} · {hero.heroPowerName}
                </div>
                <div className="text-slate-300 leading-snug">{hero.heroPowerDesc}</div>
                <div className="text-emerald-300 font-bold pt-0.5">{hero.passiveDesc}</div>
              </div>
            </div>

            {/* Difficulty */}
            <div className="space-y-1.5 pt-2 border-t border-white/10">
              <div className="text-xs font-bold text-slate-400">مستوى الصعوبة:</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => onSelectDifficulty("spartan")}
                  className={`py-2 px-3 rounded-xl border text-xs font-black cursor-pointer ${
                    difficulty === "spartan"
                      ? "bg-sky-500/25 border-sky-400 text-white"
                      : "bg-white/5 border-white/10 text-slate-300"
                  }`}
                >
                  بطل خارق (متوازن)
                </button>
                <button
                  onClick={() => onSelectDifficulty("god")}
                  className={`py-2 px-3 rounded-xl border text-xs font-black cursor-pointer ${
                    difficulty === "god"
                      ? "bg-rose-500/25 border-rose-400 text-white"
                      : "bg-white/5 border-white/10 text-slate-300"
                  }`}
                >
                  أسطوري (تحدٍ قاسٍ)
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={onLaunchMission}
            className="w-full py-4 rounded-2xl bg-gradient-to-l from-red-600 via-orange-600 to-amber-500 hover:brightness-110 text-white font-black text-base shadow-xl shadow-red-600/30 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-5 h-5" />
            <span>ابدأ المهمة الآن ({mission.id}/120)</span>
          </button>
        </div>
      </div>

      {/* Controls Hint */}
      <div className="pointer-events-auto rounded-2xl border border-white/10 bg-slate-950/75 px-4 py-2 text-[11px] sm:text-xs text-slate-300 flex flex-wrap justify-center gap-x-4 gap-y-1">
        <span><strong className="text-white">WASD / الأسهم:</strong> حركة</span>
        <span><strong className="text-white">سحب الماوس أو Z / X:</strong> تدوير الكاميرا</span>
        <span><strong className="text-white">Space:</strong> طيران / تأرجح بالشباك / قفز</span>
        <span><strong className="text-white">C:</strong> هبوط</span>
        <span><strong className="text-white">يسار / J:</strong> هجوم</span>
        <span><strong className="text-white">يمين / K:</strong> مهارة قوية</span>
        <span><strong className="text-white">Q:</strong> أداة البطل</span>
        <span><strong className="text-white">E:</strong> صد</span>
        <span><strong className="text-white">G:</strong> قدرة مميزة</span>
        <span><strong className="text-white">H:</strong> قدرة حصرية للبطل</span>
        <span><strong className="text-white">R:</strong> خارقة</span>
        <span><strong className="text-white">F:</strong> إعدام نهائي</span>
      </div>
    </div>
  );
};

/* ==================== 4. GAMEPLAY HUD (DESKTOP + TOUCH) ==================== */
export const GameHud: React.FC<{
  hud: HudState;
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onToggleCamera: () => void;
  onTouchMove: (x: number, y: number) => void;
  onLightAttack: () => void;
  onHeavyAttack: () => void;
  onToolThrow: () => void;
  onDefense: (active: boolean) => void;
  onSignature: () => void;
  onHeroPower: () => void;
  onRage: () => void;
  onDash: () => void;
  onFinisher: () => void;
  onFlight: () => void;
  onAscend: (active: boolean) => void;
  onDescend: (active: boolean) => void;
}> = ({
  hud,
  muted,
  onToggleMute,
  onPause,
  onToggleCamera,
  onTouchMove,
  onLightAttack,
  onHeavyAttack,
  onToolThrow,
  onDefense,
  onSignature,
  onHeroPower,
  onRage,
  onDash,
  onFinisher,
  onFlight,
  onAscend,
  onDescend,
}) => {
  const hero = HEROES[hud.heroId];
  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const ragePct = Math.max(0, Math.min(100, (hud.rage / Math.max(1, hud.maxRage)) * 100));
  const joyRef = useRef<HTMLDivElement>(null);
  const [joyOffset, setJoyOffset] = useState({ x: 0, y: 0 });
  const [joyActive, setJoyActive] = useState(false);
  const [showMovePad, setShowMovePad] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return (
      navigator.maxTouchPoints > 0 ||
      window.matchMedia("(pointer: coarse)").matches ||
      window.innerWidth < 768
    );
  });

  const handleJoystick = (clientX: number, clientY: number) => {
    const el = joyRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.38;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const d = Math.hypot(dx, dy);
    if (d > maxR) {
      dx = (dx / d) * maxR;
      dy = (dy / d) * maxR;
    }
    setJoyOffset({ x: dx, y: dy });
    onTouchMove(dx / maxR, dy / maxR);
  };

  const resetJoystick = () => {
    setJoyActive(false);
    setJoyOffset({ x: 0, y: 0 });
    onTouchMove(0, 0);
  };

  return (
    <div dir="rtl" className="fixed inset-0 z-30 pointer-events-none select-none flex flex-col justify-between p-3 sm:p-4">
      {/* TOP HUD */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* Player HP, Rage, Hero */}
        <div className="pointer-events-auto rounded-2xl border border-white/15 bg-slate-950/80 p-3 min-w-[230px] sm:min-w-[270px] space-y-2 shadow-xl">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <HeroEmblem heroId={hud.heroId} className="w-7 h-7" />
              <div>
                <div className="text-xs sm:text-sm font-black text-white">{hero.name}</div>
                <div className="text-[10px] text-slate-400 font-bold">
                  {hud.isFlying ? `في الجو (${hud.altitude}م)` : "على الأرض"}
                </div>
              </div>
            </div>
            <div className="flex gap-1">
              {Array.from({ length: hud.maxDashCharges }).map((_, idx) => (
                <span
                  key={idx}
                  className={`w-2.5 h-2.5 rounded-full ${
                    idx < hud.dashCharges ? "bg-sky-400" : "bg-slate-700"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* HP Bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-bold">
              <span className="text-emerald-400">الصحة</span>
              <span className="text-white font-mono-num">
                {hud.hp} / {hud.maxHp}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-l from-emerald-400 to-green-600 transition-all duration-150"
                style={{ width: `${hpPct}%` }}
              />
            </div>
          </div>

          {/* Rage / Special Bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-bold">
              <span className="text-amber-400">{hero.buttons.special} (R)</span>
              <span className="text-amber-200 font-mono-num">{hud.rage}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-l from-amber-300 via-orange-500 to-red-500 transition-all duration-150"
                style={{ width: `${ragePct}%` }}
              />
            </div>
          </div>
          {hud.heroStatusText && (
            <div className="rounded-lg bg-sky-500/15 border border-sky-400/30 px-2 py-1 text-[10px] font-black text-sky-200 text-center">
              {hud.heroStatusText}
            </div>
          )}
        </div>

        {/* Mission Objective + Boss Bar */}
        <div className="flex flex-col items-center gap-2 max-w-md mx-auto">
          <div className="rounded-2xl border border-white/15 bg-slate-950/80 px-4 py-2 text-center shadow-lg">
            <div className="text-[11px] font-black text-sky-400">
              مهمة {hud.missionId} / {hud.totalMissions} · {hud.missionTitle}
            </div>
            <div className="text-xs sm:text-sm font-bold text-white mt-0.5">
              {hud.objectiveText}{" "}
              {!hud.isRoaming && (
                <span className="text-amber-300 font-mono-num">
                  ({hud.objectiveCurrent}/{hud.objectiveTarget})
                </span>
              )}
            </div>
          </div>

          {/* Roaming Portal Compass */}
          {hud.isRoaming && hud.nextZoneName && (
            <div className="rounded-xl border border-sky-400/40 bg-sky-950/85 px-3.5 py-1.5 flex items-center gap-2 text-xs font-black text-sky-200 shadow-lg">
              <Compass
                className="w-4 h-4 text-sky-400"
                style={{ transform: `rotate(${hud.nextZoneBearing}deg)` }}
              />
              <span>
                بوابة {hud.nextZoneName} على بُعد{" "}
                <strong className="font-mono-num text-white">{hud.nextZoneDist}م</strong>
              </span>
            </div>
          )}

          {/* Boss HP Bar */}
          {hud.bossHp > 0 && hud.bossMaxHp > 0 && (
            <div className="w-64 sm:w-80 rounded-xl border border-rose-500/40 bg-slate-950/90 p-2.5 shadow-xl">
              <div className="flex justify-between text-xs font-black text-rose-300 mb-1">
                <span>{hud.bossName}</span>
                <span className="font-mono-num">
                  {hud.bossHp} / {hud.bossMaxHp}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-l from-rose-500 to-red-700"
                  style={{ width: `${(hud.bossHp / hud.bossMaxHp) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Score, Combo, Camera, Audio, Pad Toggle, Pause */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowMovePad((v) => !v)}
              className={`p-2 rounded-xl border transition cursor-pointer ${
                showMovePad
                  ? "border-sky-400 bg-sky-500/25 text-sky-200"
                  : "border-white/15 bg-slate-950/85 text-slate-200 hover:text-white"
              }`}
              title="إظهار / إخفاء أزرار الحركة على الشاشة"
            >
              <Gamepad2 className="w-4 h-4" />
            </button>
            <button
              onClick={onToggleCamera}
              className="p-2 rounded-xl border border-white/15 bg-slate-950/85 text-slate-200 hover:text-white cursor-pointer"
              title="تبديل الكاميرا (V)"
            >
              <Video className="w-4 h-4" />
            </button>
            <button
              onClick={onToggleMute}
              className="p-2 rounded-xl border border-white/15 bg-slate-950/85 text-slate-200 hover:text-white cursor-pointer"
              title="الصوت"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              onClick={onPause}
              className="px-3 py-2 rounded-xl border border-white/15 bg-slate-950/85 text-xs font-black text-white hover:bg-slate-900 cursor-pointer"
            >
              إيقاف (Esc)
            </button>
          </div>

          <div className="rounded-2xl border border-white/15 bg-slate-950/80 px-3.5 py-2 text-left space-y-0.5">
            <div className="text-xs font-black text-amber-300 font-mono-num">
              {hud.score.toLocaleString()} نقطة
            </div>
            <div className="text-[11px] text-slate-300 font-mono-num">
              الخصوم: {hud.kills} {hud.combo > 1 ? `· كومبو ${hud.combo}x (${hud.comboRank})` : ""}
            </div>
          </div>
        </div>
      </div>

      {/* CENTER BANNER / FINISHER PROMPT */}
      <div className="flex flex-col items-center justify-center gap-3 my-auto">
        {hud.bannerText && (
          <div className="px-5 py-2.5 rounded-2xl border border-amber-400/40 bg-slate-950/90 text-amber-200 text-sm sm:text-base font-black shadow-2xl">
            {hud.bannerText}
          </div>
        )}
        {hud.canExecuteFinisher && (
          <button
            onClick={onFinisher}
            className="pointer-events-auto px-5 py-2.5 rounded-2xl bg-gradient-to-l from-amber-500 to-red-600 text-white font-black text-sm shadow-xl border border-amber-300 cursor-pointer"
          >
            اضغط F — تنفيذ ضربة قاضية!
          </button>
        )}
      </div>

      {/* BOTTOM ACTION BAR + ON-SCREEN MOVEMENT CONTROLS (LTR so Move is ALWAYS Left & Combat is Right) */}
      <div dir="ltr" className="flex items-end justify-between gap-3">
        {/* Left: Virtual Joystick + D-Pad Movement Controls */}
        {showMovePad ? (
          <div className="pointer-events-auto flex items-end gap-2.5">
            {/* Pointer-Capture Virtual Joystick */}
            <div
              ref={joyRef}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setJoyActive(true);
                handleJoystick(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (joyActive) handleJoystick(e.clientX, e.clientY);
              }}
              onPointerUp={resetJoystick}
              onPointerCancel={resetJoystick}
              className="w-28 h-28 rounded-full border-2 border-sky-400/40 bg-slate-950/70 relative flex items-center justify-center touch-none cursor-grab active:cursor-grabbing shadow-xl"
            >
              <div className="absolute inset-2 rounded-full border border-white/10 pointer-events-none" />
              <div
                className="w-11 h-11 rounded-full bg-sky-400/85 border-2 border-white/70 shadow-lg pointer-events-none"
                style={{ transform: `translate(${joyOffset.x}px, ${joyOffset.y}px)` }}
              />
            </div>

            {/* Crisp 4-Way D-Pad + Vertical Ascend / Descend */}
            <div className="flex flex-col items-center gap-1 bg-slate-950/70 border border-white/15 rounded-2xl p-1.5 shadow-xl">
              <button
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  onTouchMove(0, -1);
                }}
                onPointerUp={() => onTouchMove(0, 0)}
                onPointerCancel={() => onTouchMove(0, 0)}
                className="w-9 h-9 rounded-xl bg-white/10 active:bg-sky-500/60 flex items-center justify-center text-white touch-none cursor-pointer"
                aria-label="أمام"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1">
                <button
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    onTouchMove(-1, 0);
                  }}
                  onPointerUp={() => onTouchMove(0, 0)}
                  onPointerCancel={() => onTouchMove(0, 0)}
                  className="w-9 h-9 rounded-xl bg-white/10 active:bg-sky-500/60 flex items-center justify-center text-white touch-none cursor-pointer"
                  aria-label="يسار"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    onTouchMove(0, 1);
                  }}
                  onPointerUp={() => onTouchMove(0, 0)}
                  onPointerCancel={() => onTouchMove(0, 0)}
                  className="w-9 h-9 rounded-xl bg-white/10 active:bg-sky-500/60 flex items-center justify-center text-white touch-none cursor-pointer"
                  aria-label="خلف"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    onTouchMove(1, 0);
                  }}
                  onPointerUp={() => onTouchMove(0, 0)}
                  onPointerCancel={() => onTouchMove(0, 0)}
                  className="w-9 h-9 rounded-xl bg-white/10 active:bg-sky-500/60 flex items-center justify-center text-white touch-none cursor-pointer"
                  aria-label="يمين"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center gap-1 pt-0.5">
                <button
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    onAscend(true);
                  }}
                  onPointerUp={() => onAscend(false)}
                  onPointerCancel={() => onAscend(false)}
                  className="px-2.5 py-1 rounded-lg bg-sky-600/80 active:bg-sky-400 text-[10px] font-black text-white touch-none cursor-pointer"
                >
                  صعود
                </button>
                <button
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    onDescend(true);
                  }}
                  onPointerUp={() => onDescend(false)}
                  onPointerCancel={() => onDescend(false)}
                  className="px-2.5 py-1 rounded-lg bg-slate-700/85 active:bg-slate-500 text-[10px] font-black text-white touch-none cursor-pointer"
                >
                  هبوط
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="hidden md:block" />
        )}

        {/* Center Desktop Skill Action Bar */}
        <div
          dir="rtl"
          className="pointer-events-auto mx-auto hidden md:flex flex-wrap justify-center items-center gap-1.5 rounded-2xl border border-white/15 bg-slate-950/85 px-2.5 py-2 shadow-2xl"
        >
          <SkillButton label={hero.buttons.attack} hotkey="J" onClick={onLightAttack} />
          <SkillButton
            label={hero.buttons.heavy}
            hotkey="K"
            cooldownRatio={hud.heavyCooldownRatio}
            onClick={onHeavyAttack}
          />
          <SkillButton
            label={hero.buttons.tool}
            hotkey="Q"
            disabled={hud.throwState !== "ready"}
            onClick={onToolThrow}
          />
          <SkillButton
            label={hero.buttons.defense}
            hotkey="E"
            cooldownRatio={0}
            active={hud.defenseActive}
            onPointerDown={() => onDefense(true)}
            onPointerUp={() => onDefense(false)}
            onPointerLeave={() => onDefense(false)}
            onPointerCancel={() => onDefense(false)}
          />
          <SkillButton
            label={hero.buttons.signature}
            hotkey="G"
            cooldownRatio={0}
            active
            onClick={onSignature}
          />
          <SkillButton
            label={hero.buttons.heroPower}
            hotkey="H"
            cooldownRatio={hud.heroPowerCooldownRatio}
            ultimateReady={hud.heroPowerCooldownRatio <= 0.02}
            onClick={onHeroPower}
          />
          <SkillButton
            label={hero.buttons.mobility}
            hotkey="Space"
            active={hud.isFlying}
            onClick={onFlight}
          />
          <SkillButton label="مراوغة" hotkey="Shift" onClick={onDash} />
          <SkillButton
            label={hero.buttons.special}
            hotkey="R"
            highlight={hud.rage >= hud.maxRage}
            disabled={hud.rage < hud.maxRage}
            onClick={onRage}
          />
        </div>

        {/* Right: Touch / Tablet Combat Action Pad */}
        <div dir="rtl" className="pointer-events-auto md:hidden grid grid-cols-3 gap-1.5">
          <button
            onClick={onLightAttack}
            className="px-2.5 py-2 rounded-xl bg-red-600/90 text-white text-[11px] font-black active:scale-95"
          >
            {hero.buttons.attack}
          </button>
          <button
            onClick={onHeavyAttack}
            className="px-2.5 py-2 rounded-xl bg-amber-600/90 text-white text-[11px] font-black active:scale-95"
          >
            {hero.buttons.heavy}
          </button>
          <button
            onClick={onSignature}
            className="px-2.5 py-2 rounded-xl bg-sky-600/90 text-white text-[11px] font-black active:scale-95"
          >
            {hero.buttons.signature}
          </button>
          <button
            onClick={onHeroPower}
            disabled={hud.heroPowerCooldownRatio > 0.02}
            className={`px-2.5 py-2 rounded-xl text-white text-[11px] font-black active:scale-95 ${
              hud.heroPowerCooldownRatio > 0.02 ? "bg-slate-700/80 text-slate-400" : "bg-fuchsia-600/90"
            }`}
          >
            {hero.buttons.heroPower}
          </button>
          <button
            onClick={onToolThrow}
            className="px-2.5 py-2 rounded-xl bg-emerald-600/90 text-white text-[11px] font-black active:scale-95"
          >
            {hero.buttons.tool}
          </button>
          <button
            onClick={onFlight}
            className="px-2.5 py-2 rounded-xl bg-indigo-600/90 text-white text-[11px] font-black active:scale-95"
          >
            {hero.buttons.mobility}
          </button>
          <button
            onClick={onDash}
            className="px-2.5 py-2 rounded-xl bg-slate-800/90 text-white text-[11px] font-black active:scale-95"
          >
            اندفاع
          </button>
          <button
            onPointerDown={() => onDefense(true)}
            onPointerUp={() => onDefense(false)}
            onPointerLeave={() => onDefense(false)}
            onPointerCancel={() => onDefense(false)}
            className={`px-2.5 py-2 rounded-xl text-white text-[11px] font-black active:scale-95 ${
              hud.defenseActive ? "bg-teal-500 ring-2 ring-teal-300" : "bg-teal-700/90"
            }`}
          >
            {hero.buttons.defense}
          </button>
          <button
            onClick={onRage}
            disabled={hud.rage < hud.maxRage}
            className={`px-2.5 py-2 rounded-xl text-white text-[11px] font-black active:scale-95 ${
              hud.rage >= hud.maxRage ? "bg-orange-500" : "bg-slate-900/85 text-slate-500"
            }`}
          >
            {hero.buttons.special}
          </button>
        </div>
      </div>
    </div>
  );
};

const SkillButton: React.FC<{
  label: string;
  hotkey: string;
  cooldownRatio?: number;
  disabled?: boolean;
  highlight?: boolean;
  ultimateReady?: boolean;
  active?: boolean;
  onClick?: () => void;
  onPointerDown?: () => void;
  onPointerUp?: () => void;
  onPointerLeave?: () => void;
  onPointerCancel?: () => void;
}> = ({
  label,
  hotkey,
  cooldownRatio = 0,
  disabled = false,
  highlight = false,
  ultimateReady = false,
  active = false,
  onClick,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
}) => {
  const onCd = cooldownRatio > 0.02;
  return (
    <button
      onClick={onClick}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerLeave}
      onPointerCancel={onPointerCancel}
      disabled={disabled || onCd}
      className={`relative overflow-hidden px-2 py-1.5 rounded-xl border text-center min-w-[60px] transition cursor-pointer ${
        highlight
          ? "bg-amber-500/30 border-amber-400 text-amber-200"
          : ultimateReady
          ? "bg-gradient-to-t from-fuchsia-600/35 to-sky-500/25 border-fuchsia-400/80 text-white shadow-md shadow-fuchsia-500/20"
          : active
          ? "bg-sky-500/30 border-sky-400 text-white"
          : onCd || disabled
          ? "bg-slate-900/80 border-white/10 text-slate-500"
          : "bg-white/10 border-white/15 text-white hover:bg-white/15"
      }`}
    >
      {onCd && (
        <div
          className="absolute inset-x-0 bottom-0 bg-slate-950/75"
          style={{ height: `${Math.min(100, cooldownRatio * 100)}%` }}
        />
      )}
      <div className="relative z-10 text-[10px] font-mono-num text-sky-400 font-bold">
        {hotkey}
      </div>
      <div className="relative z-10 text-[11px] font-extrabold whitespace-nowrap">{label}</div>
    </button>
  );
};

/* ==================== 5. PAUSE MODAL ==================== */
export const PauseModal: React.FC<{
  onResume: () => void;
  onRestart: () => void;
  onExit: () => void;
}> = ({ onResume, onRestart, onExit }) => (
  <div dir="rtl" className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
    <div className="w-full max-w-sm rounded-3xl border border-white/15 bg-slate-950 p-6 text-center space-y-4 shadow-2xl">
      <Shield className="w-10 h-10 text-sky-400 mx-auto" />
      <h2 className="text-2xl font-black text-white">إيقاف مؤقت</h2>
      <div className="space-y-2.5">
        <button
          onClick={onResume}
          className="w-full py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-black cursor-pointer"
        >
          متابعة القتال
        </button>
        <button
          onClick={onRestart}
          className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold cursor-pointer"
        >
          إعادة المهمة الحالية
        </button>
        <PWAInstallButton variant="menu" />
        <button
          onClick={onExit}
          className="w-full py-3 rounded-xl bg-rose-600/80 hover:bg-rose-500 text-white font-bold cursor-pointer"
        >
          العودة للقائمة الرئيسية
        </button>
      </div>
    </div>
  </div>
);

/* ==================== 6. STARK UPGRADE MODAL ==================== */
export const UpgradeModal: React.FC<{
  missionId: number;
  upgrades: UpgradeDef[];
  onSelect: (id: string) => void;
}> = ({ missionId, upgrades, onSelect }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "1" && upgrades[0]) onSelect(upgrades[0].id);
      if (e.key === "2" && upgrades[1]) onSelect(upgrades[1].id);
      if (e.key === "3" && upgrades[2]) onSelect(upgrades[2].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [upgrades, onSelect]);

  return (
    <div dir="rtl" className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-3xl rounded-3xl border border-amber-400/30 bg-slate-950 p-6 sm:p-8 space-y-5 shadow-2xl">
        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-black">
            <Zap className="w-3.5 h-3.5" />
            <span>تم إكمال المهمة #{missionId} بنجاح!</span>
          </div>
          <h2 className="text-2xl font-black text-white">اختر ترقية ستارك قبل الانطلاق</h2>
          <p className="text-xs text-slate-400">اضغط 1 أو 2 أو 3 أو اختر البطاقة بالماوس</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {upgrades.map((u, idx) => (
            <button
              key={u.id}
              onClick={() => onSelect(u.id)}
              className="text-right rounded-2xl border border-white/15 bg-white/5 hover:bg-white/10 hover:border-amber-400 p-4 space-y-2.5 transition cursor-pointer flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[11px] font-black font-mono-num">
                    #{idx + 1}
                  </span>
                  <span className="text-[11px] font-black text-sky-400">{u.statLabel}</span>
                </div>
                <h3 className="text-base font-black text-white">{u.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{u.description}</p>
              </div>
              <div className="pt-2 text-xs font-black text-amber-300">تثبيت الترقية ←</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ==================== 7. VICTORY / GAME OVER MODAL ==================== */
export const ResultModal: React.FC<{
  victory: boolean;
  hud: HudState;
  onRetry: () => void;
  onReturnToTitle: () => void;
}> = ({ victory, hud, onRetry, onReturnToTitle }) => (
  <div dir="rtl" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
    <div className="w-full max-w-md rounded-3xl border border-white/15 bg-slate-950 p-7 text-center space-y-5 shadow-2xl">
      <div
        className={`mx-auto w-16 h-16 rounded-2xl flex items-center justify-center ${
          victory ? "bg-amber-500/20 text-amber-400" : "bg-rose-500/20 text-rose-400"
        }`}
      >
        {victory ? <Trophy className="w-9 h-9" /> : <RotateCcw className="w-9 h-9" />}
      </div>

      <div className="space-y-1">
        <h2 className="text-2xl font-black text-white">
          {victory ? "انتصار أسطوري للأفنجرز!" : "سقط البطل في المعركة"}
        </h2>
        <p className="text-xs sm:text-sm text-slate-300">
          {victory
            ? "لقد حررت نيويورك وأتممت حملة الـ 120 مهمة بالكامل!"
            : `توقفت عند المهمة #${hud.missionId} — أعد المحاولة لإسقاط الغزاة.`}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2 text-xs">
        <div className="rounded-xl bg-white/5 p-3">
          <div className="text-slate-400">النتيجة</div>
          <div className="text-base font-black text-amber-300 font-mono-num">
            {hud.score.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl bg-white/5 p-3">
          <div className="text-slate-400">أعلى رقم</div>
          <div className="text-base font-black text-sky-400 font-mono-num">
            {hud.highScore.toLocaleString()}
          </div>
        </div>
        <div className="rounded-xl bg-white/5 p-3">
          <div className="text-slate-400">الأعداء</div>
          <div className="text-base font-black text-emerald-400 font-mono-num">
            {hud.kills}
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <button
          onClick={onRetry}
          className="flex-1 py-3 rounded-xl bg-gradient-to-l from-red-600 to-amber-600 text-white font-black cursor-pointer"
        >
          {victory ? "العب من جديد" : "إعادة المهمة"}
        </button>
        <button
          onClick={onReturnToTitle}
          className="py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold cursor-pointer"
        >
          القائمة
        </button>
      </div>
    </div>
  </div>
);
