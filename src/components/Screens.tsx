import React, { useEffect, useRef, useState } from "react";
import {
  CHAPTERS,
  DEFAULT_MOBILE_SETTINGS,
  Difficulty,
  HEROES,
  HERO_LIST,
  HeroId,
  HudState,
  LOCOMOTION_BADGES,
  MAPS,
  MISSIONS,
  MapTheme,
  MobileSettings,
  UpgradeDef,
  formatMissionCode,
  isMobileDevice,
  requestLandscapeOrientation,
} from "../game/types";
import { AvengersEmblem, HeroEmblem } from "./HeroEmblem";
import { PWAInstallButton } from "./PWAComponents";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Gamepad2,
  Maximize,
  Minimize,
  Play,
  RotateCcw,
  Settings,
  Shield,
  Sliders,
  Smartphone,
  Sparkles,
  Star,
  Swords,
  Trophy,
  Video,
  Volume2,
  VolumeX,
  X,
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
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto overscroll-contain"
    >
      <div className="w-full max-w-2xl max-h-[94dvh] overflow-y-auto rounded-3xl border border-sky-400/25 bg-gradient-to-b from-slate-900/95 via-slate-950/95 to-black/95 p-5 sm:p-10 shadow-2xl text-center space-y-5 sm:space-y-6 my-auto">
        <div className="mx-auto w-20 h-20 rounded-2xl bg-gradient-to-br from-sky-500/25 to-red-600/25 border border-sky-400/40 flex items-center justify-center shadow-lg shadow-sky-500/20">
          <AvengersEmblem className="w-12 h-12" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>عالم مفتوح ثلاثي الأبعاد · 12 بطلاً · 6 فصول · 120 مهمة</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
            أبطال الأفنجرز <span className="text-sky-400">3D</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
            من الاستنفار وتأمين المقر حتى إغلاق قلب المفاعل والنجاة من الانهيار — قد
            الأبطال الـ 12 في حملة قصصية من 6 فصول و120 مهمة مترابطة داخل مدينة مفتوحة.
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
  onStartHeroZoom?: () => void;
}> = ({ selectedHero, onSelectHero, onContinueToMission, onBack, onStartHeroZoom }) => {
  const hero = HEROES[selectedHero];
  const currentIdx = HERO_LIST.findIndex((h) => h.id === selectedHero);
  const [isZooming, setIsZooming] = useState(false);

  const stepHero = (delta: number) => {
    const next = (currentIdx + delta + HERO_LIST.length) % HERO_LIST.length;
    onSelectHero(HERO_LIST[next].id);
  };

  const handleConfirmHero = () => {
    if (isZooming) return;
    setIsZooming(true);
    onStartHeroZoom?.();
    window.setTimeout(() => {
      onContinueToMission();
    }, 310);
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
          <div className="text-xs text-sky-400 font-bold">معرض الـ 12 بطلاً · معاينة Idle حية</div>
          <div className="text-sm sm:text-base font-black text-white">
            اختر بطلك قبل الاندماج في المهمة 001/120
          </div>
        </div>

        <button
          onClick={handleConfirmHero}
          className="px-4 py-2 rounded-xl bg-gradient-to-l from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white text-xs sm:text-sm font-black shadow-lg cursor-pointer flex items-center gap-1.5"
        >
          <span>اختيار المهمة</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Middle: Left Hero Story & Right Hero Stats */}
      <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4 my-auto py-2">
        {/* Story Card */}
        <div
          className={`pointer-events-auto w-full lg:max-w-sm rounded-2xl border bg-slate-950/85 backdrop-blur-md p-4 sm:p-5 space-y-3 transition-transform ${
            isZooming ? "animate-hero-zoom-merge" : ""
          }`}
          style={{ borderColor: `${hero.accentHex}55` }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center border shrink-0 animate-hero-idle"
              style={{
                backgroundColor: `${hero.accentHex}26`,
                borderColor: `${hero.accentHex}88`,
              }}
            >
              <HeroEmblem heroId={hero.id} className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-400">{hero.origin}</span>
                <span
                  className="px-1.5 py-0.5 rounded text-[10px] font-black"
                  style={{
                    backgroundColor: `${hero.accentHex}26`,
                    color: hero.accentHex,
                  }}
                >
                  {LOCOMOTION_BADGES[hero.locomotion]}
                </span>
              </div>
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

      {/* Structured 12-Hero Grid (Icon + Accent Color + Motion Class Badge) */}
      <div className="pointer-events-auto rounded-2xl border border-white/15 bg-slate-950/88 backdrop-blur-md p-2.5">
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-1.5 sm:gap-2">
          {HERO_LIST.map((h) => {
            const active = h.id === selectedHero;
            return (
              <button
                key={h.id}
                onClick={() => onSelectHero(h.id)}
                className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-right transition cursor-pointer ${
                  active
                    ? "bg-white/15 text-white shadow-md animate-hero-idle"
                    : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                }`}
                style={
                  active
                    ? { borderColor: h.accentHex, boxShadow: `0 0 14px ${h.accentHex}33` }
                    : undefined
                }
              >
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border"
                  style={{
                    backgroundColor: `${h.accentHex}24`,
                    borderColor: `${h.accentHex}66`,
                  }}
                >
                  <HeroEmblem heroId={h.id} className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-black truncate">{h.name}</div>
                  <div
                    className="text-[9px] font-bold truncate"
                    style={{ color: h.accentHex }}
                  >
                    {LOCOMOTION_BADGES[h.locomotion]}
                  </div>
                </div>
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
  mobileSettings: MobileSettings;
  missionStars?: Record<number, number>;
  championHeroId?: HeroId | null;
  heroMergeAnim?: boolean;
  onSelectHero: (id: HeroId) => void;
  onSelectMap: (map: MapTheme) => void;
  onSelectMission: (id: number) => void;
  onSelectDifficulty: (d: Difficulty) => void;
  onToggleMute: () => void;
  onUpdateMobileSettings: (next: MobileSettings) => void;
  onBackToHeroes: () => void;
  onLaunchMission: () => void;
}> = ({
  selectedHero,
  selectedMap,
  selectedMissionId,
  difficulty,
  highScore,
  muted,
  mobileSettings,
  missionStars = {},
  championHeroId = null,
  heroMergeAnim = false,
  onSelectHero,
  onSelectMap,
  onSelectMission,
  onSelectDifficulty,
  onToggleMute,
  onUpdateMobileSettings,
  onBackToHeroes,
  onLaunchMission,
}) => {
  const mission = MISSIONS[selectedMissionId - 1] || MISSIONS[0];
  const [activeChapter, setActiveChapter] = useState(mission.chapter);
  const [showMobileSettings, setShowMobileSettings] = useState(false);

  useEffect(() => {
    setActiveChapter(mission.chapter);
  }, [mission.chapter]);

  const chapterMissions = MISSIONS.filter((m) => m.chapter === activeChapter);
  const activeChapterObj = CHAPTERS[activeChapter - 1] || CHAPTERS[0];
  const hero = HEROES[selectedHero];
  const mapDef = MAPS[selectedMap];

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-40 pointer-events-none flex flex-col justify-between p-2.5 sm:p-5 overflow-y-auto overscroll-contain"
    >
      {/* Top Header */}
      <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-2 sm:gap-3 rounded-2xl border border-white/15 bg-slate-950/85 backdrop-blur-md px-3 sm:px-4 py-2.5 sm:py-3">
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onBackToHeroes}
            className="inline-flex items-center gap-1 text-xs font-bold text-slate-300 hover:text-white px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
            <span>الأبطال</span>
          </button>
          <div
            className={`flex items-center gap-2 rounded-xl border px-2.5 py-1 ${
              heroMergeAnim ? "animate-mission-badge-merge" : ""
            }`}
            style={{
              backgroundColor: `${hero.accentHex}18`,
              borderColor: `${hero.accentHex}55`,
            }}
          >
            <HeroEmblem heroId={selectedHero} className="w-7 h-7" />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs sm:text-sm font-black text-white">{hero.name}</span>
                <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 font-mono-num text-[10px] font-black">
                  {formatMissionCode(selectedMissionId)}
                </span>
              </div>
              <div className="text-[10px] sm:text-[11px] text-sky-400 font-bold">
                {LOCOMOTION_BADGES[hero.locomotion]} · {mapDef.name}
              </div>
            </div>
          </div>
          {championHeroId && (
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-[11px] font-black">
              <Award className="w-3.5 h-3.5" />
              <span>بطل الـ 120: {HEROES[championHeroId].name}</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setShowMobileSettings(true)}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-sky-400/35 bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 text-xs font-black cursor-pointer transition"
            title="إعدادات الموبايل والتحكم"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>إعدادات الموبايل</span>
          </button>
          <PWAInstallButton variant="compact" />
          <div className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[11px] sm:text-xs font-black">
            <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="font-mono-num">{highScore.toLocaleString()}</span>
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

      {showMobileSettings && (
        <MobileSettingsModal
          settings={mobileSettings}
          onChange={onUpdateMobileSettings}
          onClose={() => setShowMobileSettings(false)}
        />
      )}

      {/* Main Selection Panel */}
      <div className="pointer-events-auto my-auto grid grid-cols-1 lg:grid-cols-12 gap-4 py-3">
        {/* Chapters & 120 Missions Selector */}
        <div className="lg:col-span-8 rounded-2xl border border-white/15 bg-slate-950/88 backdrop-blur-md p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-black text-white">
              خريطة القصة — 6 فصول (120 مهمة)
            </h2>
            <span className="text-xs font-black text-sky-300 font-mono-num bg-sky-500/15 border border-sky-400/30 px-2.5 py-0.5 rounded-lg">
              المهمة {formatMissionCode(selectedMissionId)} · {activeChapterObj.missionRange}
            </span>
          </div>

          {/* 6 Story Chapters Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {CHAPTERS.map((ch) => {
              const isAct = ch.chapter === activeChapter;
              return (
                <button
                  key={ch.chapter}
                  onClick={() => {
                    const firstMissionId = (ch.chapter - 1) * 20 + 1;
                    setActiveChapter(ch.chapter);
                    onSelectMission(firstMissionId);
                  }}
                  className={`p-2 rounded-xl text-right border transition cursor-pointer ${
                    isAct
                      ? "bg-sky-500/20 border-sky-400 text-white shadow-sm shadow-sky-500/20"
                      : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <HeroEmblem heroId={ch.heroId} className="w-4 h-4 shrink-0" />
                      <span className="text-xs font-black truncate">
                        {ch.chapter}. {ch.chapterName}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono-num text-amber-300 shrink-0">
                      {ch.missionRange}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 truncate mt-0.5">
                    {ch.storyArc}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Chapter Story & 12-Hero Link Card */}
          <div className="rounded-xl border border-amber-400/25 bg-gradient-to-l from-amber-500/10 via-slate-900/70 to-sky-500/10 p-3 space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-black text-amber-300">
                المحور القصصي: {activeChapterObj.storyArc}
              </div>
              <div className="text-[11px] font-bold text-sky-300">
                دور الـ 12 بطلاً: {activeChapterObj.heroesRole}
              </div>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              {activeChapterObj.storyDetails}
            </p>
          </div>

          {/* 20 Missions of Active Chapter */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2 max-h-[225px] overflow-y-auto scrollbar-thin pl-1">
            {chapterMissions.map((m) => {
              const selected = m.id === selectedMissionId;
              const earnedStars = missionStars[m.id] || 0;
              return (
                <button
                  key={m.id}
                  onClick={() => onSelectMission(m.id)}
                  className={`p-2 rounded-xl border text-right transition cursor-pointer ${
                    selected
                      ? "bg-gradient-to-br from-red-600/35 to-amber-500/25 border-amber-400 text-white"
                      : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] font-mono-num">
                    <div className="flex items-center gap-1">
                      <HeroEmblem heroId={m.heroId} className="w-3.5 h-3.5" />
                      <span className="font-black text-sky-400">#{String(m.id).padStart(3, "0")}</span>
                    </div>
                    {m.isBossMission ? (
                      <span className="px-1.5 py-0.5 rounded bg-rose-500/30 text-rose-200 font-bold text-[10px]">
                        زعيم
                      </span>
                    ) : earnedStars > 0 ? (
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: earnedStars }).map((_, idx) => (
                          <Star key={idx} className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <div className="text-[11px] font-bold mt-1 line-clamp-2">{m.title}</div>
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
            <div className="rounded-xl bg-amber-500/10 border border-amber-400/25 px-2.5 py-2 text-[11px] space-y-0.5">
              <div className="font-black text-amber-300">ربط الأبطال بالحدث:</div>
              <div className="text-slate-200 leading-snug">{mission.heroesLink}</div>
            </div>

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
      <div className="pointer-events-auto rounded-2xl border border-white/10 bg-slate-950/75 px-4 py-2 text-[11px] sm:text-xs text-slate-300 hidden md:flex flex-wrap justify-center gap-x-4 gap-y-1">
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
      <div className="pointer-events-auto md:hidden rounded-2xl border border-white/10 bg-slate-950/80 px-3 py-2 text-[11px] text-slate-300 text-center">
        <strong className="text-sky-300">تحكم الموبايل:</strong> عصا اليسار للحركة · اسحب وسط الشاشة للكاميرا · أزرار اليمين للقتال والطيران
      </div>
    </div>
  );
};

/* ==================== 4. GAMEPLAY HUD (DESKTOP + MOBILE TOUCH) ==================== */
export const GameHud: React.FC<{
  hud: HudState;
  muted: boolean;
  mobileSettings: MobileSettings;
  onUpdateMobileSettings: (next: MobileSettings) => void;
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
  mobileSettings,
  onUpdateMobileSettings,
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
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => {
    if (typeof document === "undefined") return false;
    return !!document.fullscreenElement;
  });
  const [showMovePad, setShowMovePad] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return (
      navigator.maxTouchPoints > 0 ||
      window.matchMedia("(pointer: coarse)").matches ||
      window.innerWidth < 900
    );
  });

  const pulseHaptic = (ms = 12) => {
    if (mobileSettings.haptics && typeof navigator !== "undefined" && navigator.vibrate) {
      try {
        navigator.vibrate(ms);
      } catch {
        // ignore unsupported browsers
      }
    }
  };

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

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await requestLandscapeOrientation();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // ignore fullscreen rejection
    }
  };

  const showJoystick =
    mobileSettings.touchMoveStyle === "joystick" || mobileSettings.touchMoveStyle === "both";
  const showDpad =
    mobileSettings.touchMoveStyle === "dpad" || mobileSettings.touchMoveStyle === "both";

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-30 pointer-events-none select-none flex flex-col justify-between pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.65rem,env(safe-area-inset-bottom))] pl-[max(0.55rem,env(safe-area-inset-left))] pr-[max(0.55rem,env(safe-area-inset-right))] sm:p-4"
    >
      {showSettingsModal && (
        <MobileSettingsModal
          settings={mobileSettings}
          onChange={onUpdateMobileSettings}
          onClose={() => setShowSettingsModal(false)}
        />
      )}

      {/* TOP HUD */}
      <div className="flex flex-col gap-1.5 sm:gap-2">
        <div className="flex items-start justify-between gap-2">
          {/* Player HP, Rage, Hero — Ultra-Compact Pill on Mobile to Free Screen Space */}
          <div className="sm:hidden pointer-events-auto flex items-center gap-1.5 px-2 py-1 rounded-full border border-white/20 bg-slate-950/85 backdrop-blur-sm shadow-md">
            <HeroEmblem heroId={hud.heroId} className="w-4 h-4 shrink-0" />
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-1">
                <div className="w-14 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-l from-emerald-400 to-green-500 transition-all duration-150"
                    style={{ width: `${hpPct}%` }}
                  />
                </div>
                <span className="text-[8px] font-mono-num font-black text-emerald-400 leading-none">
                  {hud.hp}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-14 h-1 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-l from-amber-400 to-orange-500 transition-all duration-150"
                    style={{ width: `${ragePct}%` }}
                  />
                </div>
                <span className="text-[7px] font-mono-num font-bold text-amber-300 leading-none">
                  {hud.rage}%
                </span>
              </div>
            </div>
            {hud.isFlying && (
              <span className="text-[7px] font-bold text-sky-300 bg-sky-950/80 px-1 py-0.2 rounded border border-sky-400/30">
                جو
              </span>
            )}
          </div>

          {/* Desktop Full Health Card */}
          <div className="hidden sm:block pointer-events-auto rounded-2xl border border-white/15 bg-slate-950/80 backdrop-blur-sm p-3 w-[270px] space-y-2 shadow-xl">
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-2 min-w-0">
                <HeroEmblem heroId={hud.heroId} className="w-7 h-7 shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-black text-white truncate">{hero.name}</div>
                  <div className="text-[10px] text-slate-400 font-bold truncate">
                    {hud.isFlying ? `جو (${hud.altitude}م)` : "أرض"}
                  </div>
                </div>
              </div>
              <div className="flex gap-1 shrink-0">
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
            <div className="space-y-0.5">
              <div className="flex justify-between text-[11px] font-bold">
                <span className="text-emerald-400">الصحة</span>
                <span className="text-white font-mono-num">
                  {hud.hp}/{hud.maxHp}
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
            <div className="space-y-0.5">
              <div className="flex justify-between text-[11px] font-bold">
                <span className="text-amber-400 truncate">{hero.buttons.special}</span>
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
              <div className="rounded bg-sky-500/15 border border-sky-400/30 px-2 py-0.5 text-[10px] font-black text-sky-200 text-center truncate">
                {hud.heroStatusText}
              </div>
            )}
          </div>

          {/* Desktop Center Objective (Unified Checkpoints & Countdown + Hero Movement Class) */}
          <div className="hidden md:flex flex-col items-center gap-2 max-w-md mx-auto">
            <div className="rounded-2xl border border-white/15 bg-slate-950/80 px-4 py-2 text-center shadow-lg min-w-[290px]">
              <div className="flex items-center justify-center gap-2 text-[11px] font-black text-sky-400">
                <span>
                  {hud.chapterName ? `الفصل ${hud.chapterNumber}: ${hud.chapterName}` : ""}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-200 font-mono-num">
                  {formatMissionCode(hud.missionId)}
                </span>
                {!hud.isRoaming && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 font-mono-num">
                    <Clock className="w-3 h-3" />
                    {(() => {
                      const rem = Math.max(0, (hud.missionTimeLimit || 180) - (hud.missionElapsed || 0));
                      const m = Math.floor(rem / 60);
                      const s = rem % 60;
                      return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
                    })()}
                  </span>
                )}
              </div>
              <div className="text-xs sm:text-sm font-bold text-white mt-0.5">
                {hud.objectiveText}{" "}
                {!hud.isRoaming && (
                  <span className="text-amber-300 font-mono-num">
                    ({hud.objectiveCurrent}/{hud.objectiveTarget})
                  </span>
                )}
              </div>
              {!hud.isRoaming && hud.objectiveTarget > 0 && (
                <div className="mt-1.5 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-l from-amber-400 to-sky-400 transition-all duration-200"
                    style={{
                      width: `${Math.min(100, Math.round((hud.objectiveCurrent / hud.objectiveTarget) * 100))}%`,
                    }}
                  />
                </div>
              )}
            </div>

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

            {hud.bossHp > 0 && hud.bossMaxHp > 0 && (
              <div className="w-80 rounded-xl border border-rose-500/40 bg-slate-950/90 p-2.5 shadow-xl">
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

          {/* Score, Combo, Camera, Audio, Settings, Pad Toggle, Pause */}
          <div className="pointer-events-auto flex flex-col items-end gap-1 sm:gap-1.5">
            <div className="flex flex-wrap justify-end items-center gap-1 sm:gap-1.5">
              <button
                type="button"
                onClick={toggleFullscreen}
                className="p-1 sm:p-2 rounded-lg sm:rounded-xl border border-white/15 bg-slate-950/85 text-amber-300 hover:text-white cursor-pointer"
                title={isFullscreen ? "تصغير الشاشة" : "ملء الشاشة"}
              >
                {isFullscreen ? <Minimize className="w-3 h-3 sm:w-4 sm:h-4" /> : <Maximize className="w-3 h-3 sm:w-4 sm:h-4" />}
              </button>
              <button
                onClick={() => setShowSettingsModal(true)}
                className="p-1 sm:p-2 rounded-lg sm:rounded-xl border border-white/15 bg-slate-950/85 text-sky-300 hover:text-white cursor-pointer"
                title="إعدادات الموبايل"
              >
                <Settings className="w-3 h-3 sm:w-4 sm:h-4" />
              </button>
              <button
                onClick={() => setShowMovePad((v) => !v)}
                className={`p-1 sm:p-2 rounded-lg sm:rounded-xl border transition cursor-pointer ${
                  showMovePad
                    ? "border-sky-400 bg-sky-500/25 text-sky-200"
                    : "border-white/15 bg-slate-950/85 text-slate-200 hover:text-white"
                }`}
                title="إظهار / إخفاء أزرار اللمس"
              >
                <Gamepad2 className="w-3 h-3 sm:w-4 sm:h-4" />
              </button>
              <button
                onClick={onToggleCamera}
                className="p-1 sm:p-2 rounded-lg sm:rounded-xl border border-white/15 bg-slate-950/85 text-slate-200 hover:text-white cursor-pointer"
                title="تبديل الكاميرا (V)"
              >
                <Video className="w-3 h-3 sm:w-4 sm:h-4" />
              </button>
              <button
                onClick={onToggleMute}
                className="p-1 sm:p-2 rounded-lg sm:rounded-xl border border-white/15 bg-slate-950/85 text-slate-200 hover:text-white cursor-pointer"
                title="الصوت"
              >
                {muted ? <VolumeX className="w-3 h-3 sm:w-4 sm:h-4" /> : <Volume2 className="w-3 h-3 sm:w-4 sm:h-4" />}
              </button>
              <button
                onClick={onPause}
                className="px-2 sm:px-3 py-1 sm:py-2 rounded-lg sm:rounded-xl border border-white/15 bg-slate-950/85 text-[10px] sm:text-xs font-black text-white hover:bg-slate-900 cursor-pointer"
              >
                إيقاف
              </button>
            </div>

            <div className="rounded-lg sm:rounded-2xl border border-white/15 bg-slate-950/80 px-2 sm:px-3.5 py-0.5 sm:py-2 text-left space-y-0.5">
              <div className="text-[10px] sm:text-xs font-black text-amber-300 font-mono-num">
                {hud.score.toLocaleString()} نقطة
              </div>
              <div className="text-[9px] sm:text-[11px] text-slate-300 font-mono-num">
                الخصوم: {hud.kills}{" "}
                {hud.combo > 1 ? `· ${hud.combo}x (${hud.comboRank})` : ""}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Compact Objective Strip */}
        <div className="flex md:hidden flex-col items-center gap-1.5">
          <div className="rounded-xl border border-white/15 bg-slate-950/75 px-3 py-1 text-center shadow-md max-w-[92vw]">
            <div className="flex items-center justify-center gap-1.5 text-[10px] font-black text-sky-400 truncate">
              <span className="font-mono-num text-sky-200">{formatMissionCode(hud.missionId)}</span>
              <span>· {hud.missionTitle}</span>
              {!hud.isRoaming && (
                <span className="font-mono-num text-rose-300">
                  {(() => {
                    const rem = Math.max(0, (hud.missionTimeLimit || 180) - (hud.missionElapsed || 0));
                    return `${Math.floor(rem / 60)}:${String(rem % 60).padStart(2, "0")}`;
                  })()}
                </span>
              )}
            </div>
            <div className="text-[11px] font-bold text-white truncate">
              {hud.objectiveText}{" "}
              {!hud.isRoaming && (
                <span className="text-amber-300 font-mono-num">
                  ({hud.objectiveCurrent}/{hud.objectiveTarget})
                </span>
              )}
            </div>
          </div>

          {hud.isRoaming && hud.nextZoneName && (
            <div className="rounded-lg border border-sky-400/40 bg-sky-950/85 px-2.5 py-1 flex items-center gap-1.5 text-[10px] font-black text-sky-200">
              <Compass
                className="w-3.5 h-3.5 text-sky-400"
                style={{ transform: `rotate(${hud.nextZoneBearing}deg)` }}
              />
              <span>
                {hud.nextZoneName}: <strong className="font-mono-num text-white">{hud.nextZoneDist}م</strong>
              </span>
            </div>
          )}

          {hud.bossHp > 0 && hud.bossMaxHp > 0 && (
            <div className="w-60 rounded-xl border border-rose-500/40 bg-slate-950/85 px-2.5 py-1.5 shadow-lg">
              <div className="flex justify-between text-[10px] font-black text-rose-300 mb-0.5">
                <span className="truncate">{hud.bossName}</span>
                <span className="font-mono-num">
                  {hud.bossHp}/{hud.bossMaxHp}
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-l from-rose-500 to-red-700"
                  style={{ width: `${(hud.bossHp / hud.bossMaxHp) * 100}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* CENTER BANNER / FINISHER PROMPT */}
      <div className="flex flex-col items-center justify-center gap-2.5 my-auto">
        {hud.bannerText && (
          <div className="px-4 py-2 rounded-2xl border border-amber-400/40 bg-slate-950/90 text-amber-200 text-xs sm:text-base font-black shadow-2xl text-center">
            {hud.bannerText}
          </div>
        )}
        {hud.canExecuteFinisher && (
          <button
            onPointerDown={(e) => {
              e.stopPropagation();
              pulseHaptic(22);
              onFinisher();
            }}
            className="pointer-events-auto px-5 py-2.5 rounded-2xl bg-gradient-to-l from-amber-500 to-red-600 text-white font-black text-xs sm:text-sm shadow-xl border border-amber-300 cursor-pointer touch-none active:scale-95"
          >
            تنفيذ ضربة قاضية!
          </button>
        )}
      </div>

      {/* BOTTOM ACTION BAR + ON-SCREEN MOVEMENT CONTROLS (LTR so Move is ALWAYS Left & Combat is Right) */}
      <div dir="ltr" className="flex items-end justify-between gap-2 mb-2 sm:mb-4">
        {/* Left: Virtual Joystick and/or D-Pad Movement Controls */}
        {showMovePad ? (
          <div
            className="pointer-events-auto flex flex-col items-start gap-1 origin-bottom-left"
            style={{ transform: `scale(${mobileSettings.controlScale})` }}
          >
            {/* Super Compact Ascend / Descend Altitude Pills */}
            <div className="flex items-center gap-1">
              <button
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  pulseHaptic(10);
                  onAscend(true);
                }}
                onPointerUp={() => onAscend(false)}
                onPointerCancel={() => onAscend(false)}
                className="px-2 py-0.5 rounded-md bg-sky-600/85 active:bg-sky-400 border border-sky-300/35 text-[9px] font-black text-white touch-none cursor-pointer shadow"
              >
                ▲ صعود
              </button>
              <button
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  pulseHaptic(10);
                  onDescend(true);
                }}
                onPointerUp={() => onDescend(false)}
                onPointerCancel={() => onDescend(false)}
                className="px-2 py-0.5 rounded-md bg-slate-800/85 active:bg-slate-600 border border-white/20 text-[9px] font-black text-white touch-none cursor-pointer shadow"
              >
                ▼ هبوط
              </button>
            </div>

            <div className="flex items-end gap-1.5">
              {showJoystick && (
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
                  className="w-20 h-20 rounded-full border border-sky-400/50 bg-slate-950/65 backdrop-blur-sm relative flex items-center justify-center touch-none cursor-grab active:cursor-grabbing shadow-lg"
                >
                  <div className="absolute inset-1.5 rounded-full border border-white/15 pointer-events-none" />
                  <div
                    className={`w-8 h-8 rounded-full border shadow-md pointer-events-none transition-colors ${
                      joyActive
                        ? "bg-sky-400 border-white"
                        : "bg-sky-400/80 border-white/75"
                    }`}
                    style={{ transform: `translate(${joyOffset.x}px, ${joyOffset.y}px)` }}
                  />
                </div>
              )}

              {showDpad && (
                <div className="flex flex-col items-center gap-0.5 bg-slate-950/70 backdrop-blur-sm border border-white/15 rounded-xl p-1 shadow-lg">
                  <button
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      onTouchMove(0, -1);
                    }}
                    onPointerUp={() => onTouchMove(0, 0)}
                    onPointerCancel={() => onTouchMove(0, 0)}
                    className="w-7 h-7 rounded-lg bg-white/12 active:bg-sky-500/70 flex items-center justify-center text-white touch-none cursor-pointer"
                    aria-label="أمام"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <div className="flex items-center gap-0.5">
                    <button
                      onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId);
                        onTouchMove(-1, 0);
                      }}
                      onPointerUp={() => onTouchMove(0, 0)}
                      onPointerCancel={() => onTouchMove(0, 0)}
                      className="w-7 h-7 rounded-lg bg-white/12 active:bg-sky-500/70 flex items-center justify-center text-white touch-none cursor-pointer"
                      aria-label="يسار"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId);
                        onTouchMove(0, 1);
                      }}
                      onPointerUp={() => onTouchMove(0, 0)}
                      onPointerCancel={() => onTouchMove(0, 0)}
                      className="w-7 h-7 rounded-lg bg-white/12 active:bg-sky-500/70 flex items-center justify-center text-white touch-none cursor-pointer"
                      aria-label="خلف"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId);
                        onTouchMove(1, 0);
                      }}
                      onPointerUp={() => onTouchMove(0, 0)}
                      onPointerCancel={() => onTouchMove(0, 0)}
                      className="w-7 h-7 rounded-lg bg-white/12 active:bg-sky-500/70 flex items-center justify-center text-white touch-none cursor-pointer"
                      aria-label="يمين"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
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

        {/* Right: Ultra-Compact PlayStation-Style Ergonomic Action Pad */}
        <div
          dir="rtl"
          className="pointer-events-auto md:hidden relative w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center origin-bottom-right"
          style={{ transform: `scale(${mobileSettings.controlScale})` }}
        >
          {/* Subtle PlayStation symbol background ring */}
          <div className="absolute inset-1 rounded-full border border-white/10 bg-slate-950/40 backdrop-blur-xs pointer-events-none" />

          {/* Top: Triangle (Signature Skill / G) */}
          <button
            onPointerDown={(e) => {
              e.stopPropagation();
              pulseHaptic(14);
              onSignature();
            }}
            className="absolute top-0.5 left-1/2 -translate-x-1/2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-t from-sky-700 to-sky-500 border border-sky-300/60 text-white shadow-md flex flex-col items-center justify-center touch-none active:scale-95 cursor-pointer"
            title="مهارة مميزة (▲)"
          >
            <span className="text-[10px] font-black leading-none">▲</span>
            <span className="text-[6px] font-bold leading-none truncate max-w-[26px]">مميزة</span>
          </button>

          {/* Left: Square (Tool / Q) */}
          <button
            onPointerDown={(e) => {
              e.stopPropagation();
              pulseHaptic(14);
              onToolThrow();
            }}
            className="absolute top-1/2 left-0.5 -translate-y-1/2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-t from-pink-700 to-pink-500 border border-pink-300/60 text-white shadow-md flex flex-col items-center justify-center touch-none active:scale-95 cursor-pointer"
            title="أداة البطل (■)"
          >
            <span className="text-[10px] font-black leading-none">■</span>
            <span className="text-[6px] font-bold leading-none truncate max-w-[26px]">أداة</span>
          </button>

          {/* Right: Circle (Heavy Attack / K) */}
          <button
            onPointerDown={(e) => {
              e.stopPropagation();
              pulseHaptic(16);
              onHeavyAttack();
            }}
            className="absolute top-1/2 right-0.5 -translate-y-1/2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-t from-red-700 to-amber-600 border border-amber-300/70 text-white shadow-md flex flex-col items-center justify-center touch-none active:scale-95 cursor-pointer"
            title="ضربة قوية (●)"
          >
            <span className="text-[10px] font-black leading-none">●</span>
            <span className="text-[6px] font-bold leading-none truncate max-w-[26px]">قوية</span>
          </button>

          {/* Bottom: Cross / X (Light Attack / J) */}
          <button
            onPointerDown={(e) => {
              e.stopPropagation();
              pulseHaptic(12);
              onLightAttack();
            }}
            className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-t from-blue-700 to-indigo-500 border border-blue-300/70 text-white shadow-md flex flex-col items-center justify-center touch-none active:scale-95 cursor-pointer"
            title="ضربة سريعة (✕)"
          >
            <span className="text-[11px] font-black leading-none">✕</span>
            <span className="text-[6px] font-bold leading-none truncate max-w-[28px]">سريعة</span>
          </button>

          {/* Center Hub: Ultimate / Hero Power (H) */}
          <button
            onPointerDown={(e) => {
              e.stopPropagation();
              if (hud.heroPowerCooldownRatio <= 0.02) {
                pulseHaptic(20);
                onHeroPower();
              }
            }}
            disabled={hud.heroPowerCooldownRatio > 0.02}
            className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 sm:w-7 sm:h-7 rounded-full border text-white shadow flex flex-col items-center justify-center touch-none active:scale-95 overflow-hidden cursor-pointer ${
              hud.heroPowerCooldownRatio > 0.02
                ? "bg-slate-900 border-white/15 text-slate-500"
                : "bg-gradient-to-t from-fuchsia-700 to-purple-500 border-fuchsia-300 animate-pulse"
            }`}
            title="القدرة الحصرية (H)"
          >
            {hud.heroPowerCooldownRatio > 0.02 && (
              <div
                className="absolute inset-x-0 bottom-0 bg-slate-950/80"
                style={{ height: `${Math.min(100, hud.heroPowerCooldownRatio * 100)}%` }}
              />
            )}
            <span className="relative z-10 text-[8px] font-black">★</span>
          </button>

          {/* Shoulder Bumpers / Triggers (L1/R1 equivalent for Flight & Dash) */}
          <div className="absolute -top-5 right-0 flex gap-1">
            <button
              onPointerDown={(e) => {
                e.stopPropagation();
                pulseHaptic(12);
                onDash();
              }}
              className="px-1 py-0.5 rounded bg-slate-900/90 border border-white/20 text-[7px] font-black text-slate-200 touch-none active:scale-95 shadow"
            >
              L1 اندفاع
            </button>
            <button
              onPointerDown={(e) => {
                e.stopPropagation();
                pulseHaptic(14);
                onFlight();
              }}
              className={`px-1 py-0.5 rounded border text-[7px] font-black touch-none active:scale-95 shadow ${
                hud.isFlying
                  ? "bg-indigo-600 border-indigo-200 text-white"
                  : "bg-slate-900/90 border-indigo-400/40 text-indigo-300"
              }`}
            >
              R1 طيران
            </button>
          </div>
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

/* ==================== 4B. MOBILE SETTINGS MODAL ==================== */
export const MobileSettingsModal: React.FC<{
  settings: MobileSettings;
  onChange: (next: MobileSettings) => void;
  onClose: () => void;
}> = ({ settings, onChange, onClose }) => {
  const update = <K extends keyof MobileSettings>(key: K, value: MobileSettings[K]) => {
    onChange({ ...settings, [key]: value });
  };

  return (
    <div
      dir="rtl"
      className="pointer-events-auto fixed inset-0 z-[95] flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto overscroll-contain"
    >
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-3xl border border-sky-400/30 bg-slate-950 p-5 sm:p-6 shadow-2xl space-y-4 my-auto text-right">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-300">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-white">إعدادات الموبايل والتحكم</h3>
              <p className="text-[11px] text-slate-400">تُحفظ تلقائياً وتُطبّق فوراً أثناء اللعب</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Graphics Quality */}
        <div className="space-y-1.5">
          <label className="block text-xs font-black text-slate-200">جودة الرسومات وأداء البطارية</label>
          <div className="grid grid-cols-3 gap-1.5 text-xs">
            {[
              { id: "auto" as const, label: "تلقائي ذكي" },
              { id: "balanced" as const, label: "سلس 60fps" },
              { id: "high" as const, label: "جودة عالية" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => update("graphics", opt.id)}
                className={`py-2 px-2 rounded-xl border font-bold cursor-pointer transition ${
                  settings.graphics === opt.id
                    ? "bg-sky-500/25 border-sky-400 text-white"
                    : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Movement Pad Style */}
        <div className="space-y-1.5">
          <label className="block text-xs font-black text-slate-200">أسلوب أزرار الحركة على الموبايل</label>
          <div className="grid grid-cols-3 gap-1.5 text-xs">
            {[
              { id: "joystick" as const, label: "عصا تحكم" },
              { id: "dpad" as const, label: "أسهم فقط" },
              { id: "both" as const, label: "الاثنان معاً" },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => update("touchMoveStyle", opt.id)}
                className={`py-2 px-2 rounded-xl border font-bold cursor-pointer transition ${
                  settings.touchMoveStyle === opt.id
                    ? "bg-emerald-500/25 border-emerald-400 text-white"
                    : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Camera Swipe Sensitivity */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-black">
            <span className="text-slate-200">حساسية تدوير الكاميرا باللمس</span>
            <span className="text-sky-300 font-mono-num">{settings.cameraSensitivity.toFixed(2)}x</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={2.2}
            step={0.05}
            value={settings.cameraSensitivity}
            onChange={(e) => update("cameraSensitivity", Number(e.target.value))}
            className="w-full accent-sky-400 cursor-pointer"
          />
        </div>

        {/* Touch Control Scale */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-black">
            <span className="text-slate-200">حجم أزرار اللمس</span>
            <span className="text-amber-300 font-mono-num">{Math.round(settings.controlScale * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={1.2}
            step={0.05}
            value={settings.controlScale}
            onChange={(e) => update("controlScale", Number(e.target.value))}
            className="w-full accent-amber-400 cursor-pointer"
          />
        </div>

        {/* Haptic Feedback */}
        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-3.5 py-2.5">
          <div>
            <div className="text-xs font-black text-white">اهتزاز اللمس (Haptics)</div>
            <div className="text-[11px] text-slate-400">اهتزاز خفيف عند القتال والقفز</div>
          </div>
          <button
            type="button"
            onClick={() => update("haptics", !settings.haptics)}
            className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer transition ${
              settings.haptics
                ? "bg-emerald-500 text-slate-950"
                : "bg-slate-800 text-slate-300"
            }`}
          >
            {settings.haptics ? "مفعّل" : "معطّل"}
          </button>
        </div>

        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={() => onChange({ ...DEFAULT_MOBILE_SETTINGS })}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-slate-200 cursor-pointer"
          >
            إعادة ضبط
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-xs sm:text-sm font-black text-white cursor-pointer"
          >
            حفظ وإغلاق
          </button>
        </div>
      </div>
    </div>
  );
};

/* ==================== 5. PAUSE MODAL ==================== */
export const PauseModal: React.FC<{
  mobileSettings: MobileSettings;
  onUpdateMobileSettings: (next: MobileSettings) => void;
  onResume: () => void;
  onRestart: () => void;
  onExit: () => void;
}> = ({ mobileSettings, onUpdateMobileSettings, onResume, onRestart, onExit }) => {
  const [showSettings, setShowSettings] = useState(false);

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto overscroll-contain"
    >
      {showSettings && (
        <MobileSettingsModal
          settings={mobileSettings}
          onChange={onUpdateMobileSettings}
          onClose={() => setShowSettings(false)}
        />
      )}
      <div className="w-full max-w-sm rounded-3xl border border-white/15 bg-slate-950 p-5 sm:p-6 text-center space-y-4 shadow-2xl my-auto">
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
            onClick={() => setShowSettings(true)}
            className="w-full py-3 rounded-xl border border-sky-400/35 bg-sky-500/15 hover:bg-sky-500/25 text-sky-200 font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Smartphone className="w-4 h-4" />
            <span>إعدادات الموبايل والتحكم</span>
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
};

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
}> = ({ victory, hud, onRetry, onReturnToTitle }) => {
  const hero = HEROES[hud.heroId];
  return (
    <div dir="rtl" className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div
        className={`w-full max-w-md rounded-3xl border bg-slate-950/95 p-6 sm:p-7 text-center space-y-4 shadow-2xl ${
          victory ? "border-emerald-400/50 animate-green-restore" : "border-white/15"
        }`}
      >
        <div
          className={`mx-auto w-16 h-16 rounded-2xl flex items-center justify-center ${
            victory ? "bg-emerald-500/20 text-emerald-400" : "bg-rose-500/20 text-rose-400"
          }`}
        >
          {victory ? <Trophy className="w-9 h-9" /> : <RotateCcw className="w-9 h-9" />}
        </div>

        <div className="space-y-1.5">
          <h2 className="text-2xl font-black text-white">
            {victory ? "إغلاق قلب المفاعل — انتصار كامل!" : "سقط البطل في المعركة"}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            {victory
              ? "اتحد الأبطال الـ 12 لإغلاق النواة والنجاة من الانهيار، وأتممت حملة الـ 120 مهمة بالكامل!"
              : `توقفت عند المهمة ${formatMissionCode(hud.missionId)} — أعد المحاولة لإسقاط الغزاة.`}
          </p>
        </div>

        {victory && (
          <div className="space-y-2.5">
            {/* Red Meter Collapse -> Green Restoration */}
            <div className="rounded-xl border border-rose-500/35 bg-rose-950/40 px-3 py-1.5 text-xs font-black text-rose-300 font-mono-num animate-red-collapse">
              00:00 — انهيار العداد الأحمر للخطر!
            </div>
            <div className="rounded-xl border border-emerald-400/45 bg-emerald-500/15 px-3 py-2 flex items-center justify-center gap-2 text-xs font-black text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>عودة الإضاءة الخضراء على الخريطة · استعادة الشبكة 100%</span>
            </div>

            {/* Series Completion Crest for the Hero who cleared 120/120 */}
            <div
              className="rounded-2xl border p-3 flex items-center gap-3 text-right"
              style={{
                backgroundColor: `${hero.accentHex}18`,
                borderColor: `${hero.accentHex}66`,
              }}
            >
              <div className="w-11 h-11 rounded-xl bg-black/40 border border-white/15 flex items-center justify-center shrink-0">
                <HeroEmblem heroId={hud.heroId} className="w-8 h-8" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[11px] font-black text-amber-300">
                  <Award className="w-3.5 h-3.5" />
                  <span>شارة إتمام السلسلة (120/120)</span>
                </div>
                <div className="text-sm font-black text-white truncate">
                  {hero.name} · {LOCOMOTION_BADGES[hero.locomotion]}
                </div>
              </div>
            </div>
          </div>
        )}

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
};

/* ==================== 7B. INTRA-CHAPTER FAST WIPE OVERLAY (0.42s) ==================== */
export const MissionWipeOverlay: React.FC<{
  missionId: number;
  stars: number;
}> = ({ missionId, stars }) => {
  const m = MISSIONS[missionId - 1] || MISSIONS[0];
  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center overflow-hidden"
    >
      <div className="w-full h-full bg-gradient-to-l from-slate-950 via-sky-950/95 to-slate-950 flex flex-col items-center justify-center gap-2 animate-mission-wipe">
        <div className="text-xs font-black text-sky-300">
          الفصل {m.chapter}: {m.chapterName}
        </div>
        <div className="text-3xl sm:text-5xl font-black text-white font-mono-num tracking-wider">
          {formatMissionCode(missionId)}
        </div>
        <div className="flex items-center gap-1.5">
          {Array.from({ length: 3 }).map((_, i) => (
            <Star
              key={i}
              className={`w-5 h-5 ${
                i < stars ? "fill-amber-400 text-amber-400" : "text-slate-600"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

/* ==================== 7C. CHAPTER FINALE CUTSCENE LOOP (3-5s EVERY 20 MISSIONS) ==================== */
export const ChapterCutsceneOverlay: React.FC<{
  completedChapter: number;
  onFinish: () => void;
}> = ({ completedChapter, onFinish }) => {
  const ch = CHAPTERS[Math.max(0, Math.min(CHAPTERS.length - 1, completedChapter - 1))];
  const restorationPct = Math.min(100, Math.round((completedChapter / 6) * 100));

  useEffect(() => {
    const t = window.setTimeout(onFinish, 4000);
    return () => window.clearTimeout(t);
  }, [onFinish]);

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 pointer-events-auto flex flex-col justify-between p-4 sm:p-8 bg-gradient-to-t from-slate-950/90 via-transparent to-slate-950/80"
    >
      {/* Top Banner */}
      <div className="max-w-2xl mx-auto w-full rounded-2xl border border-emerald-400/35 bg-slate-950/85 backdrop-blur-md p-4 text-center space-y-2 shadow-2xl">
        <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-black">
          <Sparkles className="w-3.5 h-3.5" />
          <span>مشهد إتمام الفصل {ch.chapter}: {ch.chapterName}</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-white">{ch.storyArc}</h2>
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-black">
            <span className="text-sky-300">نسبة استعادة الشبكة</span>
            <span className="text-emerald-300 font-mono-num">{restorationPct}%</span>
          </div>
          <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-l from-emerald-400 via-teal-400 to-sky-400 transition-all duration-1000"
              style={{ width: `${restorationPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Bottom 12 Heroes Backdrop Strip + Skip */}
      <div className="max-w-3xl mx-auto w-full rounded-2xl border border-white/15 bg-slate-950/85 backdrop-blur-md p-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-amber-300">
            لقطة تحالف الأبطال الـ 12 في الميدان ({ch.heroesRole})
          </span>
          <button
            onClick={onFinish}
            className="px-3 py-1 rounded-lg bg-sky-500 hover:bg-sky-400 text-white text-xs font-black cursor-pointer"
          >
            متابعة ←
          </button>
        </div>
        <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
          {HERO_LIST.map((h) => (
            <div
              key={h.id}
              className="flex flex-col items-center gap-0.5 p-1 rounded-lg bg-white/5 border border-white/10"
              title={h.name}
            >
              <HeroEmblem heroId={h.id} className="w-5 h-5" />
              <span className="text-[8px] font-bold text-slate-300 truncate max-w-full">
                {h.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ==================== 8. ROTATE TO LANDSCAPE HINT ==================== */
export const RotateDeviceHint: React.FC = () => {
  const [isPortrait, setIsPortrait] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return isMobileDevice() && window.innerHeight > window.innerWidth;
  });
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handleOrientation = () => {
      const portrait = isMobileDevice() && window.innerHeight > window.innerWidth;
      setIsPortrait(portrait);
    };
    window.addEventListener("resize", handleOrientation);
    window.addEventListener("orientationchange", handleOrientation);
    return () => {
      window.removeEventListener("resize", handleOrientation);
      window.removeEventListener("orientationchange", handleOrientation);
    };
  }, []);

  if (!isPortrait || dismissed) return null;

  return (
    <div
      dir="rtl"
      className="fixed top-2.5 inset-x-2.5 sm:inset-x-auto sm:left-4 z-50 pointer-events-auto rounded-2xl border border-sky-400/40 bg-slate-950/95 backdrop-blur-md px-3.5 py-2 shadow-2xl flex items-center justify-between gap-3 animate-pulse"
    >
      <div className="flex items-center gap-2 min-w-0">
        <div className="w-7 h-7 rounded-lg bg-sky-500/20 border border-sky-400/40 flex items-center justify-center shrink-0">
          <Smartphone className="w-4 h-4 text-sky-400 rotate-90" />
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-black text-white truncate">دوّر الهاتف بالعرض (Landscape)</div>
          <div className="text-[9px] text-slate-300 truncate">لتجربة لعب ثلاثية أبعاد كاملة</div>
        </div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={async () => {
            await requestLandscapeOrientation();
            setDismissed(true);
          }}
          className="px-2.5 py-1 rounded-xl bg-gradient-to-l from-sky-500 to-blue-600 active:from-sky-400 active:to-blue-500 text-white font-black text-[10px] shadow cursor-pointer flex items-center gap-1"
        >
          <Maximize className="w-3 h-3" />
          <span>فتح بالعرض</span>
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="p-1 rounded-lg bg-white/10 text-slate-400 hover:text-white cursor-pointer"
          title="إغلاق"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
