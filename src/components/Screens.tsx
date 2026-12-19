import React, { useEffect, useRef, useState } from "react";
import {
  CHAPTERS,
  DEFAULT_MOBILE_SETTINGS,
  Difficulty,
  EnterableInteriorDef,
  HEROES,
  HERO_LIST,
  HeroId,
  HudState,
  LOCOMOTION_BADGES,
  LandmarkDef,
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
  Crosshair,
  Gamepad2,
  MapPin,
  Maximize,
  Minimize,
  Navigation,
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
  ZoomIn,
  ZoomOut,
} from "lucide-react";

/* ==================== 1. SPLASH SCREEN (CINEMATIC OPENING) ==================== */
export const SplashScreen: React.FC<{
  onEnterHeroes: () => void;
}> = ({ onEnterHeroes }) => {
  const sagaTeaser = [
    { ch: "01", title: "الاستنفار", sub: "تشويش تايمز سكوير" },
    { ch: "02", title: "الإمداد", sub: "كمين القوافل" },
    { ch: "03", title: "الأبراج", sub: "إشارة الميناء" },
    { ch: "04", title: "الانهيار", sub: "معركة الإخلاء" },
    { ch: "05", title: "القبو", sub: "اختراق أولترون" },
    { ch: "06", title: "المفاعل", sub: "مواجهة ثانوس" },
  ];

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-3 sm:p-5 overflow-y-auto overscroll-contain"
    >
      {/* Atmospheric diagonal light beams */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute -top-32 left-1/2 -translate-x-1/2 w-[900px] h-[420px] rounded-full blur-3xl opacity-35"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(14,165,233,0.55) 0%, rgba(239,68,68,0.28) 45%, transparent 75%)",
          }}
        />
        <div
          className="absolute bottom-0 inset-x-0 h-56 opacity-50"
          style={{
            background:
              "linear-gradient(to top, rgba(2,6,23,0.95) 0%, transparent 100%)",
          }}
        />
      </div>

      <div className="relative w-full max-w-3xl max-h-[94dvh] overflow-y-auto rounded-[28px] border border-sky-400/35 bg-gradient-to-b from-slate-900/90 via-slate-950/92 to-black/95 p-5 sm:p-9 shadow-[0_0_80px_rgba(14,165,233,0.18)] text-center space-y-5 my-auto">
        {/* Pulsing Reactor Rings + Emblem */}
        <div className="relative mx-auto w-24 h-24 sm:w-28 sm:h-28 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-sky-400/35 animate-ping" style={{ animationDuration: "3.2s" }} />
          <div className="absolute inset-1.5 rounded-full border-2 border-dashed border-sky-400/50 animate-spin" style={{ animationDuration: "18s" }} />
          <div className="relative w-20 h-20 sm:w-22 sm:h-22 rounded-2xl bg-gradient-to-br from-sky-500/30 via-slate-900/90 to-red-600/30 border border-sky-300/60 flex items-center justify-center shadow-[0_0_32px_rgba(56,189,248,0.45)]">
            <AvengersEmblem className="w-12 h-12 sm:w-14 sm:h-14" />
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-500/15 border border-red-400/40 text-red-200 text-[11px] sm:text-xs font-black tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>حالة طوارئ في مانهاتن · القصة الكاملة 6 فصول</span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-none drop-shadow-[0_4px_24px_rgba(56,189,248,0.35)]">
            أبطال الأفنجرز <span className="bg-gradient-to-l from-sky-300 to-blue-500 bg-clip-text text-transparent">3D</span>
          </h1>
          <p className="text-xs sm:text-base text-slate-200 max-w-2xl mx-auto leading-relaxed font-medium">
            إشارة تشويش غامضة تشلّ دفاعات نيويورك وتفتح السماء أمام الدرونات والقناصين.
            كشْف الخيانة يبدأ في تايمز سكوير… وينتهي في مواجهة مصيرية ضد <span className="text-rose-300 font-black">أولترون وثانوس</span> في قلب المفاعل.
          </p>
        </div>

        {/* 6-Chapter Saga Story Timeline */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-center pt-1">
          {sagaTeaser.map((step, i) => (
            <div
              key={step.ch}
              className={`rounded-xl border p-2 transition ${
                i === 0
                  ? "border-sky-400/55 bg-sky-500/15 text-sky-100"
                  : i === 5
                  ? "border-rose-400/45 bg-rose-500/12 text-rose-100"
                  : "border-white/10 bg-white/5 text-slate-300"
              }`}
            >
              <div className="text-[10px] font-mono-num font-black text-amber-300">
                فصل {step.ch}
              </div>
              <div className="text-[11px] font-black text-white leading-tight mt-0.5">
                {step.title}
              </div>
              <div className="text-[9px] text-slate-300 truncate mt-0.5">
                {step.sub}
              </div>
            </div>
          ))}
        </div>

        {/* Bold Heroic Action CTA: always pick a character before entering the story */}
        <div className="flex flex-col sm:flex-row gap-3 pt-1 justify-center">
          <button
            onClick={onEnterHeroes}
            className="w-full sm:max-w-md py-3.5 px-7 rounded-2xl bg-gradient-to-l from-red-600 via-rose-500 to-amber-500 hover:from-red-500 hover:to-amber-400 text-white font-black text-base shadow-[0_10px_30px_rgba(239,68,68,0.35)] transition active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Swords className="w-5 h-5" />
            <span>اختر بطلك وابدأ القصة</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-slate-300 pt-0.5">
          <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10">12 بطلاً بقدرات حصرية</span>
          <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10">مشاهد سينمائية وحوارات</span>
          <span className="px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10">قتال جوي وأرضي وتصويب 3D</span>
        </div>

        <div className="flex justify-center pt-0.5">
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
  onStartStoryWithHero?: () => void;
  onBack: () => void;
  onStartHeroZoom?: () => void;
}> = ({ selectedHero, onSelectHero, onContinueToMission, onStartStoryWithHero, onBack, onStartHeroZoom }) => {
  const hero = HEROES[selectedHero];
  const currentIdx = HERO_LIST.findIndex((h) => h.id === selectedHero);
  const [isZooming, setIsZooming] = useState(false);
  const zoomTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (zoomTimerRef.current !== null) {
        window.clearTimeout(zoomTimerRef.current);
      }
    };
  }, []);

  const stepHero = (delta: number) => {
    const next = (currentIdx + delta + HERO_LIST.length) % HERO_LIST.length;
    onSelectHero(HERO_LIST[next].id);
  };

  const handleConfirmHero = () => {
    if (isZooming) return;
    setIsZooming(true);
    onStartHeroZoom?.();
    zoomTimerRef.current = window.setTimeout(() => {
      zoomTimerRef.current = null;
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

        <div className="flex items-center gap-2">
          {onStartStoryWithHero && (
            <button
              onClick={() => {
                if (isZooming) return;
                setIsZooming(true);
                onStartHeroZoom?.();
                zoomTimerRef.current = window.setTimeout(() => {
                  zoomTimerRef.current = null;
                  onStartStoryWithHero();
                }, 260);
              }}
              className="px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-l from-red-600 via-rose-500 to-amber-500 hover:from-red-500 hover:to-amber-400 text-white text-xs sm:text-sm font-black shadow-lg cursor-pointer flex items-center gap-1.5"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>ابدأ القصة</span>
            </button>
          )}
          <button
            onClick={handleConfirmHero}
            className="px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-l from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white text-xs sm:text-sm font-black shadow-lg cursor-pointer flex items-center gap-1.5"
          >
            <span>اختيار المهمة</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>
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
        <span><strong className="text-white">W/A/S / الأسهم:</strong> حركة</span>
        <span><strong className="text-white">سحب الماوس:</strong> تدوير الكاميرا</span>
        <span><strong className="text-white">Space:</strong> طيران / تأرجح بالشباك / قفز</span>
        <span><strong className="text-white">X:</strong> هبوط</span>
        <span><strong className="text-white">يسار / J:</strong> هجوم</span>
        <span><strong className="text-white">يمين / Z:</strong> مهارة قوية</span>
        <span><strong className="text-white">Q:</strong> أداة البطل</span>
        <span><strong className="text-white">D:</strong> دفاع / صد</span>
        <span><strong className="text-white">C:</strong> قدرة مميزة / صواريخ</span>
        <span><strong className="text-white">E / Tab:</strong> وضع التصويب</span>
        <span><strong className="text-white">H:</strong> قدرة حصرية</span>
        <span><strong className="text-white">R:</strong> خارقة</span>
        <span><strong className="text-white">F:</strong> إعدام نهائي</span>
        <span><strong className="text-white">M:</strong> خريطة</span>
      </div>
      <div className="pointer-events-auto md:hidden rounded-2xl border border-white/10 bg-slate-950/80 px-3 py-2 text-[11px] text-slate-300 text-center">
        <strong className="text-sky-300">تحكم الموبايل:</strong> عصا اليسار للحركة · اسحب وسط الشاشة للكاميرا · أزرار اليمين للقتال والطيران
      </div>
    </div>
  );
};

/* ==================== 3.5 CITY MINIMAP & TACTICAL FULL MAP ==================== */
export const CityMinimap: React.FC<{
  hud: HudState;
  onOpenTacticalMap: () => void;
}> = ({ hud, onOpenTacticalMap }) => {
  const [zoomLevel, setZoomLevel] = useState<1 | 2 | 3>(2);
  const px = hud.radarX || 0;
  const pz = hud.radarZ || 0;
  const rotY = hud.playerRotY || 0;

  // View ranges in world meters: 85m (tactical street), 170m (blocks), 340m (district)
  const viewRange = zoomLevel === 1 ? 85 : zoomLevel === 2 ? 170 : 340;
  const svgSize = 150;
  const cx = 75;
  const cy = 75;
  const maxR = 67;
  const scale = maxR / viewRange;

  // NS Avenues: [-440, -396, -352, -308, -264, -220, -176, -132, -88, -44, 0, 44, 88, 132, 176, 220, 264, 308, 352]
  const avenues = [-440, -396, -352, -308, -264, -220, -176, -132, -88, -44, 0, 44, 88, 132, 176, 220, 264, 308, 352];
  // EW Streets: [-440, -396, -352, -308, -264, -220, -176, -132, -88, -44, 0, 44, 88, 132, 176, 220, 264, 308, 352, 396]
  const streets = [-440, -396, -352, -308, -264, -220, -176, -132, -88, -44, 0, 44, 88, 132, 176, 220, 264, 308, 352, 396];

  const visibleAvenues = avenues.filter((ax) => Math.abs(ax - px) <= viewRange + 25);
  const visibleStreets = streets.filter((az) => Math.abs(az - pz) <= viewRange + 25);

  // Central Park bounds: [-210, -210] to [-60, -60]
  const cpMinX = cx + (-210 - px) * scale;
  const cpMaxX = cx + (-60 - px) * scale;
  const cpMinZ = cy + (-210 - pz) * scale;
  const cpMaxZ = cy + (-60 - pz) * scale;
  const showCentralPark = cpMaxX > 0 && cpMinX < svgSize && cpMaxZ > 0 && cpMinZ < svgSize;

  // Island land bounds: [-468, -468] to [376, 422]
  const islMinX = cx + (-468 - px) * scale;
  const islMaxX = cx + (376 - px) * scale;
  const islMinZ = cy + (-468 - pz) * scale;
  const islMaxZ = cy + (422 - pz) * scale;

  // Active target waypoint
  const targetWp = (hud.radarWaypoints || []).find((w) => w.type === "target" || w.type === "custom");
  let targetDistMeters = 0;
  let targetScreenX = 0;
  let targetScreenY = 0;

  if (targetWp) {
    const tdx = targetWp.x - px;
    const tdz = targetWp.z - pz;
    targetDistMeters = Math.round(Math.hypot(tdx, tdz));
    const tRelX = tdx * scale;
    const tRelZ = tdz * scale;
    const tDist = Math.hypot(tRelX, tRelZ);
    if (tDist <= maxR - 8) {
      targetScreenX = cx + tRelX;
      targetScreenY = cy + tRelZ;
    } else {
      targetScreenX = cx + (tRelX / tDist) * (maxR - 7);
      targetScreenY = cy + (tRelZ / tDist) * (maxR - 7);
    }
  }

  return (
    <div className="pointer-events-auto relative flex flex-col items-center select-none shrink-0 group">
      {/* District Pill Header */}
      <div className="flex items-center justify-between w-full px-2.5 py-1 rounded-t-2xl bg-slate-950/95 border-t border-x border-sky-400/40 text-[10px] font-black text-sky-300 shadow">
        <span className="truncate max-w-[95px] sm:max-w-[125px]">
          {hud.currentDistrict || "ميدتاون"}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setZoomLevel((z) => (z === 1 ? 2 : z === 2 ? 3 : 1));
            }}
            className="px-1.5 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-white font-mono text-[9px] cursor-pointer"
            title="تبديل مقياس الرادار (85م / 170م / 340م)"
          >
            {zoomLevel === 1 ? "قريب" : zoomLevel === 2 ? "متوسط" : "شامل"}
          </button>
          <button
            type="button"
            onClick={onOpenTacticalMap}
            className="p-1 rounded-md bg-sky-500/20 hover:bg-sky-500/40 text-sky-200 cursor-pointer flex items-center justify-center"
            title="فتح الخريطة التكتيكية الشاملة (M)"
          >
            <Maximize className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Circular Radar Card */}
      <div
        onClick={onOpenTacticalMap}
        className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-b-2xl border-b border-x border-sky-400/35 bg-slate-950/95 overflow-hidden shadow-2xl flex items-center justify-center cursor-pointer transition hover:border-sky-400/60"
      >
        <svg viewBox="0 0 150 150" className="w-full h-full">
          <defs>
            <clipPath id="radarMask">
              <circle cx={cx} cy={cy} r={maxR} />
            </clipPath>
          </defs>

          {/* Deep Ocean Water Background */}
          <circle cx={cx} cy={cy} r={maxR} fill="#0b1b2d" />

          {/* Clipped Island Land & Road Grid */}
          <g clipPath="url(#radarMask)">
            {/* Island Land Surface */}
            <rect
              x={islMinX}
              y={islMinZ}
              width={Math.max(0, islMaxX - islMinX)}
              height={Math.max(0, islMaxZ - islMinZ)}
              fill="#131e2c"
              stroke="#334155"
              strokeWidth="1.2"
            />

            {/* Central Park Lush Green Reserve */}
            {showCentralPark && (
              <rect
                x={cpMinX}
                y={cpMinZ}
                width={Math.max(0, cpMaxX - cpMinX)}
                height={Math.max(0, cpMaxZ - cpMinZ)}
                fill="#14532d"
                stroke="#16a34a"
                strokeWidth="0.8"
                rx="2"
                opacity="0.85"
              />
            )}

            {/* NS Avenues (Vertical Road Bands) */}
            {visibleAvenues.map((ax) => {
              const rx = cx + (ax - px) * scale;
              return (
                <line
                  key={`av-${ax}`}
                  x1={rx}
                  y1={cy - maxR}
                  x2={rx}
                  y2={cy + maxR}
                  stroke="#1e293b"
                  strokeWidth="3.4"
                />
              );
            })}

            {/* EW Streets (Horizontal Road Bands) */}
            {visibleStreets.map((az) => {
              const rz = cy + (az - pz) * scale;
              return (
                <line
                  key={`st-${az}`}
                  x1={cx - maxR}
                  y1={rz}
                  x2={cx + maxR}
                  y2={rz}
                  stroke="#1e293b"
                  strokeWidth="3.4"
                />
              );
            })}

            {/* Center Lane Stripes */}
            {visibleAvenues.map((ax) => {
              const rx = cx + (ax - px) * scale;
              return (
                <line
                  key={`cav-${ax}`}
                  x1={rx}
                  y1={cy - maxR}
                  x2={rx}
                  y2={cy + maxR}
                  stroke="#334155"
                  strokeWidth="0.75"
                  strokeDasharray="2.5,2.5"
                />
              );
            })}
            {visibleStreets.map((az) => {
              const rz = cy + (az - pz) * scale;
              return (
                <line
                  key={`cst-${az}`}
                  x1={cx - maxR}
                  y1={rz}
                  x2={cx + maxR}
                  y2={rz}
                  stroke="#334155"
                  strokeWidth="0.75"
                  strokeDasharray="2.5,2.5"
                />
              );
            })}

            {/* Dashed Navigation Line toward Target */}
            {targetWp && (
              <line
                x1={cx}
                y1={cy}
                x2={targetScreenX}
                y2={targetScreenY}
                stroke={targetWp.color || "#f59e0b"}
                strokeWidth="1.2"
                strokeDasharray="3,3"
                opacity="0.9"
              />
            )}

            {/* Waypoints & Entity Pins */}
            {(hud.radarWaypoints || []).map((wp, i) => {
              const rx = (wp.x - px) * scale;
              const rz = (wp.z - pz) * scale;
              const dist = Math.hypot(rx, rz);
              if (dist > maxR - 4) return null;
              const sx = cx + rx;
              const sy = cy + rz;

              if (wp.type === "interior") {
                return (
                  <rect
                    key={i}
                    x={sx - 2.5}
                    y={sy - 2.5}
                    width="5"
                    height="5"
                    fill="#06b6d4"
                    rx="1"
                    stroke="#ffffff"
                    strokeWidth="0.6"
                  />
                );
              }
              if (wp.type === "landmark") {
                return (
                  <circle
                    key={i}
                    cx={sx}
                    cy={sy}
                    r="3.4"
                    fill={wp.color || "#a855f7"}
                    stroke="#ffffff"
                    strokeWidth="0.7"
                  />
                );
              }
              if (wp.type === "enemy") {
                return (
                  <circle
                    key={i}
                    cx={sx}
                    cy={sy}
                    r="2.8"
                    fill={wp.color || "#ef4444"}
                    stroke="#ffffff"
                    strokeWidth="0.5"
                  />
                );
              }
              return (
                <circle
                  key={i}
                  cx={sx}
                  cy={sy}
                  r="3.5"
                  fill={wp.color || "#f59e0b"}
                  stroke="#ffffff"
                  strokeWidth="0.8"
                />
              );
            })}

            {/* Pulsing Beacon for Mission Target / Custom GPS */}
            {targetWp && (
              <g transform={`translate(${targetScreenX}, ${targetScreenY})`}>
                <circle r="4.4" fill={targetWp.color || "#f59e0b"} stroke="#ffffff" strokeWidth="1" />
                <circle
                  r="7.8"
                  fill="none"
                  stroke={targetWp.color || "#f59e0b"}
                  strokeWidth="0.9"
                  opacity="0.75"
                  strokeDasharray="2.5,2.5"
                />
              </g>
            )}

            {/* Player Vision Cone & Facing Arrow */}
            <g transform={`translate(${cx}, ${cy}) rotate(${(-rotY * 180) / Math.PI + 180})`}>
              <path
                d="M 0 0 L -15 -30 A 32 32 0 0 1 15 -30 Z"
                fill="#10b981"
                fillOpacity="0.25"
              />
              <polygon points="0,-8 5,6 0,3 -5,6" fill="#10b981" stroke="#ffffff" strokeWidth="0.9" />
            </g>
          </g>

          {/* Concentric Range Rings */}
          <circle cx={cx} cy={cy} r={maxR} fill="none" stroke="#38bdf8" strokeWidth="1.2" strokeOpacity="0.4" />
          <circle cx={cx} cy={cy} r={maxR * 0.55} fill="none" stroke="#38bdf8" strokeWidth="0.6" strokeOpacity="0.22" strokeDasharray="3,3" />

          {/* Compass Cardinal Labels */}
          <text x={cx} y="15" textAnchor="middle" fill="#38bdf8" fontSize="8" fontWeight="bold">
            ش
          </text>
          <text x={cx} y="145" textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="bold">
            ج
          </text>
          <text x="141" y={cy + 3} textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="bold">
            ق
          </text>
          <text x="9" y={cy + 3} textAnchor="middle" fill="#94a3b8" fontSize="8" fontWeight="bold">
            غ
          </text>
        </svg>

        {/* Distance Indicator Pill */}
        <div className="absolute bottom-1 px-2.5 py-0.5 rounded-full bg-slate-950/90 border border-amber-400/40 text-[9px] font-black text-amber-300 font-mono-num flex items-center gap-1 shadow-lg">
          <span>🎯</span>
          <span>{targetDistMeters > 0 ? `${targetDistMeters}م` : "استكشاف"}</span>
        </div>
      </div>
    </div>
  );
};

/* ==================== 3.6 FULL-SCREEN TACTICAL CITY MAP MODAL ==================== */
export const TacticalCityMapModal: React.FC<{
  hud: HudState;
  onClose: () => void;
  onSetCustomWaypoint: (x: number, z: number, name: string) => void;
  onClearCustomWaypoint: () => void;
}> = ({ hud, onClose, onSetCustomWaypoint, onClearCustomWaypoint }) => {
  const [filter, setFilter] = useState<"all" | "missions" | "landmarks" | "interiors">("all");
  const px = hud.radarX || 0;
  const pz = hud.radarZ || 0;
  const rotY = hud.playerRotY || 0;

  // Key M or Escape listener to close
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.code === "KeyM" || e.code === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  // Full Manhattan Map Bounds in World Space
  // Island: minX: -468, maxX: 376, minZ: -468, maxZ: 422
  const mapMinX = -540;
  const mapMaxX = 460;
  const mapMinZ = -520;
  const mapMaxZ = 500;
  const mapW = mapMaxX - mapMinX; // 1000
  const mapH = mapMaxZ - mapMinZ; // 1020

  const worldToMap = (wx: number, wz: number) => {
    const xPct = ((wx - mapMinX) / mapW) * 100;
    const yPct = ((wz - mapMinZ) / mapH) * 100;
    return { x: xPct, y: yPct };
  };

  const avenues = [-440, -396, -352, -308, -264, -220, -176, -132, -88, -44, 0, 44, 88, 132, 176, 220, 264, 308, 352];
  const streets = [-440, -396, -352, -308, -264, -220, -176, -132, -88, -44, 0, 44, 88, 132, 176, 220, 264, 308, 352, 396];

  const landmarks: LandmarkDef[] = hud.landmarks || [
    { id: "stark", name: "برج ستارك والأفنجرز", x: -22, z: -176, icon: "🏢", color: "#38bdf8", desc: "المقر الرئيسي والمختبر التكنولوجي للأبطال" },
    { id: "sanctum", name: "معبد سانكتوم سانكتوروم", x: -198, z: 198, icon: "🏛️", color: "#f59e0b", desc: "مقر دكتور سترينج والآثار السحرية القديمة" },
    { id: "expo", name: "قبة ستارك إكسبو", x: -198, z: -22, icon: "🌐", color: "#06b6d4", desc: "قبة المعارض والابتكارات الهندسية المتقدمة" },
    { id: "madison", name: "ساحة ماديسون أرينا", x: 176, z: 66, icon: "🏟️", color: "#ec4899", desc: "الملعب والساحة المركزية لمواجهة التهديدات" },
    { id: "empire", name: "ناطحة سحاب إمباير", x: 110, z: -198, icon: "🗼", color: "#a855f7", desc: "أعلى نقطة رصد وهوائي اتصالات في المدينة" },
    { id: "park", name: "حديقة سنترال بارك", x: -132, z: -132, icon: "🌳", color: "#22c55e", desc: "المساحات الخضراء والبحيرات التوأم وسط المدينة" },
    { id: "harbor", name: "الميناء الجنوبي ورصيف البضائع", x: -6, z: 440, icon: "⚓", color: "#3b82f6", desc: "أرصفة الشحن والحاويات وقوارب الدورية البحرية" },
  ];

  const interiorsList: EnterableInteriorDef[] = hud.interiorsList || [];

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    const wx = Math.round(mapMinX + (clickX / rect.width) * mapW);
    const wz = Math.round(mapMinZ + (clickY / rect.height) * mapH);
    onSetCustomWaypoint(wx, wz, `نقطة إحداثية (${wx}, ${wz})`);
  };

  const customWp = (hud.radarWaypoints || []).find((w) => w.type === "custom");
  const targetWp = (hud.radarWaypoints || []).find((w) => w.type === "target");

  const playerPos = worldToMap(px, pz);

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-2 sm:p-4 overflow-y-auto"
    >
      <div className="w-full max-w-6xl max-h-[96dvh] rounded-3xl border border-sky-400/40 bg-gradient-to-b from-slate-900/95 via-slate-950/98 to-black/98 shadow-2xl flex flex-col overflow-hidden">
        {/* Top Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-white/10 bg-slate-950/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-400">
              <Compass className="w-6 h-6 animate-spin-slow" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-xl font-black text-white">خريطة المدينة الاستراتيجية</h2>
                <span className="px-2 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-300 text-[10px] font-black font-mono-num">
                  مانهاتن 3D
                </span>
              </div>
              <p className="text-xs text-slate-400">
                موقعك الحالي: <strong className="text-white font-mono-num">{hud.currentDistrict || "ميدتاون"}</strong> (X: {Math.round(px)}, Z: {Math.round(pz)})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {customWp && (
              <button
                type="button"
                onClick={onClearCustomWaypoint}
                className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/40 text-rose-300 font-bold text-xs cursor-pointer flex items-center gap-1.5"
              >
                <X className="w-3.5 h-3.5" />
                <span>إلغاء مسار GPS</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white cursor-pointer"
              title="إغلاق (Esc أو M)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Split: Left POI Directory (30%) & Right Interactive Map (70%) */}
        <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
          {/* Side Panel: Directory & Waypoint Selection */}
          <div className="w-full lg:w-80 border-b lg:border-b-0 lg:border-l border-white/10 p-3 sm:p-4 flex flex-col gap-3 overflow-y-auto shrink-0 bg-slate-950/60">
            {/* Filter Tabs */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10 text-xs">
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={`flex-1 py-1 rounded-lg font-bold transition ${
                  filter === "all" ? "bg-sky-500 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                الكل
              </button>
              <button
                type="button"
                onClick={() => setFilter("missions")}
                className={`flex-1 py-1 rounded-lg font-bold transition ${
                  filter === "missions" ? "bg-amber-500 text-slate-950" : "text-slate-400 hover:text-white"
                }`}
              >
                المهام
              </button>
              <button
                type="button"
                onClick={() => setFilter("landmarks")}
                className={`flex-1 py-1 rounded-lg font-bold transition ${
                  filter === "landmarks" ? "bg-purple-500 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                المعالم
              </button>
              <button
                type="button"
                onClick={() => setFilter("interiors")}
                className={`flex-1 py-1 rounded-lg font-bold transition ${
                  filter === "interiors" ? "bg-teal-500 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                مفتوحة
              </button>
            </div>

            {/* Active GPS Waypoint Card */}
            {customWp && (
              <div className="rounded-2xl border border-sky-400/40 bg-sky-950/50 p-3 space-y-1 shadow">
                <div className="flex items-center justify-between text-xs font-black text-sky-300">
                  <div className="flex items-center gap-1.5">
                    <Navigation className="w-4 h-4 text-sky-400 animate-pulse" />
                    <span>مسار GPS النشط</span>
                  </div>
                  <span className="font-mono-num text-[11px] text-white">
                    {Math.round(Math.hypot(customWp.x - px, customWp.z - pz))}م
                  </span>
                </div>
                <div className="text-sm font-bold text-white">{customWp.label}</div>
                <p className="text-[11px] text-slate-300">يظهر شعاع ضوئي سماوي عمودي في العالم لتوجيهك للهدف.</p>
              </div>
            )}

            {/* Mission Objective Card */}
            <div className="rounded-2xl border border-amber-400/40 bg-amber-950/30 p-3 space-y-1.5 shadow">
              <div className="flex items-center justify-between text-xs font-black text-amber-300">
                <span>الهدف الاستراتيجي النشط</span>
                <span className="font-mono-num">
                  {hud.objectiveCurrent} / {hud.objectiveTarget}
                </span>
              </div>
              <div className="text-xs font-bold text-white">{hud.objectiveText}</div>
              {hud.activeBeaconName && (
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-300 bg-white/5 rounded-lg px-2 py-1">
                  <span>الوجهة: {hud.activeBeaconName}</span>
                  <span className="text-amber-400 font-mono-num">{hud.activeBeaconDist ?? hud.nextZoneDist}م</span>
                </div>
              )}
            </div>

            {/* POI List */}
            <div className="space-y-2 flex-1">
              <div className="text-xs font-black text-slate-400">وجهات المدينة القابلة للتتبع:</div>
              {/* Landmarks */}
              {(filter === "all" || filter === "landmarks") &&
                landmarks.map((lm) => {
                  const dist = Math.round(Math.hypot(lm.x - px, lm.z - pz));
                  return (
                    <div
                      key={lm.id}
                      className="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 p-2.5 transition flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xl shrink-0">{lm.icon}</span>
                        <div className="min-w-0">
                          <div className="text-xs font-black text-white truncate">{lm.name}</div>
                          <div className="text-[10px] text-slate-400 truncate">{lm.desc}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[10px] font-bold text-slate-300 font-mono-num">{dist}م</span>
                        <button
                          type="button"
                          onClick={() => onSetCustomWaypoint(lm.x, lm.z, lm.name)}
                          className="px-2 py-1 rounded-lg bg-sky-500 hover:bg-sky-400 text-white text-[10px] font-black cursor-pointer"
                        >
                          GPS
                        </button>
                      </div>
                    </div>
                  );
                })}

              {/* Enterable Buildings */}
              {(filter === "all" || filter === "interiors") &&
                interiorsList.map((intr, idx) => {
                  const dist = Math.round(Math.hypot(intr.x - px, intr.z - pz));
                  return (
                    <div
                      key={`intr-${idx}`}
                      className="rounded-xl border border-teal-500/20 bg-teal-950/20 hover:bg-teal-950/40 p-2.5 transition flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-base shrink-0">🚪</span>
                        <div className="min-w-0">
                          <div className="text-xs font-black text-teal-200 truncate">{intr.name}</div>
                          <div className="text-[10px] text-slate-400 truncate">مبنى مفتوح بالكامل للتجول</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="text-[10px] font-bold text-slate-300 font-mono-num">{dist}م</span>
                        <button
                          type="button"
                          onClick={() => onSetCustomWaypoint(intr.x, intr.z, intr.name)}
                          className="px-2 py-1 rounded-lg bg-teal-500 hover:bg-teal-400 text-white text-[10px] font-black cursor-pointer"
                        >
                          دخول
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Interactive Tactical City Map Canvas / SVG */}
          <div className="flex-1 relative flex items-center justify-center p-2 sm:p-4 bg-slate-950/90 overflow-hidden">
            <div className="relative w-full max-w-2xl aspect-square rounded-2xl border border-sky-400/30 bg-[#091726] shadow-2xl overflow-hidden">
              <svg
                viewBox="0 0 100 102"
                className="w-full h-full cursor-crosshair"
                onClick={handleSvgClick}
              >
                {/* Island Landmass Base */}
                {(() => {
                  const p1 = worldToMap(-468, -468);
                  const p2 = worldToMap(376, 422);
                  return (
                    <rect
                      x={p1.x}
                      y={p1.y}
                      width={p2.x - p1.x}
                      height={p2.y - p1.y}
                      fill="#131e2c"
                      stroke="#475569"
                      strokeWidth="0.8"
                      rx="2"
                    />
                  );
                })()}

                {/* Brooklyn Shoreline to the East */}
                {(() => {
                  const pBk1 = worldToMap(568, -450);
                  const pBk2 = worldToMap(708, 410);
                  return (
                    <rect
                      x={pBk1.x}
                      y={pBk1.y}
                      width={Math.max(0, pBk2.x - pBk1.x)}
                      height={Math.max(0, pBk2.y - pBk1.y)}
                      fill="#0f172a"
                      stroke="#334155"
                      strokeWidth="0.6"
                      rx="1"
                    />
                  );
                })()}

                {/* 3 Bridges to Brooklyn */}
                {[-176, 0, 176].map((bz) => {
                  const bStart = worldToMap(376, bz);
                  const bEnd = worldToMap(568, bz);
                  return (
                    <line
                      key={`br-${bz}`}
                      x1={bStart.x}
                      y1={bStart.y}
                      x2={bEnd.x}
                      y2={bEnd.y}
                      stroke="#dc2626"
                      strokeWidth="1.2"
                      strokeDasharray="2,1"
                    />
                  );
                })}

                {/* Central Park Lush Green Polygon with Lakes */}
                {(() => {
                  const cp1 = worldToMap(-210, -210);
                  const cp2 = worldToMap(-60, -60);
                  return (
                    <g>
                      <rect
                        x={cp1.x}
                        y={cp1.y}
                        width={cp2.x - cp1.x}
                        height={cp2.y - cp1.y}
                        fill="#14532d"
                        stroke="#16a34a"
                        strokeWidth="0.6"
                        rx="1.5"
                      />
                      {/* Central Park Twin Lakes */}
                      {(() => {
                        const lk1 = worldToMap(-110, -110);
                        const lk2 = worldToMap(-154, -154);
                        return (
                          <>
                            <circle cx={lk1.x} cy={lk1.y} r="2.2" fill="#0284c7" stroke="#38bdf8" strokeWidth="0.3" />
                            <circle cx={lk2.x} cy={lk2.y} r="2.1" fill="#0284c7" stroke="#38bdf8" strokeWidth="0.3" />
                          </>
                        );
                      })()}
                    </g>
                  );
                })()}

                {/* South Battery Park */}
                {(() => {
                  const bp1 = worldToMap(-66, 350);
                  const bp2 = worldToMap(110, 400);
                  return (
                    <rect
                      x={bp1.x}
                      y={bp1.y}
                      width={bp2.x - bp1.x}
                      height={bp2.y - bp1.y}
                      fill="#14532d"
                      stroke="#16a34a"
                      strokeWidth="0.5"
                      rx="1"
                    />
                  );
                })()}

                {/* South Cargo Pier */}
                {(() => {
                  const pier1 = worldToMap(-53, 419);
                  const pier2 = worldToMap(41, 461);
                  return (
                    <rect
                      x={pier1.x}
                      y={pier1.y}
                      width={pier2.x - pier1.x}
                      height={pier2.y - pier1.y}
                      fill="#78350f"
                      stroke="#92400e"
                      strokeWidth="0.5"
                      rx="0.5"
                    />
                  );
                })()}

                {/* NS Avenues (Vertical Roads) */}
                {avenues.map((ax) => {
                  const pTop = worldToMap(ax, -468);
                  const pBot = worldToMap(ax, 422);
                  return (
                    <line
                      key={`av-${ax}`}
                      x1={pTop.x}
                      y1={pTop.y}
                      x2={pBot.x}
                      y2={pBot.y}
                      stroke="#1e293b"
                      strokeWidth="1.2"
                    />
                  );
                })}

                {/* EW Streets (Horizontal Roads) */}
                {streets.map((az) => {
                  const pLeft = worldToMap(-468, az);
                  const pRight = worldToMap(376, az);
                  return (
                    <line
                      key={`st-${az}`}
                      x1={pLeft.x}
                      y1={pLeft.y}
                      x2={pRight.x}
                      y2={pRight.y}
                      stroke="#1e293b"
                      strokeWidth="1.2"
                    />
                  );
                })}

                {/* Enterable Buildings Markers */}
                {interiorsList.map((intr, idx) => {
                  const pos = worldToMap(intr.x, intr.z);
                  return (
                    <g key={`int-${idx}`}>
                      <rect
                        x={pos.x - 1.2}
                        y={pos.y - 1.2}
                        width="2.4"
                        height="2.4"
                        fill="#06b6d4"
                        stroke="#ffffff"
                        strokeWidth="0.4"
                        rx="0.4"
                      />
                    </g>
                  );
                })}

                {/* Landmarks Markers & Labels */}
                {landmarks.map((lm) => {
                  const pos = worldToMap(lm.x, lm.z);
                  return (
                    <g key={`lm-${lm.id}`}>
                      <circle cx={pos.x} cy={pos.y} r="2.2" fill={lm.color} stroke="#ffffff" strokeWidth="0.5" />
                      <text
                        x={pos.x}
                        y={pos.y - 3}
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="2.4"
                        fontWeight="bold"
                        className="drop-shadow"
                      >
                        {lm.name.split(" ")[0]}
                      </text>
                    </g>
                  );
                })}

                {/* Active Mission Target Beacon */}
                {targetWp && (() => {
                  const pos = worldToMap(targetWp.x, targetWp.z);
                  return (
                    <g>
                      <circle cx={pos.x} cy={pos.y} r="3.2" fill="#f59e0b" stroke="#ffffff" strokeWidth="0.8" />
                      <circle cx={pos.x} cy={pos.y} r="6.2" fill="none" stroke="#f59e0b" strokeWidth="0.6" strokeDasharray="1.5,1.5" className="animate-pulse" />
                      <text x={pos.x} y={pos.y + 5.5} textAnchor="middle" fill="#f59e0b" fontSize="2.5" fontWeight="bold">
                        {targetWp.label || "الهدف"}
                      </text>
                    </g>
                  );
                })()}

                {/* Custom GPS Waypoint Marker */}
                {customWp && (() => {
                  const pos = worldToMap(customWp.x, customWp.z);
                  return (
                    <g>
                      <circle cx={pos.x} cy={pos.y} r="3.0" fill="#a855f7" stroke="#ffffff" strokeWidth="0.8" />
                      <circle cx={pos.x} cy={pos.y} r="5.8" fill="none" stroke="#a855f7" strokeWidth="0.6" strokeDasharray="1.5,1.5" className="animate-ping" />
                      <text x={pos.x} y={pos.y + 5.2} textAnchor="middle" fill="#c084fc" fontSize="2.4" fontWeight="bold">
                        GPS
                      </text>
                    </g>
                  );
                })()}

                {/* Connection Line from Player to Active Target */}
                {targetWp && (() => {
                  const tPos = worldToMap(targetWp.x, targetWp.z);
                  return (
                    <line
                      x1={playerPos.x}
                      y1={playerPos.y}
                      x2={tPos.x}
                      y2={tPos.y}
                      stroke="#f59e0b"
                      strokeWidth="0.75"
                      strokeDasharray="2,2"
                      opacity="0.85"
                    />
                  );
                })()}

                {/* Connection Line from Player to Custom Waypoint */}
                {customWp && (() => {
                  const cPos = worldToMap(customWp.x, customWp.z);
                  return (
                    <line
                      x1={playerPos.x}
                      y1={playerPos.y}
                      x2={cPos.x}
                      y2={cPos.y}
                      stroke="#a855f7"
                      strokeWidth="0.75"
                      strokeDasharray="2,2"
                      opacity="0.85"
                    />
                  );
                })()}

                {/* Live Player Beacon & Heading Arrow */}
                <g transform={`translate(${playerPos.x}, ${playerPos.y})`}>
                  <circle r="4.2" fill="#10b981" fillOpacity="0.25" />
                  <circle r="2.4" fill="#10b981" stroke="#ffffff" strokeWidth="0.7" />
                  <g transform={`rotate(${(-rotY * 180) / Math.PI + 180})`}>
                    <polygon points="0,-4.5 2.5,2.5 0,1.2 -2.5,2.5" fill="#ffffff" />
                  </g>
                </g>

                {/* Compass Rose on Map Top-Right */}
                <g transform="translate(90, 10)">
                  <circle r="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="0.6" />
                  <text x="0" y="-1.5" textAnchor="middle" fill="#38bdf8" fontSize="3.5" fontWeight="black">
                    N
                  </text>
                  <text x="0" y="4.5" textAnchor="middle" fill="#94a3b8" fontSize="2.8" fontWeight="bold">
                    S
                  </text>
                </g>
              </svg>

              {/* Click prompt overlay */}
              <div className="absolute top-2 right-2 px-2.5 py-1 rounded-xl bg-slate-950/85 border border-white/15 text-[10px] text-slate-300 font-bold pointer-events-none shadow">
                انقر على أي نقطة لتثبيت علامة GPS
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legend Bar */}
        <div className="px-4 sm:px-6 py-2.5 border-t border-white/10 bg-slate-950/90 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-4 text-slate-300">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <span>موقعك الحالي</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <span>هدف المهمة النشط</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
              <span>مسار GPS محدد</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-teal-400" />
              <span>مبنى مفتوح بالكامل</span>
            </div>
          </div>
          <div className="text-[11px] text-slate-400 font-bold">
            اضغط <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white font-mono">M</kbd> أو <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white font-mono">ESC</kbd> للإغلاق
          </div>
        </div>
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
  onOpenTacticalMap?: () => void;
  onToggleAim?: () => void;
  onSkipIntro?: () => void;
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
  onOpenTacticalMap,
  onToggleAim,
  onSkipIntro,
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

      {/* Tactical Over-the-Shoulder Aiming Reticle & Target Lock-On Overlay */}
      {hud.isAiming && !hud.introActive && (
        <AimingReticleOverlay hud={hud} heroColor={hero.accentHex} />
      )}

      {/* Live Story Radio Dialogue Subtitle Overlay */}
      {hud.storyDialogue && !hud.introActive && (
        <StoryDialogueHud dialogue={hud.storyDialogue} heroColor={hero.accentHex} />
      )}

      {/* Epic Mission Opening Fly-In Cinematic Overlay */}
      {hud.introActive && (
        <IntroCinematicOverlay
          title={hud.introTitle ?? ""}
          subtitle={hud.introSubtitle ?? ""}
          chapterLabel={hud.introChapterLabel ?? ""}
          dialogue={hud.storyDialogue ?? null}
          onSkip={() => onSkipIntro?.()}
        />
      )}

      {/* TOP HUD */}
      <div className="flex flex-col gap-1.5 sm:gap-2">
        <div className="flex items-start justify-between gap-2">
          {/* City Minimap Radar (Top-Left) */}
          <CityMinimap
            hud={hud}
            onOpenTacticalMap={onOpenTacticalMap || (() => {})}
          />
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

            {hud.nextZoneName && (
              <div className="rounded-xl border border-sky-400/40 bg-sky-950/85 px-3.5 py-1.5 flex items-center gap-2 text-xs font-black text-sky-200 shadow-lg">
                <Compass
                  className="w-4 h-4 text-sky-400"
                  style={{ transform: `rotate(${hud.nextZoneBearing}deg)` }}
                />
                <span>
                  {hud.isRoaming ? `بوابة ${hud.nextZoneName}` : `الهدف: ${hud.nextZoneName}`} على بُعد{" "}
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
                onClick={onToggleAim}
                className={`p-1 sm:p-2 rounded-lg sm:rounded-xl border transition cursor-pointer ${
                  hud.isAiming
                    ? "border-rose-400 bg-rose-500/30 text-rose-100 shadow-[0_0_12px_rgba(244,63,94,0.45)]"
                    : "border-white/15 bg-slate-950/85 text-slate-200 hover:text-white"
                }`}
                title="وضع التصويب (E / Tab)"
              >
                <Crosshair className="w-3 h-3 sm:w-4 sm:h-4" />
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

          {hud.nextZoneName && (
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
            hotkey="Z"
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
            label="تصويب"
            hotkey="E"
            active={hud.isAiming}
            highlight={hud.isAiming}
            onClick={onToggleAim}
          />
          <SkillButton
            label={hero.buttons.defense}
            hotkey="D"
            cooldownRatio={0}
            active={hud.defenseActive}
            onPointerDown={() => onDefense(true)}
            onPointerUp={() => onDefense(false)}
            onPointerLeave={() => onDefense(false)}
            onPointerCancel={() => onDefense(false)}
          />
          <SkillButton
            label={hero.buttons.signature}
            hotkey="C"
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

          {/* Shoulder Bumpers / Triggers (L1/R1/L2 equivalent for Aim, Flight & Dash) */}
          <div className="absolute -top-5 right-0 flex gap-1">
            <button
              onPointerDown={(e) => {
                e.stopPropagation();
                pulseHaptic(14);
                onToggleAim?.();
              }}
              className={`px-1 py-0.5 rounded border text-[7px] font-black touch-none active:scale-95 shadow flex items-center gap-0.5 ${
                hud.isAiming
                  ? "bg-rose-600 border-rose-200 text-white"
                  : "bg-slate-900/90 border-sky-400/50 text-sky-300"
              }`}
            >
              <Crosshair className="w-2.5 h-2.5" />
              تصويب
            </button>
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

/* ==================== TACTICAL AIMING RETICLE OVERLAY ==================== */
const AimingReticleOverlay: React.FC<{
  hud: HudState;
  heroColor: string;
}> = ({ hud, heroColor }) => {
  const locked = !!hud.aimLocked;
  const activeColor = locked ? "#f43f5e" : heroColor || "#38bdf8";
  const tx = hud.aimTargetScreenX ?? 50;
  const ty = hud.aimTargetScreenY ?? 50;
  const hpPct = Math.max(0, Math.min(100, (hud.aimTargetHpRatio ?? 0) * 100));

  return (
    <div className="fixed inset-0 z-20 pointer-events-none select-none overflow-hidden">
      {/* Subtle tactical edge frame & vignette */}
      <div
        className="absolute inset-0 transition-opacity duration-200"
        style={{
          background:
            "radial-gradient(circle at center, transparent 42%, rgba(2,6,23,0.42) 100%)",
        }}
      />

      {/* Corner visor brackets */}
      <div
        className="hidden sm:block absolute top-14 left-6 w-8 h-8 border-t-2 border-l-2 rounded-tl-md opacity-70 transition-colors"
        style={{ borderColor: activeColor }}
      />
      <div
        className="hidden sm:block absolute top-14 right-6 w-8 h-8 border-t-2 border-r-2 rounded-tr-md opacity-70 transition-colors"
        style={{ borderColor: activeColor }}
      />
      <div
        className="hidden sm:block absolute bottom-20 left-6 w-8 h-8 border-b-2 border-l-2 rounded-bl-md opacity-70 transition-colors"
        style={{ borderColor: activeColor }}
      />
      <div
        className="hidden sm:block absolute bottom-20 right-6 w-8 h-8 border-b-2 border-r-2 rounded-br-md opacity-70 transition-colors"
        style={{ borderColor: activeColor }}
      />

      {/* Center Precision Crosshair SVG */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
        <svg
          width="112"
          height="112"
          viewBox="0 0 112 112"
          className="drop-shadow-[0_0_8px_rgba(14,165,233,0.45)] transition-transform duration-150"
          style={{ transform: locked ? "scale(0.92)" : "scale(1)" }}
        >
          {/* Outer tactical ring */}
          <circle
            cx="56"
            cy="56"
            r="34"
            fill="none"
            stroke={activeColor}
            strokeWidth="1.2"
            strokeDasharray="10 8"
            opacity="0.65"
          />
          {/* Inner precision arc */}
          <circle
            cx="56"
            cy="56"
            r="16"
            fill="none"
            stroke={activeColor}
            strokeWidth="1.4"
            opacity={locked ? "0.95" : "0.55"}
          />
          {/* Crosshair ticks */}
          <line x1="56" y1="10" x2="56" y2="30" stroke={activeColor} strokeWidth="2" strokeLinecap="round" />
          <line x1="56" y1="82" x2="56" y2="102" stroke={activeColor} strokeWidth="2" strokeLinecap="round" />
          <line x1="10" y1="56" x2="30" y2="56" stroke={activeColor} strokeWidth="2" strokeLinecap="round" />
          <line x1="82" y1="56" x2="102" y2="56" stroke={activeColor} strokeWidth="2" strokeLinecap="round" />
          {/* Micro range ticks */}
          <line x1="51" y1="70" x2="61" y2="70" stroke={activeColor} strokeWidth="1.1" opacity="0.7" />
          <line x1="53" y1="76" x2="59" y2="76" stroke={activeColor} strokeWidth="1.1" opacity="0.5" />
          {/* Center dot */}
          <circle cx="56" cy="56" r={locked ? "3.2" : "2.4"} fill={activeColor} />
          <circle cx="56" cy="56" r="1" fill="#ffffff" />
        </svg>

        {/* Compact Arabic firing hint pill beneath crosshair */}
        <div
          dir="rtl"
          className="mt-1 px-2.5 py-0.5 rounded-full bg-slate-950/75 border text-[9px] sm:text-[10px] font-black tracking-wide whitespace-nowrap shadow-md"
          style={{
            borderColor: locked ? "rgba(244,63,94,0.65)" : "rgba(56,189,248,0.45)",
            color: locked ? "#fecdd3" : "#e0f2fe",
          }}
        >
          {locked ? (
            <span>قفل الهدف نشط · اضغط للإطلاق</span>
          ) : (
            <span className="hidden sm:inline">وضع التصويب · نقر/Q إطلاق · يمين/C صواريخ وليزر · E إغلاق</span>
          )}
          {!locked && <span className="sm:hidden">وضع التصويب نشط</span>}
        </div>
      </div>

      {/* Dynamic Screen-Projected Target Lock-On Diamond */}
      {locked && (
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-75"
          style={{ left: `${tx}%`, top: `${ty}%` }}
        >
          {/* Rotating lock-on diamond */}
          <div className="relative w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center">
            <div className="absolute inset-1 border-2 border-rose-500 rotate-45 rounded-xs shadow-[0_0_14px_rgba(244,63,94,0.7)] animate-pulse" />
            <div className="w-1.5 h-1.5 rounded-full bg-rose-300" />
          </div>

          {/* Target Telemetry Label */}
          <div
            dir="rtl"
            className="mt-1 min-w-[102px] rounded-md border border-rose-400/70 bg-slate-950/88 px-2 py-1 text-center shadow-lg"
          >
            <div className="flex items-center justify-between gap-2 text-[9px] font-black text-rose-200 leading-tight">
              <span className="truncate">{hud.aimTargetName ?? "هدف"}</span>
              <span className="font-mono-num text-amber-300">{hud.aimTargetDist ?? 0}م</span>
            </div>
            {(hud.aimTargetIsAerial || hud.aimTargetIsSniper) && (
              <div className="text-[8px] font-bold text-sky-300 leading-none mt-0.5">
                {hud.aimTargetIsAerial ? "هدف جوي" : "قناص فوق السطح"}
              </div>
            )}
            <div className="mt-1 h-1 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-l from-rose-500 to-amber-400 transition-all duration-100"
                style={{ width: `${hpPct}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ==================== STORY RADIO DIALOGUE HUD ==================== */
const StoryDialogueHud: React.FC<{
  dialogue: NonNullable<HudState["storyDialogue"]>;
  heroColor: string;
}> = ({ dialogue, heroColor }) => {
  const palette =
    dialogue.mood === "villain"
      ? { border: "border-rose-500/65", badge: "bg-rose-600/30 text-rose-200 border-rose-400/50", dot: "bg-rose-500" }
      : dialogue.mood === "alert"
      ? { border: "border-amber-400/65", badge: "bg-amber-500/25 text-amber-200 border-amber-400/50", dot: "bg-amber-400" }
      : dialogue.mood === "hero"
      ? { border: "border-emerald-400/65", badge: "bg-emerald-500/25 text-emerald-200 border-emerald-400/50", dot: "bg-emerald-400" }
      : { border: "border-sky-400/65", badge: "bg-sky-500/25 text-sky-200 border-sky-400/50", dot: "bg-sky-400" };

  return (
    <div
      dir="rtl"
      className="fixed bottom-24 sm:bottom-28 left-1/2 -translate-x-1/2 z-30 w-[min(92vw,540px)] pointer-events-none select-none"
    >
      <div
        className={`rounded-2xl border ${palette.border} bg-slate-950/88 backdrop-blur-md px-4 py-2.5 shadow-2xl space-y-1`}
        style={dialogue.mood === "hero" ? { borderColor: heroColor } : undefined}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className={`w-2 h-2 rounded-full ${palette.dot} animate-pulse shrink-0`} />
            <span className="text-xs sm:text-sm font-black text-white truncate">
              {dialogue.speaker}
            </span>
          </div>
          <span className={`px-2 py-0.5 rounded-full border text-[9px] font-black shrink-0 ${palette.badge}`}>
            {dialogue.role}
          </span>
        </div>
        <p className="text-[11px] sm:text-xs text-slate-200 leading-relaxed font-medium">
          “{dialogue.text}”
        </p>
      </div>
    </div>
  );
};

/* ==================== EPIC INTRO CINEMATIC OVERLAY ==================== */
const IntroCinematicOverlay: React.FC<{
  title: string;
  subtitle: string;
  chapterLabel: string;
  dialogue: HudState["storyDialogue"];
  onSkip: () => void;
}> = ({ title, subtitle, chapterLabel, dialogue, onSkip }) => {
  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-[75] pointer-events-auto flex flex-col justify-between select-none"
    >
      {/* Top Cinema Letterbox Bar */}
      <div className="bg-black/95 h-16 sm:h-20 border-b border-sky-400/20 px-4 sm:px-8 flex items-center justify-between">
        <div className="space-y-0.5">
          <div className="text-[10px] sm:text-xs font-black text-amber-300 tracking-wide">
            {chapterLabel}
          </div>
          <div className="text-xs sm:text-sm font-bold text-slate-300">
            إرسال قصصي مباشر · مانهاتن
          </div>
        </div>
        <button
          type="button"
          onClick={onSkip}
          className="px-4 py-2 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-black text-white transition cursor-pointer"
        >
          تخطي المشهد (Space)
        </button>
      </div>

      {/* Dramatic Center Title Card */}
      <div className="px-4 text-center space-y-2 drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)]">
        <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
          {title}
        </h2>
        <p className="text-xs sm:text-base text-sky-200 max-w-2xl mx-auto font-bold">
          {subtitle}
        </p>
      </div>

      {/* Bottom Cinema Letterbox Bar with Radio Briefing */}
      <div className="bg-black/95 min-h-[5.5rem] sm:min-h-[6.5rem] border-t border-sky-400/20 px-4 sm:px-8 py-3 flex items-center justify-center">
        {dialogue && (
          <div className="max-w-3xl text-center space-y-1">
            <div className="text-[11px] sm:text-xs font-black text-sky-300">
              {dialogue.speaker} · <span className="text-amber-300">{dialogue.role}</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-100 leading-relaxed font-medium">
              “{dialogue.text}”
            </p>
          </div>
        )}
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
              <h3 className="text-base sm:text-lg font-black text-white">إعدادات التحكم والرصد التلقائي</h3>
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

        {/* Auto-Aim & Enemy Detection Settings */}
        <div className="space-y-3 rounded-2xl border border-rose-400/25 bg-rose-950/20 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-black text-rose-100 flex items-center gap-1.5">
                <Crosshair className="w-3.5 h-3.5 text-rose-400" />
                رصد الأعداء والتوجيه التلقائي
              </div>
              <div className="text-[10px] text-slate-300">
                توجيه الصواريخ والليزر والهجمات تلقائياً نحو الخصم
              </div>
            </div>
            <button
              type="button"
              onClick={() => update("autoAimEnabled", !settings.autoAimEnabled)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer transition shrink-0 ${
                settings.autoAimEnabled
                  ? "bg-rose-500 text-white"
                  : "bg-slate-800 text-slate-300"
              }`}
            >
              {settings.autoAimEnabled ? "مفعّل" : "معطّل"}
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-black">
              <span className="text-slate-200">حساسية رصد الأعداء ومدى القفل</span>
              <span className="text-rose-300 font-mono-num">
                {settings.autoAimSensitivity.toFixed(2)}x
              </span>
            </div>
            <input
              type="range"
              min={0.4}
              max={2.0}
              step={0.05}
              disabled={!settings.autoAimEnabled}
              value={settings.autoAimSensitivity}
              onChange={(e) => update("autoAimSensitivity", Number(e.target.value))}
              className="w-full accent-rose-400 cursor-pointer disabled:opacity-40"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>دقيق ومحدود</span>
              <span>متوازن</span>
              <span>فائق 360°</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-black text-slate-200">أولوية اختيار الهدف</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px]">
              {[
                { id: "smart" as const, label: "ذكي" },
                { id: "nearest" as const, label: "الأقرب" },
                { id: "aerial" as const, label: "جوي وقناصة" },
                { id: "crosshair" as const, label: "مركز الشاشة" },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  disabled={!settings.autoAimEnabled}
                  onClick={() => update("autoTargetMode", opt.id)}
                  className={`py-1.5 px-2 rounded-xl border font-bold cursor-pointer transition disabled:opacity-40 ${
                    settings.autoTargetMode === opt.id
                      ? "bg-rose-500/30 border-rose-400 text-white"
                      : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-0.5">
            <div>
              <div className="text-[11px] font-black text-slate-100">تدوير البطل نحو الهدف عند الهجوم</div>
              <div className="text-[10px] text-slate-400">يوجّه جسم البطل والضربات تلقائياً للعدو المرصود</div>
            </div>
            <button
              type="button"
              disabled={!settings.autoAimEnabled}
              onClick={() => update("autoFaceOnAttack", !settings.autoFaceOnAttack)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-black cursor-pointer transition shrink-0 disabled:opacity-40 ${
                settings.autoFaceOnAttack
                  ? "bg-amber-500 text-slate-950"
                  : "bg-slate-800 text-slate-300"
              }`}
            >
              {settings.autoFaceOnAttack ? "مفعّل" : "معطّل"}
            </button>
          </div>
        </div>

        {/* Active Keymap Reference */}
        <div className="rounded-2xl border border-white/10 bg-white/5 px-3.5 py-2.5 space-y-1">
          <div className="text-[11px] font-black text-sky-300">اختصارات لوحة المفاتيح المحدّثة</div>
          <div className="flex flex-wrap gap-1.5 text-[10px] font-bold text-slate-200">
            <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-white/10">D: دفاع</span>
            <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-white/10">Z: ضربة قوية</span>
            <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-white/10">C: مميزة/صواريخ</span>
            <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-white/10">E/Tab: تصويب</span>
            <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-white/10">X: هبوط</span>
          </div>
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
