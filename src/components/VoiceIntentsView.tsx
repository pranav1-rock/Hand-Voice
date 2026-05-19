import { Mic, MicOff, ServerCog, Cpu, Zap, Activity } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { VoiceCommandLog } from "@/src/hooks/useVoiceEngine";

interface VoiceIntentsViewProps {
  voiceEngine: {
    startListening: () => void;
    stopListening: () => void;
    isListening: boolean;
    isSupported: boolean;
    microPermission: boolean | null;
    transcript: string;
    volumeData: number[];
    commandLogs: VoiceCommandLog[];
  };
}

export function VoiceIntentsView({ voiceEngine }: VoiceIntentsViewProps) {
  const { 
    startListening, stopListening, isListening, isSupported, 
    microPermission, transcript, volumeData, commandLogs 
  } = voiceEngine;

  return (
    <div className="h-full flex flex-col gap-6">
      
      {/* Header Panel */}
      <div className="bg-bg-card border border-border-main rounded-2xl p-6 flex items-center justify-between shadow-xl">
         <div>
            <h2 className="text-xl font-bold text-text-main flex items-center gap-3">
              Voice Intelligence Engine
              {isListening && <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-accent"></span>
              </span>}
            </h2>
            <p className="text-text-dim text-sm mt-1">
              Natural Language Processing pipeline for translating speech into local OS macros.
            </p>
         </div>

         {!isSupported ? (
            <div className="bg-[#ff3366]/10 text-[#ff3366] px-4 py-2 rounded-lg font-medium border border-[#ff3366]/20">
              Web Speech API Not Supported in this browser. Give it a try on Chrome.
            </div>
         ) : microPermission === false ? (
            <div className="bg-[#ff3366]/10 text-[#ff3366] px-4 py-2 rounded-lg font-medium border border-[#ff3366]/20">
              Microphone access blocked. Please allow permissions.
            </div>
         ) : (
            <button
               onClick={isListening ? stopListening : startListening}
               className={cn(
                 "flex items-center gap-2 px-6 py-3 rounded-lg font-bold transition-all shadow-lg",
                 isListening 
                   ? "bg-white/5 text-[#ff3366] hover:bg-white/10 border border-[#ff3366]/30" 
                   : "bg-accent text-black hover:bg-accent/90"
               )}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              {isListening ? "Deactivate Engine" : "Activate Engine"}
            </button>
         )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-[400px]">
        
        {/* Left Col: The NLP Pipeline Insight */}
        <div className="flex flex-col gap-6">
           {/* Visualizer & Live Transcript */}
           <div className="bg-bg-card border border-border-main rounded-2xl p-6 relative overflow-hidden flex flex-col justify-center min-h-[240px]">
              <div className="absolute top-4 left-4 text-[10px] font-bold text-text-dim uppercase tracking-wider">
                Live Analysis Stream
              </div>

              {isListening ? (
                <div className="flex flex-col items-center justify-center w-full mt-6">
                  <div className="flex items-center justify-center gap-2 h-[80px] w-full max-w-md">
                    {volumeData.map((h, i) => (
                      <div 
                        key={i} 
                        className="w-4 bg-accent rounded-sm transition-all duration-75" 
                        style={{ height: `${h}%` }}
                      ></div>
                    ))}
                  </div>
                  <div className="mt-8 text-center text-xl font-mono text-text-main h-14 break-words w-full px-4">
                     {transcript ? `"${transcript}"` : <span className="text-text-dim flex items-center justify-center gap-2"><Activity className="w-4 h-4 animate-spin"/> Awaiting Audio Input...</span>}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center text-text-dim mt-6 pb-4">
                   <MicOff className="w-12 h-12 mb-4 opacity-50" />
                   <p>Engine Offline. Press Activate to begin listening.</p>
                </div>
              )}
           </div>

           {/* Processing Insight */}
           <div className="bg-bg-card border border-border-main rounded-2xl p-6 flex-1">
             <h3 className="text-[12px] font-bold text-text-dim uppercase tracking-wider mb-6">How Intent Parsing Works</h3>
             
             <div className="relative border-l-2 border-accent/30 ml-4 pl-6 space-y-8 py-2">
               <div className="relative">
                 <div className="absolute -left-[31px] top-1 bg-bg-card py-1">
                   <Mic className="w-4 h-4 text-accent" />
                 </div>
                 <h4 className="text-text-main font-bold mb-1">1. Audio Capture (Web Speech API)</h4>
                 <p className="text-sm text-text-dim">Raw audio is streamed through the browser's native speech recognition engine, converting phonetic sound waves into raw text transcripts in real-time.</p>
               </div>
               
               <div className="relative">
                 <div className="absolute -left-[31px] top-1 bg-bg-card py-1">
                   <ServerCog className="w-4 h-4 text-purple-400" />
                 </div>
                 <h4 className="text-text-main font-bold mb-1">2. Basic NLP Keyword Extraction</h4>
                 <p className="text-sm text-text-dim">The text stream is parsed through our Intent Engine. We match contextual patterns (e.g., "open chrome", "volume up") rather than exact rigid phrases to ensure a smooth user experience.</p>
               </div>

               <div className="relative">
                 <div className="absolute -left-[31px] top-1 bg-bg-card py-1">
                   <Zap className="w-4 h-4 text-success" />
                 </div>
                 <h4 className="text-text-main font-bold mb-1">3. OS Action Mapping</h4>
                 <p className="text-sm text-text-dim">Once an intent is recognized, it is mapped to a PyAutoGUI or OS-level macro hook to execute natively on your PC.</p>
               </div>
             </div>
           </div>
        </div>

        {/* Right Col: Recognized Commands History */}
        <div className="bg-bg-card border border-border-main rounded-2xl p-6 flex flex-col">
           <h3 className="text-[12px] font-bold text-text-dim uppercase tracking-wider mb-4 flex items-center justify-between">
              <span>Intent Resolution Logs</span>
              <span className="text-accent bg-accent-glow px-2 py-0.5 rounded font-mono">Live</span>
           </h3>
           
           <div className="flex-1 flex flex-col gap-3 overflow-y-auto pr-2">
             {commandLogs.length === 0 ? (
               <div className="flex-1 flex items-center justify-center flex-col text-text-dim border border-dashed border-white/10 rounded-xl">
                 <Cpu className="w-8 h-8 mb-2 opacity-30" />
                 <p className="text-sm">No intents processed yet.</p>
               </div>
             ) : (
                commandLogs.map((log) => (
                  <div key={log.id} className="bg-bg-main border border-white/5 rounded-xl p-4 flex flex-col gap-2">
                    <div className="flex justify-between items-start">
                       <span className="text-xs text-text-dim font-mono">{log.time.toLocaleTimeString()}</span>
                       <span className={cn(
                         "text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded",
                         log.status === 'Executed' ? "bg-success/10 text-success" : 
                         log.status === 'Blocked' ? "bg-[#ff3366]/10 text-[#ff3366]" : "bg-purple-500/10 text-purple-400"
                       )}>
                         {log.status}
                       </span>
                    </div>
                    
                    <div className="text-text-main text-lg font-medium leading-tight">
                       "{log.text}"
                    </div>

                    <div className="mt-2 flex items-center gap-2 bg-white/5 p-2 rounded lg w-fit border border-white/5">
                      <Zap className="w-3.5 h-3.5 text-accent" />
                      <span className="text-xs text-text-dim">Resolved Intent:</span>
                      <span className="text-xs text-accent font-mono font-bold">{log.intent}</span>
                    </div>
                  </div>
                ))
             )}
           </div>
        </div>

      </div>
    </div>
  );
}
