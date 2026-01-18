import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { Maximize2, Minimize2, RefreshCw, Play, Trophy, Heart, Bell, User, Radio, ThumbsUp, X, DollarSign, Gift, Zap, MessageCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { RunnerMessage, SandboxedRunnerProps } from '../types';

/**
 * Script injected into the iframe to facilitate communication with the parent.
 * It exposes a global `Runner` object to the sandboxed code.
 */
const BRIDGE_SCRIPT = `
<script>
  window.Runner = {
    triggerConfetti: () => window.parent.postMessage({ type: 'CONFETTI' }, '*'),
    triggerComplete: () => window.parent.postMessage({ type: 'COMPLETE' }, '*'),
    log: (msg) => console.log('[Sandboxed]:', msg)
  };
  
  window.onerror = function(message, source, lineno, colno, error) {
    console.error('[Sandboxed Error]:', message);
    // Visual feedback for errors inside the iframe
    const root = document.getElementById('root');
    if (root) {
      const errDiv = document.createElement('div');
      errDiv.style.color = '#ef4444';
      errDiv.style.padding = '20px';
      errDiv.style.fontFamily = 'monospace';
      errDiv.style.backgroundColor = 'rgba(255,0,0,0.1)';
      errDiv.innerText = 'Runtime Error: ' + message;
      root.appendChild(errDiv);
    }
  };
</script>
`;

const REACT_IMPORT_MAP = `
<script type="importmap">
{
  "imports": {
    "react": "https://esm.sh/react@18.2.0",
    "react-dom/client": "https://esm.sh/react-dom@18.2.0/client",
    "lucide-react": "https://esm.sh/lucide-react@0.292.0"
  }
}
</script>
`;

const HYPE_MESSAGES = [
  { user: "DevRockstar", text: "🚀 TO THE MOON!", color: "text-yellow-400" },
  { user: "CodeNinja", text: "Wait, did that just compile first try?", color: "text-cyan-400" },
  { user: "PixelPerfect", text: "🔥 THIS UI IS FIRE", color: "text-orange-400" },
  { user: "SeniorDev", text: "Works on my machine 🤷‍♂️", color: "text-green-400" },
  { user: "JuniorDev", text: "Can you center the div though?", color: "text-pink-400" },
  { user: "TechLead", text: "Donated $50: Fix the bug please 🐛", color: "text-emerald-400" },
  { user: "AI_Bot", text: "Is this GPT-5? 🤖", color: "text-purple-400" },
  { user: "CoffeeLover", text: "Drink some water! 💧", color: "text-blue-400" },
  { user: "CSS_Wizard", text: "That gradient is spicy 🌶️", color: "text-red-400" },
  { user: "User123", text: "HYPE HYPE HYPE", color: "text-white" }
];

const SandboxedRunner: React.FC<SandboxedRunnerProps> = ({ 
  htmlContent, 
  className = "",
  title = "Preview"
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);

  // Engagement State
  const [showSubscribe, setShowSubscribe] = useState(false);
  const [viewerCount, setViewerCount] = useState(12450);
  const [likeCount, setLikeCount] = useState(8932);
  const [donationTotal, setDonationTotal] = useState(1420.69);
  const [goalProgress, setGoalProgress] = useState(75);
  const [activeHypes, setActiveHypes] = useState<{id: number, user: string, text: string, color: string}[]>([]);

  // Generate the HTML content for the iframe
  const processedHtml = useMemo(() => {
    // Detect if content is React code
    const isReact = htmlContent.includes("import React") || 
                    htmlContent.includes("export default") ||
                    htmlContent.includes("from 'react'");

    if (isReact) {
      // Prepare React code for execution in the browser
      let componentName = 'App';
      let modifiedCode = htmlContent;

      // Transform "export default function Name" to "function Name" and capture Name
      const namedExportMatch = htmlContent.match(/export\s+default\s+function\s+(\w+)/);
      if (namedExportMatch) {
        componentName = namedExportMatch[1];
        modifiedCode = htmlContent.replace(/export\s+default\s+function\s+\w+/, `function ${componentName}`);
      } else {
        // Handle "export default () =>" or "export default App"
        // Simply assign the default export to a constant named App
        modifiedCode = htmlContent.replace(/export\s+default/, 'const App =');
        componentName = 'App';
      }

      // Check if user has already imported React or Lucide to avoid duplicate imports
      const hasReactImport = /import\s+.*?['"]react['"]/.test(htmlContent);
      const hasLucideImport = /import\s+.*?['"]lucide-react['"]/.test(htmlContent);

      const imports = [
        `import { createRoot } from 'react-dom/client';`
      ];

      if (!hasReactImport) {
        imports.push(`import React, { useState, useEffect, useRef, useCallback } from 'react';`);
      }
      
      if (!hasLucideImport) {
        imports.push(`import { Play, RotateCcw, Flame, Trophy, Timer, X, Zap, Crown, AlertTriangle, FastForward, Heart, Pause, Bell } from 'lucide-react';`);
      }

      return `
        <!DOCTYPE html>
        <html lang="en">
          <head>
            <meta charset="utf-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <script src="https://cdn.tailwindcss.com"></script>
            <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
            ${REACT_IMPORT_MAP}
            <style>
              body { background-color: transparent; margin: 0; font-family: sans-serif; }
            </style>
          </head>
          <body>
            <div id="root"></div>
            ${BRIDGE_SCRIPT}
            <script type="text/babel" data-type="module" data-presets="react">
              ${imports.join('\n')}

              // User's code injected here
              ${modifiedCode}

              // Mount the component
              const rootElement = document.getElementById('root');
              if (rootElement && typeof ${componentName} !== 'undefined') {
                const root = createRoot(rootElement);
                root.render(<${componentName} />);
              } else if (!rootElement) {
                console.error("Root element not found");
              } else {
                 console.error("Component ${componentName} is undefined. Check exports.");
              }
            </script>
          </body>
        </html>
      `;
    }

    // Standard HTML handling
    if (htmlContent.includes('</body>')) {
      return htmlContent.replace('</body>', `${BRIDGE_SCRIPT}</body>`);
    }
    return htmlContent + BRIDGE_SCRIPT;
  }, [htmlContent]);

  const fireConfetti = useCallback(() => {
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff']
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  }, []);

  const triggerSubscribeConfetti = useCallback(() => {
    // A specific burst for the subscribe popup
    confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.8 },
        zIndex: 9999,
        colors: ['#6366f1', '#a855f7', '#ec4899', '#ffffff']
    });
  }, []);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const data = event.data as RunnerMessage;
      if (data?.type === 'CONFETTI') {
        fireConfetti();
      } else if (data?.type === 'COMPLETE') {
        setIsGameOver(true);
        fireConfetti();
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [fireConfetti]);

  useEffect(() => {
    setIsGameOver(false);
  }, [htmlContent]);

  // Fullscreen & Engagement Logic
  const toggleFullscreen = useCallback(async () => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      try {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } catch (err) {
        console.error("Error attempting to enable fullscreen:", err);
      }
    } else {
      if (document.exitFullscreen) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  }, []);

  useEffect(() => {
    const handleFsChange = () => {
      const isFs = !!document.fullscreenElement;
      setIsFullscreen(isFs);
      if (!isFs) setShowSubscribe(false); // Hide popup if exiting
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;

    // Simulate Live Viewer Fluctuations & Donations
    const metricsInterval = setInterval(() => {
      setViewerCount(prev => Math.max(0, prev + Math.floor(Math.random() * 25) - 10));
      setLikeCount(prev => prev + Math.floor(Math.random() * 15));
      setGoalProgress(prev => Math.min(100, prev + 0.05));
      
      // Randomly add donations
      if (Math.random() > 0.7) {
         setDonationTotal(prev => prev + Math.floor(Math.random() * 20) + 1);
      }
    }, 1000);

    // Hype Chat Simulation
    const hypeInterval = setInterval(() => {
        const randomMsg = HYPE_MESSAGES[Math.floor(Math.random() * HYPE_MESSAGES.length)];
        const newHype = { ...randomMsg, id: Date.now() };
        
        setActiveHypes(prev => {
            const updated = [...prev, newHype];
            if (updated.length > 4) updated.shift(); // Keep last 4
            return updated;
        });
    }, 2500);

    // Periodic Subscribe Prompt (e.g., every 30 seconds)
    const subscribeInterval = setInterval(() => {
      setShowSubscribe(true);
      triggerSubscribeConfetti();
      setTimeout(() => setShowSubscribe(false), 8000);
    }, 30000);

    return () => {
      clearInterval(metricsInterval);
      clearInterval(subscribeInterval);
      clearInterval(hypeInterval);
    };
  }, [isFullscreen, triggerSubscribeConfetti]);

  const handleReload = () => {
    setIsGameOver(false);
    setIframeKey(prev => prev + 1);
  };

  const handleCloseSubscribe = () => {
      setShowSubscribe(false);
  };

  return (
    <div 
      ref={containerRef}
      className={`relative group flex flex-col bg-slate-900 rounded-xl overflow-hidden shadow-2xl transition-all duration-300 ${isFullscreen ? 'w-full h-full' : ''} ${className}`}
    >
      {!isFullscreen && (
        <div className="absolute -inset-[1px] bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 rounded-xl blur opacity-30 group-hover:opacity-100 transition duration-1000 animate-pulse"></div>
      )}

      {/* Header - Only visible when NOT fullscreen to maximize view area */}
      {!isFullscreen && (
        <div className="relative z-10 flex items-center justify-between px-4 py-3 bg-slate-800/90 backdrop-blur-sm border-b border-slate-700/50">
          <div className="flex items-center space-x-2 text-slate-200">
            <Play className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold text-sm tracking-wide">{title}</span>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleReload}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-md transition-colors"
              title="Reload Frame"
            >
              <RefreshCw size={16} />
            </button>
            <button
              onClick={toggleFullscreen}
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-md transition-colors"
              title="Enter Fullscreen"
            >
              <Maximize2 size={16} />
            </button>
          </div>
        </div>
      )}

      <div className="relative flex-1 bg-white w-full h-full min-h-[400px]">
        <iframe
          key={iframeKey}
          ref={iframeRef}
          srcDoc={processedHtml}
          title="Sandboxed Runner"
          className="w-full h-full border-0"
          sandbox="allow-scripts allow-forms allow-popups allow-modals allow-same-origin"
          allow="accelerometer; camera; encrypted-media; geolocation; gyroscope; microphone; midi; clipboard-read; clipboard-write"
        />

        {/* Fullscreen Interactive Overlay */}
        {isFullscreen && (
            <div className="absolute inset-0 pointer-events-none z-30 flex flex-col justify-between p-6">
                
                {/* Top Bar: Live Stats & Donations */}
                <div className="flex items-start justify-between animate-in fade-in slide-in-from-top-4 duration-700">
                    <div className="flex flex-col gap-3">
                        {/* HUGE Live Badge */}
                        <div className="flex items-center space-x-4">
                            <div className="flex items-center bg-red-600 text-white px-4 py-1.5 rounded-lg text-lg font-black tracking-widest animate-pulse shadow-[0_0_20px_rgba(220,38,38,0.6)] border border-red-500">
                                <Radio className="w-5 h-5 mr-2 animate-ping-slow" /> LIVE
                            </div>
                            <div className="flex items-center bg-black/60 backdrop-blur-md text-white px-4 py-1.5 rounded-xl text-base font-bold border border-white/10 shadow-xl">
                                <User className="w-5 h-5 mr-2 text-slate-300" /> 
                                {viewerCount.toLocaleString()}
                            </div>
                        </div>
                        
                        {/* Session Stats Row */}
                        <div className="flex items-center space-x-3 pointer-events-auto">
                           {/* Stream Goal */}
                           <div className="bg-black/80 backdrop-blur-md p-3 rounded-xl border border-white/10 w-64 shadow-lg hover:scale-105 transition-transform">
                              <div className="flex justify-between text-[11px] font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                                  <span className="flex items-center"><Zap className="w-3 h-3 mr-1 text-yellow-400" /> Hype Train Goal</span>
                                  <span className="text-yellow-400">{Math.floor(goalProgress)}%</span>
                              </div>
                              <div className="h-2.5 bg-slate-700 rounded-full overflow-hidden border border-slate-600/50">
                                  <div 
                                      className="h-full bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 transition-all duration-1000 ease-out relative"
                                      style={{ width: `${goalProgress}%` }}
                                  >
                                      <div className="absolute inset-0 bg-white/20 animate-[shimmer_2s_infinite]"></div>
                                  </div>
                              </div>
                           </div>
                           
                           {/* Money Counter */}
                           <div className="bg-emerald-900/80 backdrop-blur-md px-4 py-2.5 rounded-xl border border-emerald-500/30 shadow-lg shadow-emerald-900/20 flex items-center animate-in zoom-in duration-300">
                              <DollarSign className="w-5 h-5 text-emerald-400 mr-1" />
                              <span className="text-emerald-300 font-mono font-bold text-lg">${donationTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                           </div>
                        </div>
                    </div>

                    {/* Exit Button in Overlay */}
                    <button
                        onClick={toggleFullscreen}
                        className="pointer-events-auto p-3 bg-black/40 hover:bg-red-500/80 backdrop-blur-md text-white rounded-full transition-all hover:rotate-90 active:scale-95 shadow-xl border border-white/5"
                    >
                        <Minimize2 size={24} />
                    </button>
                </div>

                {/* Bottom Bar: Engagement & Hype */}
                <div className="flex items-end justify-between animate-in fade-in slide-in-from-bottom-4 duration-700 w-full">
                     
                     {/* Left: Hype Chat Ticker */}
                     <div className="flex flex-col space-y-2 mb-2 max-w-md">
                        {activeHypes.map((msg) => (
                            <div key={msg.id} className="animate-in slide-in-from-left-10 fade-in duration-500 bg-black/70 backdrop-blur-sm p-2.5 rounded-lg border-l-4 border-indigo-500 flex items-center space-x-2 shadow-lg max-w-fit">
                                <span className={`font-bold text-xs ${msg.color}`}>{msg.user}:</span>
                                <span className="text-white text-sm font-medium">{msg.text}</span>
                            </div>
                        ))}
                     </div>

                     {/* Right: Likes & Stats */}
                     <div className="flex items-center space-x-3 mb-2">
                        <div className="bg-black/60 backdrop-blur-md text-pink-400 px-5 py-2.5 rounded-full text-base font-bold border border-pink-500/20 shadow-[0_0_15px_rgba(236,72,153,0.3)] flex items-center hover:scale-105 transition-transform cursor-default">
                            <Heart className="w-5 h-5 mr-2 fill-current animate-[pulse_1s_ease-in-out_infinite]" />
                            {likeCount.toLocaleString()}
                        </div>
                     </div>
                </div>

                {/* Big Subscribe Popup Toast */}
                <div className={`absolute bottom-24 right-8 transform transition-all duration-700 cubic-bezier(0.34, 1.56, 0.64, 1) z-50 ${showSubscribe ? 'translate-x-0 opacity-100 scale-100' : 'translate-x-[150%] opacity-0 scale-75'}`}>
                    <div className="bg-white pointer-events-auto p-1.5 rounded-3xl shadow-[0_0_50px_rgba(79,70,229,0.4)] max-w-sm w-96">
                        <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-black p-6 rounded-[22px] flex items-center gap-5 border border-indigo-500/30 relative overflow-hidden">
                             {/* Glossy Effect */}
                             <div className="absolute -top-10 -left-10 w-32 h-32 bg-indigo-500/20 rounded-full blur-3xl"></div>
                             
                             <div className="relative shrink-0">
                                <div className="absolute inset-0 bg-indigo-500 rounded-full blur-lg animate-pulse"></div>
                                <div className="relative bg-gradient-to-br from-indigo-500 to-purple-600 p-4 rounded-full text-white shadow-inner">
                                    <Bell className="w-10 h-10 animate-[wiggle_1s_ease-in-out_infinite]" />
                                </div>
                             </div>
                             <div className="flex-1 min-w-0">
                                 <h4 className="text-white font-black text-2xl leading-none mb-1 tracking-tight">SUBSCRIBE!</h4>
                                 <p className="text-indigo-200 text-sm font-medium truncate">Join the squad & enable notifications 🔔</p>
                             </div>
                             <button 
                                onClick={handleCloseSubscribe}
                                className="absolute top-2 right-2 text-slate-500 hover:text-white transition-colors"
                             >
                                <X size={16} />
                             </button>
                        </div>
                        <div className="px-4 py-3 flex gap-3">
                             <button className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-lg py-2 rounded-xl shadow-lg transform active:scale-95 transition-all">
                                 Confirm
                             </button>
                             <button 
                                onClick={handleCloseSubscribe}
                                className="px-4 text-slate-400 hover:text-slate-600 font-semibold text-sm transition-colors"
                             >
                                Later
                             </button>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {isGameOver && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-500">
            <div className="bg-slate-900 p-8 rounded-2xl border border-yellow-500/30 shadow-[0_0_50px_rgba(234,179,8,0.2)] text-center transform scale-100 animate-[bounce_1s_infinite]">
              <div className="mx-auto w-16 h-16 bg-yellow-500/20 rounded-full flex items-center justify-center mb-4">
                <Trophy className="w-8 h-8 text-yellow-500" />
              </div>
              <h2 className="text-3xl font-bold text-white mb-2">Fantastic!</h2>
              <p className="text-slate-400 mb-6">You've successfully completed the task.</p>
              <button
                onClick={handleReload}
                className="px-6 py-2 bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-black font-bold rounded-full transition-all transform hover:scale-105 active:scale-95 shadow-lg"
              >
                Play Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SandboxedRunner;