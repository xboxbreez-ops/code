import { useState, useCallback } from "react";
import { Gamepad2, Film, Shield, Globe, Settings, FolderOpen, Monitor } from "lucide-react";
import wallpaper1 from "@/assets/wallpaper.jpg";
import robloxIcon from "@/assets/roblox-icon.png";
import { BootScreen } from "@/components/desktop/BootScreen";
import { Taskbar } from "@/components/desktop/Taskbar";
import { DesktopWindow } from "@/components/desktop/DesktopWindow";
import { DesktopClock } from "@/components/desktop/DesktopClock";
import { DesktopIcon } from "@/components/desktop/DesktopIcon";
import { InfGames } from "@/components/desktop/apps/InfGames";
import { InfinityMovies } from "@/components/desktop/apps/InfinityMovies";
import { InfinityProxy } from "@/components/desktop/apps/InfinityProxy";
import { SettingsApp } from "@/components/desktop/apps/SettingsApp";
import { WindowsSimulation } from "@/components/desktop/apps/WindowsSimulation";
import { RobloxApp } from "@/components/desktop/apps/RobloxApp";

interface WindowState {
  id: string;
  title: string;
  icon: React.ReactNode;
  appId: string;
  pos: { x: number; y: number };
  size: { w: number; h: number };
}

const desktopApps = [
  { id: "games", label: "Inf Games", icon: <Gamepad2 className="w-6 h-6 text-foreground/70" /> },
  { id: "movies", label: "Infinity Movies", icon: <Film className="w-6 h-6 text-foreground/70" /> },
  { id: "proxy", label: "Infinity Pr0xy", icon: <Shield className="w-6 h-6 text-foreground/70" /> },
  { id: "roblox", label: "Roblox", icon: <img src={robloxIcon} alt="Roblox" className="w-6 h-6 rounded" /> },
  { id: "windows", label: "Windows Sim", icon: <Monitor className="w-6 h-6 text-foreground/70" /> },
  { id: "files", label: "Files", icon: <FolderOpen className="w-6 h-6 text-foreground/70" /> },
  { id: "settings", label: "Settings", icon: <Settings className="w-6 h-6 text-foreground/70" /> },
];

function getAppTitle(id: string): string {
  const map: Record<string, string> = {
    games: "Inf Games", movies: "Infinity Movies", proxy: "Infinity Pr0xy",
    roblox: "Roblox", windows: "Windows Simulation",
    files: "Files", settings: "Settings",
  };
  return map[id] || id;
}

let windowCounter = 0;

export default function Index() {
  const [booted, setBooted] = useState(false);
  const [windows, setWindows] = useState<WindowState[]>([]);
  const [activeWindow, setActiveWindow] = useState<string | null>(null);
  const [currentWallpaper, setCurrentWallpaper] = useState(wallpaper1);
  const [wallpaperAnimDone, setWallpaperAnimDone] = useState(false);

  const renderAppContent = useCallback((appId: string) => {
    switch (appId) {
      case "games": return <InfGames />;
      case "movies": return <InfinityMovies />;
      case "proxy": return <InfinityProxy />;
      case "roblox": return <RobloxApp />;
      case "windows": return <WindowsSimulation />;
      case "settings": return (
        <SettingsApp
          currentWallpaper={currentWallpaper}
          onWallpaperChange={setCurrentWallpaper}
        />
      );
      case "files": return (
        <div className="flex items-center justify-center h-full text-muted-foreground font-mono-code text-sm">
          <FolderOpen className="w-8 h-8 mr-3 opacity-30" /> No files found
        </div>
      );
      default: return null;
    }
  }, [currentWallpaper]);

  const openApp = useCallback((appId: string) => {
    const existing = windows.find((w) => w.appId === appId);
    if (existing) {
      setActiveWindow(existing.id);
      return;
    }
    const id = `${appId}-${++windowCounter}`;
    const offset = (windows.length % 5) * 30;
    const app = desktopApps.find((a) => a.id === appId);
    const newWin: WindowState = {
      id,
      title: getAppTitle(appId),
      icon: app?.icon || <Globe className="w-4 h-4" />,
      appId,
      pos: { x: 120 + offset, y: 60 + offset },
      size: { w: 820, h: 520 },
    };
    setWindows((prev) => [...prev, newWin]);
    setActiveWindow(id);
  }, [windows]);

  const closeWindow = useCallback((id: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
    setActiveWindow((prev) => (prev === id ? null : prev));
  }, []);

  if (!booted) {
    return <BootScreen onComplete={() => setBooted(true)} />;
  }

  return (
    <div className="h-screen w-screen overflow-hidden relative select-none">
      <img
        src={currentWallpaper}
        alt="Desktop wallpaper"
        className={`absolute inset-0 w-full h-full object-cover transition-all duration-500 ${
          wallpaperAnimDone ? "" : "animate-wallpaper-drift"
        }`}
        onAnimationEnd={() => setWallpaperAnimDone(true)}
        width={1920}
        height={1080}
      />
      {/* Center clock */}
      <DesktopClock />

      <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{
        backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, hsla(0,0%,100%,0.03) 2px, hsla(0,0%,100%,0.03) 4px)",
      }} />

      <div className="absolute top-4 left-4 flex flex-col gap-1 z-10">
        {desktopApps.map((app) => (
          <DesktopIcon
            key={app.id}
            label={app.label}
            icon={app.icon}
            onDoubleClick={() => openApp(app.id)}
          />
        ))}
      </div>

      {windows.map((win) => (
        <DesktopWindow
          key={win.id}
          id={win.id}
          title={win.title}
          icon={win.icon}
          isActive={activeWindow === win.id}
          onClose={() => closeWindow(win.id)}
          onFocus={() => setActiveWindow(win.id)}
          defaultPos={win.pos}
          defaultSize={win.size}
        >
          {renderAppContent(win.appId)}
        </DesktopWindow>
      ))}

      <Taskbar
        openWindows={windows.map((w) => ({ id: w.id, title: w.title, icon: w.icon }))}
        activeWindow={activeWindow}
        onWindowClick={(id) => setActiveWindow(id)}
        onSearchClick={() => {}}
      />
    </div>
  );
}
