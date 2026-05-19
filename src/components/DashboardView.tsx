import { useEffect, useState } from "react";
import { cn } from "@/src/lib/utils";
import { WebcamFeed } from "./WebcamFeed";
import { VoiceCommandLog } from "@/src/hooks/useVoiceEngine";
import { Activity, Mic, MicOff } from "lucide-react";

interface DashboardViewProps {
  voiceEngine: {
    startListening: () => void;
    stopListening: () => void;
    isListening: boolean;
    volumeData: number[];
    commandLogs: VoiceCommandLog[];
  };
  appMode: "Browser" | "Media" | "Presentation";
  setAppMode: (mode: "Browser" | "Media" | "Presentation") => void;
}

export function DashboardView({ voiceEngine, appMode, setAppMode }: DashboardViewProps) {
  const [status, setStatus] = useState<any>({ performance: { fps: 0, latency: 0 } });
  const [currentGesture, setCurrentGesture] = useState<string>("Scanning...");

  useEffect(() => {
    // Fetch simulated data
    const fetchStatus = async () => {
      try {
        const [statusRes] = await Promise.all([
          fetch('/api/status').then(r => r.json()),
        ]);
        setStatus(statusRes);
      } catch (e) {
        console.error("Failed to fetch API simulated data", e);
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] lg:grid-rows-[1.5fr_1fr] gap-[24px] flex-1">
      {/* Camera Feed */}
      <div className="bg-bg-card border border-border-main rounded-2xl p-5 flex flex-col relative min-h-[350px]">
        <div className="text-[12px] uppercase tracking-[1px] text-text-dim mb-4 font-bold">Real-time Vision Feed</div>
        <div className="bg-black rounded-xl border border-[#1a1e26] flex-1 relative overflow-hidden flex flex-col">
          <div className="flex-1 relative w-full h-full">
            <WebcamFeed onGesture={setCurrentGesture} appMode={appMode} />
          </div>
          <div className="absolute bottom-4 left-4 bg-black/60 px-4 py-2 rounded-lg backdrop-blur-[4px] border border-white/10 z-20 pointer-events-none">
            <div className="text-[10px] text-accent uppercase font-semibold">Active Gesture</div>
            <div className="text-[16px] font-bold text-text-main">{currentGesture}</div>
          </div>
        </div>
      </div>

      {/* Voice Analysis */}
      <div className="bg-bg-card border border-border-main rounded-2xl p-5 flex flex-col">
        <div className="flex justify-between items-center mb-4">
          <div className="text-[12px] uppercase tracking-[1px] text-text-dim font-bold">Voice Interaction</div>
          <button 
             onClick={voiceEngine.isListening ? voiceEngine.stopListening : voiceEngine.startListening}
             className={cn("p-1.5 rounded-full backdrop-blur transition-all", 
                voiceEngine.isListening ? "bg-[#ff3366]/20 text-[#ff3366] hover:bg-[#ff3366]/30" : "bg-white/5 hover:bg-white/10 text-white")}
             title={voiceEngine.isListening ? "Stop engine" : "Start engine"}
          >
             {voiceEngine.isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
        </div>
        
        {voiceEngine.isListening ? (
          <>
            <div className="text-[14px] mb-1">Listening for <span className="text-accent font-medium">"Hey SaaSum"</span></div>
            <div className="flex items-center gap-1 h-[60px] my-5">
               {voiceEngine.volumeData.map((h, i) => (
                 <div key={i} className="flex-1 bg-accent rounded-sm min-h-[4px] transition-all duration-75" style={{ height: `${h}%` }}></div>
               ))}
            </div>
          </>
        ) : (
          <div className="h-[96px] my-5 flex flex-col items-center justify-center text-text-dim border border-dashed border-white/10 rounded-xl bg-black/40">
             <MicOff className="w-6 h-6 mb-2 opacity-50" />
             <span className="text-xs">Engine offline</span>
          </div>
        )}

        <div className="text-[10px] uppercase tracking-[1px] text-text-dim mb-2 mt-2.5 font-bold">Recent Commands</div>
        <div className="flex flex-col flex-1 overflow-y-auto">
          {voiceEngine.commandLogs.length === 0 ? (
             <div className="py-4 text-center text-[12px] text-text-dim flex items-center justify-center gap-2 italic">Waiting for command...</div>
          ) : (
             voiceEngine.commandLogs.slice(0, 3).map((log) => (
               <div key={log.id} className="flex justify-between py-2 border-b border-white/5 text-[13px]">
                 <span className="truncate max-w-[140px]" title={log.text}>{log.text}</span>
                 <span className={cn(
                   "font-medium text-[11px] px-1.5 rounded",
                   log.status === 'Executed' ? "text-success bg-success/10" : 
                   log.status === 'Blocked' ? "text-[#ff3366] bg-[#ff3366]/10" : "text-purple-400 bg-purple-400/10"
                 )}>{log.status}</span>
               </div>
             ))
          )}
        </div>
      </div>

      {/* Metrics */}
      <div className="bg-bg-card border border-border-main rounded-2xl p-5 flex flex-col justify-between">
        <div>
          <div className="text-[12px] uppercase tracking-[1px] text-text-dim mb-4 font-bold">Performance Metrics</div>
          <div className="flex justify-between mb-3 text-[14px]">
            <span>FPS (Camera)</span>
            <span className="font-mono text-accent font-bold">{status.performance?.fps || '64.2'}</span>
          </div>
          <div className="flex justify-between mb-3 text-[14px]">
            <span>Gesture Confidence</span>
            <span className="font-mono text-accent font-bold">{currentGesture === 'No Hand Detected' || currentGesture === 'Scanning...' ? '--' : '98.4%'}</span>
          </div>
          <div className="flex justify-between mb-3 text-[14px]">
            <span>Processing Latency</span>
            <span className="font-mono text-accent font-bold">{status.performance?.latency || '14'}ms</span>
          </div>
        </div>
        <div className="mt-auto">
          <div className="text-[10px] uppercase tracking-[1px] text-text-dim mb-2 font-bold">Engine Status</div>
          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
            <div className="w-[85%] h-full bg-accent"></div>
          </div>
          <div className="flex justify-between text-[10px] mt-1 text-text-dim font-mono tracking-wide">
            <span>CPU: 12%</span>
            <span>MEM: 450MB</span>
          </div>
        </div>
      </div>

      {/* Quick Controls */}
      <div className="bg-bg-card border border-border-main rounded-2xl p-5 flex flex-col justify-between">
        <div>
          <div className="text-[12px] uppercase tracking-[1px] text-text-dim mb-4 font-bold">Context-Aware Modes</div>
          <div className="grid grid-cols-2 gap-3">
            <button
               onClick={() => setAppMode("Browser")}
               className={cn("p-2.5 rounded-lg text-[13px] text-center cursor-pointer font-medium transition-colors", 
                 appMode === 'Browser' ? "bg-accent-glow border border-accent text-accent hover:bg-accent/30" : "bg-white/5 border border-border-main text-text-main hover:bg-white/10"
               )}
            >
              Browser Mode
            </button>
            <button
               onClick={() => setAppMode("Media")}
               className={cn("p-2.5 rounded-lg text-[13px] text-center cursor-pointer font-medium transition-colors", 
                 appMode === 'Media' ? "bg-accent-glow border border-accent text-accent hover:bg-accent/30" : "bg-white/5 border border-border-main text-text-main hover:bg-white/10"
               )}
            >
              Media Mode
            </button>
            <button
               onClick={() => setAppMode("Presentation")}
               className={cn("p-2.5 rounded-lg text-[13px] text-center cursor-pointer font-medium transition-colors col-span-2", 
                 appMode === 'Presentation' ? "bg-accent-glow border border-accent text-accent hover:bg-accent/30" : "bg-white/5 border border-border-main text-text-main hover:bg-white/10"
               )}
            >
              Presentation Mode
            </button>
          </div>
        </div>
        <div className="mt-5">
          <div className="text-[10px] uppercase tracking-[1px] text-text-dim mb-2 font-bold">Gesture Bindings</div>
          <div className="flex flex-col gap-2 text-[12px] bg-black/20 p-2.5 border border-border-main rounded-lg text-text-dim">
            {appMode === "Browser" && (
              <>
                <div className="flex justify-between"><span>Swipe</span> <span className="font-medium text-text-main">Scroll Page</span></div>
                <div className="flex justify-between"><span>Pinch</span> <span className="font-medium text-text-main">Air Click</span></div>
              </>
            )}
            {appMode === "Media" && (
              <>
                <div className="flex justify-between"><span>Swipe</span> <span className="font-medium text-text-main">Next/Prev Video</span></div>
                <div className="flex justify-between"><span>Palm</span> <span className="font-medium text-text-main">Play/Pause</span></div>
              </>
            )}
            {appMode === "Presentation" && (
              <>
                <div className="flex justify-between"><span>Swipe</span> <span className="font-medium text-text-main">Next/Prev Slide</span></div>
                <div className="flex justify-between"><span>Pinch</span> <span className="font-medium text-text-main">Laser Pointer</span></div>
              </>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
