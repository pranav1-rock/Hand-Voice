/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { Sidebar } from "./components/Sidebar";
import { DashboardView } from "./components/DashboardView";
import { WebcamFeed } from "./components/WebcamFeed";
import { VoiceIntentsView } from "./components/VoiceIntentsView";
import { useVoiceEngine } from "./hooks/useVoiceEngine";
import { useAuth } from "./contexts/AuthContext";

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [appMode, setAppMode] = useState<"Browser" | "Media" | "Presentation">("Browser");
  const voiceEngine = useVoiceEngine();
  const { user, logout } = useAuth();
  
  useEffect(() => {
    const handleNavigation = (e: any) => {
      if (e.detail) {
        setActiveTab(e.detail);
      }
    };
    window.addEventListener('NAVIGATE_TO', handleNavigation);
    return () => window.removeEventListener('NAVIGATE_TO', handleNavigation);
  }, []);

  return (
    <div className="flex h-screen bg-bg-main text-text-main overflow-hidden font-sans">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} user={user} onLogout={logout} />
      
      <main className="flex-1 flex flex-col h-full bg-bg-main">
        {/* Header Bar */}
        <header className="h-[80px] shrink-0 border-b border-border-main bg-bg-main/50 backdrop-blur flex justify-between items-center px-6">
          <div>
            <h1 className="text-[24px] font-bold text-text-main tracking-tight capitalize">
              {activeTab === 'dashboard' ? 'Active Controller' : activeTab.replace('-', ' ')}
            </h1>
            <p className="text-[14px] text-text-dim mt-0.5">Desktop automation engine running • {appMode} Mode</p>
          </div>
          <div className="flex items-center gap-1.5 bg-success-dim border border-success text-success px-3 py-1 rounded-full text-xs font-semibold h-fit">
            <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse"></div>
            SYSTEM LIVE
          </div>
        </header>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-6 relative">
          <div className="flex flex-col h-full gap-6 max-w-[1600px] mx-auto">
            
            {activeTab === "dashboard" && (
              <DashboardView voiceEngine={voiceEngine} appMode={appMode} setAppMode={setAppMode} />
            )}

            {activeTab === "vision" && (
              <div className="h-full flex flex-col">
                 <h2 className="text-xl text-text-main font-bold mb-4">Vision Engine Calibration</h2>
                 <div className="flex-1 relative">
                   <WebcamFeed appMode={appMode} />
                 </div>
              </div>
            )}

            {activeTab === "voice" && (
              <VoiceIntentsView voiceEngine={voiceEngine} />
            )}

            {activeTab !== "dashboard" && activeTab !== "vision" && activeTab !== "voice" && (
              <div className="flex-1 flex flex-col mt-20 items-center text-center max-w-lg mx-auto">
                <div className="w-16 h-16 border border-border-main bg-bg-card rounded-xl flex items-center justify-center mb-6">
                  <span className="text-text-dim text-2xl font-mono uppercase">{activeTab.slice(0,2)}</span>
                </div>
                <h2 className="text-2xl font-bold text-text-main mb-2 capitalize">{activeTab} Module</h2>
                <p className="text-text-dim text-sm">
                  This module manages local system integration settings. Note: In the sandbox deployment environment, some hardware-level OS controls are mocked.
                </p>
              </div>
            )}
            
            {/* Global background vision feed so gestures work across all tabs */}
            {activeTab !== "dashboard" && activeTab !== "vision" && (
              <div className="fixed opacity-0 pointer-events-none w-1 h-1 overflow-hidden z-[-1]">
                <WebcamFeed appMode={appMode} />
              </div>
            )}

          </div>
        </div>
      </main>
    </div>
  );
}
