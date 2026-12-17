import { useEffect, useRef, useState } from "react";
import {
  GameHud,
  HeroGalleryScreen,
  PauseModal,
  ResultModal,
  RotateDeviceHint,
  SplashScreen,
  TitleMissionScreen,
  UpgradeModal,
} from "./components/Screens";
import { AvengersAudio } from "./game/audio";
import { OfflineIndicator } from "./components/PWAComponents";
import { AvengersGameEngine } from "./game/engine";
import {
  Difficulty,
  GameState,
  HeroId,
  HudState,
  INITIAL_HUD,
  MISSIONS,
  MapTheme,
  MobileSettings,
  UpgradeDef,
  loadMobileSettings,
  pickRandomUpgrades,
  requestLandscapeOrientation,
  saveMobileSettings,
} from "./game/types";

type MenuStep = "splash" | "heroes" | "mission";

export function App() {
  const mountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<AvengersGameEngine | null>(null);
  const audioRef = useRef<AvengersAudio>(new AvengersAudio(false));

  const [gameState, setGameState] = useState<GameState>("TITLE_MENU");
  const [menuStep, setMenuStep] = useState<MenuStep>("splash");
  const [selectedHero, setSelectedHero] = useState<HeroId>("spiderman");
  const [selectedMap, setSelectedMap] = useState<MapTheme>("newyork");
  const [selectedMissionId, setSelectedMissionId] = useState<number>(1);
  const [difficulty, setDifficulty] = useState<Difficulty>("spartan");
  const [hud, setHud] = useState<HudState>(INITIAL_HUD);
  const [upgrades, setUpgrades] = useState<UpgradeDef[]>(() => pickRandomUpgrades(3));
  const [clearedMissionId, setClearedMissionId] = useState<number>(1);
  const [muted, setMuted] = useState<boolean>(false);
  const [mobileSettings, setMobileSettings] = useState<MobileSettings>(() => loadMobileSettings());

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const engine = new AvengersGameEngine(el, audioRef.current, {
      onHudChange: (nextHud) => setHud(nextHud),
      onStateChange: (nextState) => setGameState(nextState),
      onMissionVictory: (missionId, _isBoss, isFinal) => {
        setClearedMissionId(missionId);
        if (!isFinal) {
          setUpgrades(pickRandomUpgrades(3));
        }
      },
    });

    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const handleSelectHero = (heroId: HeroId) => {
    audioRef.current.unlock();
    audioRef.current.playClick();
    setSelectedHero(heroId);
    engineRef.current?.previewHero(heroId);
  };

  const handleSelectMap = (map: MapTheme) => {
    audioRef.current.unlock();
    audioRef.current.playClick();
    setSelectedMap(map);
    engineRef.current?.previewMap(map, selectedMissionId);
  };

  const handleSelectMission = (missionId: number) => {
    audioRef.current.unlock();
    audioRef.current.playClick();
    setSelectedMissionId(missionId);
    const m = MISSIONS[missionId - 1] || MISSIONS[0];
    setSelectedHero(m.heroId);
    engineRef.current?.previewHero(m.heroId);
    engineRef.current?.previewMap(selectedMap, missionId);
  };

  const handleLaunchMission = () => {
    audioRef.current.unlock();
    audioRef.current.playClick();
    requestLandscapeOrientation();
    engineRef.current?.previewMap(selectedMap, selectedMissionId);
    engineRef.current?.startNewCampaign(selectedHero, difficulty, selectedMap);
    engineRef.current?.startMission(selectedMissionId, true);
  };

  const handleQuickStart = () => {
    audioRef.current.unlock();
    audioRef.current.playClick();
    requestLandscapeOrientation();
    engineRef.current?.startNewCampaign(selectedHero, difficulty, selectedMap);
    engineRef.current?.startMission(selectedMissionId, true);
  };

  const handleToggleMute = () => {
    const nextMuted = audioRef.current.toggleMute();
    setMuted(nextMuted);
  };

  const handleUpdateMobileSettings = (next: MobileSettings) => {
    setMobileSettings(next);
    saveMobileSettings(next);
    engineRef.current?.applyMobileSettings(next);
  };

  return (
    <main className="relative w-screen h-[100dvh] overflow-hidden bg-[#0e0b0b] select-none">
      {/* Fullscreen 3D WebGL Canvas */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Title Flow Screens */}
      {gameState === "TITLE_MENU" && menuStep === "splash" && (
        <SplashScreen
          onEnterHeroes={() => {
            audioRef.current.unlock();
            audioRef.current.playClick();
            setMenuStep("heroes");
          }}
          onQuickStart={handleQuickStart}
        />
      )}

      {gameState === "TITLE_MENU" && menuStep === "heroes" && (
        <HeroGalleryScreen
          selectedHero={selectedHero}
          onSelectHero={handleSelectHero}
          onContinueToMission={() => {
            audioRef.current.unlock();
            audioRef.current.playClick();
            setMenuStep("mission");
          }}
          onBack={() => {
            audioRef.current.playClick();
            setMenuStep("splash");
          }}
        />
      )}

      {gameState === "TITLE_MENU" && menuStep === "mission" && (
        <TitleMissionScreen
          selectedHero={selectedHero}
          selectedMap={selectedMap}
          selectedMissionId={selectedMissionId}
          difficulty={difficulty}
          highScore={hud.highScore}
          muted={muted}
          mobileSettings={mobileSettings}
          onSelectHero={handleSelectHero}
          onSelectMap={handleSelectMap}
          onSelectMission={handleSelectMission}
          onSelectDifficulty={(d) => {
            audioRef.current.playClick();
            setDifficulty(d);
          }}
          onToggleMute={handleToggleMute}
          onUpdateMobileSettings={handleUpdateMobileSettings}
          onBackToHeroes={() => {
            audioRef.current.playClick();
            setMenuStep("heroes");
          }}
          onLaunchMission={handleLaunchMission}
        />
      )}

      {/* Active Gameplay HUD */}
      {(gameState === "PLAYING" ||
        gameState === "PAUSED" ||
        gameState === "UPGRADE_SELECT") && (
        <GameHud
          hud={hud}
          muted={muted}
          mobileSettings={mobileSettings}
          onUpdateMobileSettings={handleUpdateMobileSettings}
          onToggleMute={handleToggleMute}
          onPause={() => engineRef.current?.pause()}
          onToggleCamera={() => engineRef.current?.toggleCamera()}
          onTouchMove={(x, y) => engineRef.current?.setTouchMove(x, y)}
          onLightAttack={() => engineRef.current?.triggerLightAttack()}
          onHeavyAttack={() => engineRef.current?.triggerHeavyAttack()}
          onToolThrow={() => engineRef.current?.triggerToolThrow()}
          onDefense={(active) => engineRef.current?.triggerDefense(active)}
          onSignature={() => engineRef.current?.triggerSignatureSkill()}
          onHeroPower={() => engineRef.current?.triggerHeroPower()}
          onRage={() => engineRef.current?.triggerRage()}
          onDash={() => engineRef.current?.triggerDash()}
          onFinisher={() => engineRef.current?.triggerFinisher()}
          onFlight={() => engineRef.current?.toggleFlightOrSwing()}
          onAscend={(active) => engineRef.current?.setAscendHeld(active)}
          onDescend={(active) => engineRef.current?.toggleDescend(active)}
        />
      )}

      {/* Modals */}
      {gameState === "PAUSED" && (
        <PauseModal
          mobileSettings={mobileSettings}
          onUpdateMobileSettings={handleUpdateMobileSettings}
          onResume={() => engineRef.current?.resume()}
          onRestart={() => engineRef.current?.startMission(hud.missionId, true)}
          onExit={() => {
            engineRef.current?.returnToTitle();
            setMenuStep("mission");
          }}
        />
      )}

      {gameState === "UPGRADE_SELECT" && (
        <UpgradeModal
          missionId={clearedMissionId}
          upgrades={upgrades}
          onSelect={(upgradeId) => {
            audioRef.current.playClick();
            engineRef.current?.applyUpgrade(upgradeId);
          }}
        />
      )}

      {(gameState === "VICTORY" || gameState === "GAME_OVER") && (
        <ResultModal
          victory={gameState === "VICTORY"}
          hud={hud}
          onRetry={() => {
            audioRef.current.unlock();
            if (gameState === "VICTORY") {
              engineRef.current?.startNewCampaign(selectedHero, difficulty, selectedMap);
              engineRef.current?.startMission(1, true);
            } else {
              engineRef.current?.startMission(hud.missionId, true);
            }
          }}
          onReturnToTitle={() => {
            engineRef.current?.returnToTitle();
            setMenuStep("mission");
          }}
        />
      )}

      <RotateDeviceHint />
      <OfflineIndicator />
    </main>
  );
}

export default App;
