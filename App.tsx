import React, { useState } from 'react';
import SandboxedRunner from './components/SandboxedRunner';
import { Code2, Sparkles, AlertCircle, FileJson, FileCode2, Share2, Copy, Check } from 'lucide-react';

const HTML_DEFAULT = `<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: 'Segoe UI', sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100vh;
      margin: 0;
      background: linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%);
      color: #333;
    }
    .card {
      background: white;
      padding: 2rem;
      border-radius: 1rem;
      box-shadow: 0 10px 25px rgba(0,0,0,0.1);
      text-align: center;
      max-width: 400px;
    }
    button {
      background: #6366f1;
      color: white;
      border: none;
      padding: 10px 20px;
      font-size: 1rem;
      border-radius: 8px;
      cursor: pointer;
      margin: 5px;
      transition: transform 0.1s, background 0.2s;
    }
    button:hover {
      background: #4f46e5;
      transform: translateY(-2px);
    }
    button:active {
      transform: translateY(0);
    }
    button.win {
      background: #10b981;
    }
    button.win:hover {
      background: #059669;
    }
    h1 { margin-top: 0; color: #1e293b; }
    p { color: #64748b; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Mini Game</h1>
    <p>Try the interactive features below provided by the host environment.</p>
    
    <div style="margin-top: 20px;">
      <button onclick="Runner.triggerConfetti()">
        🎉 Trigger Confetti
      </button>
      
      <button class="win" onclick="Runner.triggerComplete()">
        🏆 Win Game
      </button>
    </div>
    
    <p style="font-size: 0.8rem; margin-top: 20px; opacity: 0.7;">
      Javascript logs are piped to the console.
    </p>
  </div>
</body>
</html>`;

const REACT_EXAMPLE = `import React, { useState, useEffect } from 'react';
import { Trophy, Zap, RotateCcw } from 'lucide-react';

export default function ReactionGame() {
  const [gameState, setGameState] = useState('idle'); // idle, waiting, ready, finished
  const [startTime, setStartTime] = useState(0);
  const [score, setScore] = useState(null);

  const startGame = () => {
    setGameState('waiting');
    setScore(null);
    const delay = 1000 + Math.random() * 2000;
    setTimeout(() => {
      setGameState('ready');
      setStartTime(Date.now());
    }, delay);
  };

  const handleClick = () => {
    if (gameState === 'waiting') {
      setGameState('idle');
      alert('Too early!');
      return;
    }
    if (gameState === 'ready') {
      const time = Date.now() - startTime;
      setScore(time);
      setGameState('finished');
      
      // Trigger global confetti via the bridge
      if (window.Runner) {
        window.Runner.triggerConfetti();
        if (time < 300) window.Runner.triggerComplete();
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 text-white p-6 select-none font-sans">
      <div className="max-w-md w-full bg-slate-800 rounded-2xl p-8 shadow-2xl border border-slate-700">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center space-x-2">
            <Zap className="w-6 h-6 text-yellow-400" />
            <h1 className="text-xl font-bold">Reflex Master</h1>
          </div>
        </div>

        <div 
          onClick={gameState === 'idle' || gameState === 'finished' ? undefined : handleClick}
          className={\`
            h-64 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all duration-200 transform
            \${gameState === 'idle' ? 'bg-slate-700 hover:bg-slate-600' : ''}
            \${gameState === 'waiting' ? 'bg-rose-500 animate-pulse' : ''}
            \${gameState === 'ready' ? 'bg-emerald-500 scale-105 shadow-[0_0_50px_rgba(16,185,129,0.5)]' : ''}
            \${gameState === 'finished' ? 'bg-slate-700' : ''}
          \`}
        >
          {gameState === 'idle' && (
            <button 
              onClick={(e) => { e.stopPropagation(); startGame(); }}
              className="px-8 py-4 bg-indigo-500 hover:bg-indigo-600 rounded-lg font-bold text-lg flex items-center space-x-2 transition-all"
            >
              <Zap className="w-5 h-5" />
              <span>Start Game</span>
            </button>
          )}
          
          {gameState === 'waiting' && (
            <div className="text-4xl font-bold">Wait for green...</div>
          )}
          
          {gameState === 'ready' && (
            <div className="text-6xl font-black tracking-tighter">CLICK!</div>
          )}
          
          {gameState === 'finished' && (
            <div className="text-center">
              <div className="text-sm text-slate-400 mb-1">Reaction Time</div>
              <div className="text-5xl font-mono font-bold text-emerald-400 mb-6">{score}ms</div>
              <button 
                onClick={(e) => { e.stopPropagation(); startGame(); }}
                className="px-6 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg text-sm font-medium flex items-center space-x-2 mx-auto transition-all"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Try Again</span>
              </button>
            </div>
          )}
        </div>

        <div className="mt-6 text-center text-slate-500 text-sm">
          {gameState === 'idle' ? 'Click start to begin' : 
           gameState === 'waiting' ? 'Wait for the color change...' :
           gameState === 'ready' ? 'Click as fast as you can!' : 
           'Great job!'}
        </div>
      </div>
    </div>
  );
}`;

function App() {
  const [code, setCode] = useState(REACT_EXAMPLE);
  const [isSaving, setIsSaving] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (id) {
      fetch(`/api/games/${id}`)
        .then(res => res.json())
        .then(data => {
          if (data.content) setCode(data.content);
        })
        .catch(err => console.error('Failed to load game:', err));
    }
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await fetch('/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: code }),
      });
      const data = await res.json();
      if (data.id) {
        const url = `${window.location.origin}/?id=${data.id}`;
        setShareUrl(url);
      }
    } catch (error) {
      alert('Failed to save game');
    } finally {
      setIsSaving(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-4rem)]">

        {/* Left Column: Editor */}
        <div className="flex flex-col space-y-4">
          <header className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-indigo-500/10 rounded-lg">
                <Code2 className="text-indigo-400 w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white tracking-tight">Code Editor</h1>
                <p className="text-sm text-slate-400">Edit HTML or React code</p>
              </div>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center space-x-1 px-3 py-1.5 text-xs font-medium bg-emerald-600 hover:bg-emerald-500 text-white rounded-md transition-colors disabled:opacity-50"
              >
                <Share2 size={14} />
                <span>{isSaving ? 'Saving...' : 'Share'}</span>
              </button>
              <button
                onClick={() => setCode(HTML_DEFAULT)}
                className="flex items-center space-x-1 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-md transition-colors"
              >
                <FileCode2 size={14} />
                <span>HTML</span>
              </button>
              <button
                onClick={() => setCode(REACT_EXAMPLE)}
                className="flex items-center space-x-1 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-md transition-colors"
              >
                <FileJson size={14} />
                <span>React</span>
              </button>
            </div>
          </header>

          {shareUrl && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3 mb-2 flex items-center justify-between">
              <div className="flex items-center space-x-2 text-sm text-emerald-200 truncate mr-2">
                <span className="font-semibold shrink-0">Share Link:</span>
                <span className="truncate opacity-80">{shareUrl}</span>
              </div>
              <button
                onClick={copyToClipboard}
                className="p-1.5 hover:bg-emerald-500/20 rounded-md text-emerald-300 transition-colors"
                title="Copy link"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
          )}

          <div className="flex-1 relative group rounded-xl overflow-hidden border border-slate-800 bg-slate-900 shadow-xl">
            <div className="absolute top-0 left-0 right-0 h-8 bg-slate-800 flex items-center px-4 border-b border-slate-700 text-xs text-slate-400 select-none z-10">
              index.tsx / index.html
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full h-full pt-10 p-4 bg-slate-900 text-indigo-100 font-mono text-sm leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              spellCheck={false}
              placeholder="Paste your HTML or React component here..."
            />
          </div>

          <div className="bg-indigo-900/20 border border-indigo-500/20 rounded-lg p-4 flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
            <div className="text-sm text-indigo-200">
              <span className="font-semibold block mb-1">Available Features:</span>
              <ul className="list-disc list-inside space-y-1 opacity-80">
                <li><code>React</code>, <code>ReactDOM</code>, <code>TailwindCSS</code> pre-loaded.</li>
                <li>Icons via <code>lucide-react</code> imports.</li>
                <li>Global methods: <code>Runner.triggerConfetti()</code>, <code>Runner.triggerComplete()</code>.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Right Column: Preview */}
        <div className="flex flex-col space-y-4">
          <header className="flex items-center space-x-3 mb-2">
            <div className="p-2 bg-emerald-500/10 rounded-lg">
              <Sparkles className="text-emerald-400 w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">Live Preview</h1>
              <p className="text-sm text-slate-400">Sandboxed Runtime Environment</p>
            </div>
          </header>

          <div className="flex-1 h-full min-h-[500px]">
            <SandboxedRunner
              htmlContent={code}
              className="h-full"
              title="Interactive Output"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;