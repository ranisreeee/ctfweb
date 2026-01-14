
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  GoogleGenAI, 
  Modality, 
  Type, 
  GenerateContentResponse,
  LiveServerMessage
} from "@google/genai";
import { 
  LayoutDashboard, 
  PenTool, 
  Image as ImageIcon, 
  Video, 
  Mic, 
  Send, 
  Plus, 
  Loader2, 
  History,
  Settings,
  Sparkles,
  Zap,
  ChevronRight,
  Camera,
  Play,
  ArrowRight,
  Layers,
  Globe,
  Star,
  Cpu,
  Monitor,
  ShieldCheck,
  Code,
  FileText,
  Eye,
  Activity,
  Maximize2,
  Trash2,
  Download
} from 'lucide-react';

// --- Types ---
type Screen = 'dashboard' | 'writer' | 'images' | 'videos' | 'live';

// --- Shared Utils ---
const decode = (base64: string) => {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
  return bytes;
};

const encode = (bytes: Uint8Array) => {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
};

const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> => {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
  }
  return buffer;
};

// --- Components ---

const Badge = ({ children, variant = 'default' }: { children?: React.ReactNode, variant?: 'default' | 'success' | 'warning' | 'indigo' }) => {
  const styles = {
    default: 'bg-white/5 border-white/10 text-zinc-400',
    success: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
    warning: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
    indigo: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
  };
  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest border ${styles[variant]}`}>
      {children}
    </span>
  );
};

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group relative ${
      active 
        ? 'bg-white/10 text-white shadow-inner' 
        : 'text-zinc-500 hover:text-zinc-200 hover:bg-white/5'
    }`}
  >
    {active && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-500 rounded-r-full shadow-[0_0_12px_rgba(99,102,241,0.5)]" />}
    <Icon size={18} className={`${active ? 'text-indigo-400' : 'group-hover:scale-110 transition-transform duration-300'}`} />
    <span className="font-semibold text-sm tracking-tight">{label}</span>
  </button>
);

const App = () => {
  const [activeScreen, setActiveScreen] = useState<Screen>('dashboard');
  const [history, setHistory] = useState<any[]>([]);

  const addHistory = useCallback((item: any) => setHistory(prev => [item, ...prev].slice(0, 5)), []);

  const renderScreen = () => {
    switch (activeScreen) {
      case 'dashboard': return <Dashboard onNavigate={setActiveScreen} history={history} />;
      case 'writer': return <WriterScreen onComplete={(res) => addHistory({ type: 'text', content: res })} />;
      case 'images': return <ImageLabScreen onComplete={(url) => addHistory({ type: 'image', content: url })} />;
      case 'videos': return <VideoStudioScreen onComplete={(url) => addHistory({ type: 'video', content: url })} />;
      case 'live': return <LiveAssistantScreen />;
      default: return <Dashboard onNavigate={setActiveScreen} history={history} />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#020202] selection:bg-indigo-500/30">
      <aside className="w-64 border-r border-white/5 flex flex-col p-4 bg-[#050505] z-50">
        <div className="flex items-center gap-3 px-4 py-8 mb-6">
          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-2xl shadow-white/10 transform transition-transform hover:rotate-6">
            <Cpu size={24} className="text-black" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tighter text-white leading-none">GENESIS</h1>
            <p className="text-[10px] text-zinc-600 font-bold tracking-[0.3em] mt-1 uppercase">Advanced Core</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1.5 px-1 overflow-y-auto scrollbar-hide">
          <SidebarItem icon={LayoutDashboard} label="Command Center" active={activeScreen === 'dashboard'} onClick={() => setActiveScreen('dashboard')} />
          <div className="py-6 px-4 text-[10px] font-black text-zinc-700 uppercase tracking-[0.4em] pointer-events-none">Laboratories</div>
          <SidebarItem icon={PenTool} label="Writer Pro" active={activeScreen === 'writer'} onClick={() => setActiveScreen('writer')} />
          <SidebarItem icon={ImageIcon} label="Visual Engine" active={activeScreen === 'images'} onClick={() => setActiveScreen('images')} />
          <SidebarItem icon={Video} label="Video Forge" active={activeScreen === 'videos'} onClick={() => setActiveScreen('videos')} />
          <SidebarItem icon={Mic} label="Neural Live" active={activeScreen === 'live'} onClick={() => setActiveScreen('live')} />
        </nav>

        <div className="mt-auto pt-8 border-t border-white/5">
          <div className="p-4 glass rounded-2xl mb-4 transition-transform hover:scale-[1.02] duration-300">
            <div className="flex justify-between items-center mb-3">
              <span className="text-[10px] font-black text-zinc-500 tracking-widest uppercase">Nodes Online</span>
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-[11px] font-medium">
                <span className="text-zinc-400">GPU Cluster 04</span>
                <span className="text-white">Active</span>
              </div>
              <div className="flex justify-between text-[11px] font-medium">
                <span className="text-zinc-400">Neural Gateway</span>
                <span className="text-emerald-400">98ms</span>
              </div>
            </div>
          </div>
          <button className="w-full flex items-center justify-center gap-2 text-zinc-500 hover:text-white transition-all py-3 rounded-xl hover:bg-white/5 text-sm font-bold active:scale-95">
            <Settings size={16} /> Configuration
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-hidden flex flex-col relative">
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-600/5 rounded-full blur-[160px] pointer-events-none transition-opacity duration-1000" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-purple-600/5 rounded-full blur-[160px] pointer-events-none transition-opacity duration-1000" />
        <div className="flex-1 overflow-y-auto scrollbar-hide flex flex-col">
            {renderScreen()}
        </div>
      </main>
    </div>
  );
};

// --- Dashboard ---
const Dashboard = ({ onNavigate, history }: { onNavigate: (s: Screen) => void, history: any[] }) => (
  <div className="p-12 lg:p-20 animate-fade-in">
    <header className="mb-24">
      <Badge variant="indigo">Genesis Core OS v4.2.0</Badge>
      <h2 className="text-6xl lg:text-8xl font-black text-white tracking-tighter mt-4 leading-[0.95] mb-8">
        The Future is <br/> <span className="text-zinc-700 italic">Synthesized.</span>
      </h2>
      <p className="text-zinc-500 text-xl lg:text-2xl max-w-2xl leading-relaxed mb-12 font-medium">
        Access the next generation of creative AI. Professional tools for professional workflows.
      </p>
      <div className="flex gap-6">
        <button onClick={() => onNavigate('writer')} className="px-10 py-5 bg-white text-black font-black rounded-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-4 text-lg shadow-xl shadow-white/5">
          Initialize <ArrowRight size={24} />
        </button>
        <button className="px-10 py-5 glass text-white font-black rounded-2xl hover:bg-white/5 active:scale-95 transition-all text-lg">
          Documentation
        </button>
      </div>
    </header>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      <ToolCard title="Writer Pro" desc="Large-scale content synthesis with Gemini 3 Pro reasoning." icon={FileText} onClick={() => onNavigate('writer')} delay="0s" />
      <ToolCard title="Visual Engine" desc="High-fidelity 2K image generation for professional assets." icon={Monitor} onClick={() => onNavigate('images')} delay="0.1s" />
      <ToolCard title="Video Forge" desc="Temporal motion synthesis for cinematic productions." icon={Video} onClick={() => onNavigate('videos')} delay="0.2s" />
    </div>

    <section className="mt-32 pb-20">
      <div className="flex items-center gap-4 mb-10">
        <h3 className="text-2xl font-black text-white tracking-tight uppercase tracking-widest">Global Activity</h3>
        <div className="h-[1px] flex-1 bg-white/10" />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 glass p-1 rounded-[2.5rem] overflow-hidden transition-all duration-500 hover:shadow-2xl hover:shadow-indigo-500/5">
          <div className="p-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="flex items-center gap-8">
              <div className="w-24 h-24 rounded-3xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 shadow-2xl shadow-indigo-500/20 border border-indigo-500/20 group-hover:scale-105 transition-transform duration-500">
                <Mic size={48} strokeWidth={2.5} />
              </div>
              <div>
                <h4 className="text-3xl font-black text-white mb-2 uppercase tracking-tighter">Neural Assistant</h4>
                <p className="text-zinc-500 text-lg max-w-sm font-medium">Real-time multimodal interaction with Zephyr Core.</p>
              </div>
            </div>
            <button 
              onClick={() => onNavigate('live')}
              className="px-10 py-5 bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white font-black rounded-3xl transition-all shadow-2xl shadow-indigo-600/40 uppercase tracking-widest text-xs"
            >
              Start Stream
            </button>
          </div>
        </div>
        
        <div className="glass p-8 rounded-[2.5rem] flex flex-col">
          <h5 className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.3em] mb-6">Recent Exports</h5>
          <div className="flex-1 space-y-4 max-h-[250px] overflow-y-auto scrollbar-hide">
            {history.length > 0 ? history.map((h, i) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5 group cursor-pointer hover:border-indigo-500/30 transition-all duration-300">
                <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-500 group-hover:text-indigo-400 transition-colors">
                  {h.type === 'image' ? <ImageIcon size={14}/> : h.type === 'video' ? <Video size={14}/> : <FileText size={14}/>}
                </div>
                <div className="flex-1 overflow-hidden">
                   <div className="text-[10px] text-white font-bold truncate">GEN_{i + 1242}</div>
                   <div className="text-[9px] text-zinc-600 uppercase font-black tracking-widest">Completed</div>
                </div>
              </div>
            )) : <div className="text-zinc-800 font-bold uppercase tracking-widest text-xs h-full flex items-center justify-center italic opacity-40">No cache</div>}
          </div>
        </div>
      </div>
    </section>
  </div>
);

const ToolCard = ({ title, desc, icon: Icon, onClick, delay }: any) => (
  <button 
    onClick={onClick}
    style={{ animationDelay: delay }}
    className="glass group p-10 rounded-[3rem] text-left hover:bg-white/[0.04] hover:-translate-y-2 transition-all duration-700 flex flex-col h-full border-white/5"
  >
    <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center text-white mb-10 group-hover:scale-110 transition-all duration-500 group-hover:bg-indigo-600 group-hover:border-indigo-500 shadow-xl group-hover:shadow-indigo-500/20">
      <Icon size={32} />
    </div>
    <h4 className="text-3xl font-black text-white mb-4 tracking-tighter uppercase">{title}</h4>
    <p className="text-zinc-500 text-base leading-relaxed mb-12 flex-1 font-medium">{desc}</p>
    <div className="flex items-center gap-3 text-white font-black text-[11px] uppercase tracking-widest group-hover:gap-5 transition-all duration-300">
      Initialize Engine <ChevronRight size={16} className="text-indigo-500" />
    </div>
  </button>
);

// --- Writer Pro ---
const WriterScreen = ({ onComplete }: { onComplete: (s: string) => void }) => {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [tone, setTone] = useState('Professional');

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const res = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: `[Tone: ${tone}] ${prompt}`,
        config: { thinkingConfig: { thinkingBudget: 0 } }
      });
      const text = res.text || 'Synthesis failed.';
      setResponse(text);
      onComplete(text);
    } catch (e) {
      console.error(e);
      setResponse('Critical processing error. Nodes down.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full animate-fade-in overflow-hidden">
      <div className="flex-1 flex flex-col p-8 lg:p-12 overflow-hidden">
        <header className="mb-10 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white shadow-xl">
              <FileText size={20} />
            </div>
            <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Writer Pro <span className="text-zinc-700">v3.2</span></h2>
          </div>
          <div className="flex gap-2">
            {['Professional', 'Creative', 'Technical', 'Witty'].map(t => (
              <button key={t} onClick={() => setTone(t)} className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${tone === t ? 'bg-white text-black shadow-lg' : 'text-zinc-600 hover:text-white hover:bg-white/5'}`}>{t}</button>
            ))}
          </div>
        </header>

        <div className="flex-1 flex flex-col gap-8 overflow-hidden">
          <div className="flex-1 glass rounded-[2.5rem] p-12 overflow-y-auto scrollbar-hide relative group scroll-smooth">
            {response ? (
              <div className="prose prose-invert max-w-4xl mx-auto whitespace-pre-wrap text-zinc-300 text-xl font-light leading-[1.6] animate-fade-in">
                {response}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center opacity-20 group-hover:opacity-40 transition-opacity duration-700">
                <PenTool size={120} className="mb-8 transform group-hover:scale-110 transition-transform duration-700" />
                <p className="text-sm font-black uppercase tracking-[0.5em]">System Idle</p>
              </div>
            )}
            {loading && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 animate-fade-in">
                 <div className="flex flex-col items-center">
                    <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-6" />
                    <p className="mono text-[10px] font-bold text-indigo-400 tracking-[0.4em] uppercase">Reasoning via Gemini 3 Pro</p>
                 </div>
              </div>
            )}
          </div>

          <div className="glass p-6 rounded-[2.5rem] flex gap-6 items-end border-white/10 shrink-0 shadow-2xl">
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Inject semantic instructions..."
              className="flex-1 bg-transparent border-none outline-none resize-none text-white p-2 h-14 max-h-64 text-lg font-medium placeholder:text-zinc-800 transition-all duration-300 focus:placeholder:opacity-50"
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleGenerate(); } }}
            />
            <button 
              onClick={handleGenerate}
              disabled={loading || !prompt}
              className="w-16 h-16 bg-white hover:bg-zinc-200 active:scale-90 text-black rounded-3xl transition-all duration-300 flex items-center justify-center disabled:opacity-20 shadow-[0_0_30px_rgba(255,255,255,0.1)]"
            >
              <Send size={24} />
            </button>
          </div>
        </div>
      </div>
      
      <div className="hidden xl:flex w-80 border-l border-white/5 bg-[#050505] p-10 flex-col shrink-0">
         <h5 className="text-[10px] font-black text-zinc-700 uppercase tracking-[0.3em] mb-8">Metadata Analysis</h5>
         <div className="space-y-8">
            <TelemetryRow label="Token Entropy" value="Stable" />
            <TelemetryRow label="Latent Space" value="1.2M Dimensions" />
            <TelemetryRow label="Model Bias" value="Neutralized" />
         </div>
         <div className="mt-auto p-6 glass rounded-2xl transition-all duration-500 hover:border-white/10">
            <p className="text-[10px] font-black text-zinc-600 mb-4 uppercase tracking-widest">Workspace History</p>
            <div className="space-y-3">
              <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden"><div className="w-full h-full bg-indigo-500/40 animate-pulse-slow"/></div>
              <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden"><div className="w-2/3 h-full bg-indigo-500/40"/></div>
              <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden"><div className="w-1/2 h-full bg-indigo-500/40"/></div>
            </div>
         </div>
      </div>
    </div>
  );
};

const TelemetryRow = ({ label, value }: { label: string, value: string }) => (
  <div className="transition-all duration-300 hover:translate-x-1">
    <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest mb-1">{label}</p>
    <p className="text-sm font-black text-white">{value}</p>
  </div>
);

// --- Visual Engine ---
const ImageLabScreen = ({ onComplete }: { onComplete: (s: string) => void }) => {
  const [prompt, setPrompt] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [aspectRatio, setAspectRatio] = useState('1:1');

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: prompt }] },
        config: { imageConfig: { aspectRatio: aspectRatio as any } }
      });
      const imgPart = response.candidates?.[0]?.content.parts.find(p => p.inlineData);
      if (imgPart?.inlineData) {
        const url = `data:image/png;base64,${imgPart.inlineData.data}`;
        setImageUrl(url);
        onComplete(url);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full p-8 lg:p-12 gap-10 animate-fade-in overflow-hidden">
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="mb-10 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <ImageIcon size={20} />
            </div>
            <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Visual Engine</h2>
          </div>
          <div className="flex gap-2 glass p-1 rounded-2xl border-white/5">
            {['1:1', '4:3', '16:9', '9:16'].map(r => (
              <button key={r} onClick={() => setAspectRatio(r)} className={`px-4 py-1.5 rounded-xl text-[10px] font-black tracking-widest transition-all duration-300 ${aspectRatio === r ? 'bg-purple-600 text-white shadow-xl' : 'text-zinc-600 hover:text-white hover:bg-white/5'}`}>{r}</button>
            ))}
          </div>
        </header>

        <div className="flex-1 glass rounded-[3rem] relative overflow-hidden flex items-center justify-center bg-[#010101] group border-white/5 shadow-inner">
          {imageUrl ? (
            <img src={imageUrl} className="w-full h-full object-contain animate-fade-in" alt="Generated Output" />
          ) : (
            <div className="text-center opacity-10 group-hover:opacity-30 transition-all duration-1000">
              <ImageIcon size={160} strokeWidth={0.5} className="mx-auto mb-10 text-white transform group-hover:scale-110 transition-transform duration-1000" />
              <p className="text-xs font-black uppercase tracking-[1em]">Awaiting Diffusion</p>
            </div>
          )}
          {loading && (
            <div className="absolute inset-0 bg-black/80 backdrop-blur-2xl flex flex-col items-center justify-center z-50 animate-fade-in">
               <div className="relative">
                  <div className="w-32 h-32 border-2 border-purple-500/10 border-t-purple-500 rounded-full animate-spin shadow-[0_0_50px_rgba(168,85,247,0.2)]" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Sparkles size={40} className="text-purple-400 animate-pulse" />
                  </div>
               </div>
               <p className="mt-10 text-white font-black tracking-[0.4em] uppercase text-[10px]">Processing Pixels...</p>
               <div className="mt-2 flex gap-1">
                  {[1,2,3,4].map(i => <div key={i} className="w-1 h-1 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.1}s` }} />)}
               </div>
            </div>
          )}
        </div>
      </div>

      <div className="w-96 flex flex-col gap-8 shrink-0">
        <div className="glass p-10 rounded-[3rem] shadow-2xl border-white/10 transition-all duration-500 hover:border-white/20">
          <h4 className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-6">Prompt Constructor</h4>
          <textarea 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full h-48 bg-white/5 border border-white/5 rounded-2xl p-6 text-sm text-white focus:ring-2 focus:ring-purple-500/20 outline-none transition-all duration-300 resize-none font-medium placeholder:text-zinc-900"
            placeholder="A cinematic macro shot of a sapphire glass beetle, light refracting through its translucent shell, hyper-realistic, 8k render..."
          />
          <button 
            onClick={handleGenerate}
            disabled={loading || !prompt}
            className="w-full mt-8 bg-purple-600 hover:bg-purple-500 active:scale-95 text-white font-black py-6 rounded-3xl flex items-center justify-center gap-4 transition-all duration-300 shadow-2xl shadow-purple-600/30 disabled:opacity-20"
          >
            <Zap size={20} fill="currentColor" /> Generate Render
          </button>
        </div>
        
        <div className="glass p-10 rounded-[3rem] flex-1 overflow-y-auto scrollbar-hide">
           <h4 className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-8">Asset Parameters</h4>
           <div className="space-y-6">
              <Parameter label="Luminance Control" value="Automatic" />
              <Parameter label="Neural Weight" value="Standard" />
              <Parameter label="Output" value="2048 x 2048" />
           </div>
        </div>
      </div>
    </div>
  );
};

const Parameter = ({ label, value }: { label: string, value: string }) => (
  <div className="flex justify-between items-center border-b border-white/5 pb-4 last:border-0 transition-all duration-300 hover:translate-x-1">
    <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest">{label}</span>
    <span className="text-[11px] font-black text-white">{value}</span>
  </div>
);

// --- Video Forge ---
const VideoStudioScreen = ({ onComplete }: { onComplete: (s: string) => void }) => {
  const [prompt, setPrompt] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleGenerate = async () => {
    if (!prompt) return;
    setLoading(true);
    setProgress(0);
    try {
      const hasKey = await window.aistudio.hasSelectedApiKey();
      if (!hasKey) await window.aistudio.openSelectKey();
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      let op = await ai.models.generateVideos({ model: 'veo-3.1-fast-generate-preview', prompt, config: { resolution: '1080p', aspectRatio: '16:9' } });
      while (!op.done) {
        await new Promise(r => setTimeout(r, 8000));
        op = await ai.operations.getVideosOperation({ operation: op });
        setProgress(p => Math.min(p + 15, 98));
      }
      const uri = op.response?.generatedVideos?.[0]?.video?.uri;
      if (uri) {
        const res = await fetch(`${uri}&key=${process.env.API_KEY}`);
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);
        onComplete(url);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setProgress(100);
    }
  };

  return (
    <div className="flex flex-col h-full p-8 lg:p-12 animate-fade-in overflow-hidden">
      <header className="mb-10 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400">
            <Video size={20} />
          </div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Video Forge <span className="text-zinc-700">Alpha</span></h2>
        </div>
        <div className="flex items-center gap-3 glass px-4 py-2 rounded-full border-white/5">
           <div className="w-2 h-2 rounded-full bg-pink-500 shadow-[0_0_8px_rgba(236,72,153,0.5)] animate-pulse" />
           <span className="text-[10px] font-black text-white uppercase tracking-widest">Temporal V3 Engine</span>
        </div>
      </header>

      <div className="flex-1 flex flex-col gap-10 overflow-hidden">
        <div className="flex-1 glass rounded-[3.5rem] overflow-hidden relative bg-[#010101] flex items-center justify-center border-white/10 group shadow-2xl">
          {videoUrl ? (
            <video src={videoUrl} controls autoPlay loop className="w-full h-full object-contain animate-fade-in" />
          ) : (
            <div className="text-center opacity-10 group-hover:opacity-30 transition-all duration-1000">
              <div className="relative mb-12">
                <Video size={200} strokeWidth={0.2} className="text-white mx-auto transform group-hover:scale-110 transition-transform duration-1000" />
                <Play size={64} className="absolute inset-0 m-auto text-white/20" />
              </div>
              <p className="text-[10px] font-black text-white uppercase tracking-[1.5em] ml-[1.5em]">Temporal Matrix Empty</p>
            </div>
          )}

          {loading && (
            <div className="absolute inset-0 bg-black/90 backdrop-blur-[60px] flex flex-col items-center justify-center z-50 px-20 animate-fade-in">
              <div className="w-full max-w-4xl">
                 <div className="flex justify-between items-end mb-4">
                    <div>
                       <p className="text-3xl font-black text-white tracking-tighter mb-2 italic">Synthesizing Time-Lapse Dynamics</p>
                       <p className="text-zinc-600 text-sm font-medium">Computing frame coherence across 1080p temporal vectors...</p>
                    </div>
                    <span className="mono text-2xl font-black text-pink-500">{Math.round(progress)}%</span>
                 </div>
                 <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden shadow-inner">
                    <div className="h-full bg-pink-600 shadow-[0_0_30px_rgba(236,72,153,0.8)] transition-all duration-1000 ease-out" style={{ width: `${progress}%` }} />
                 </div>
                 <div className="grid grid-cols-4 gap-4 mt-20">
                    {[1,2,3,4].map(i => (
                      <div key={i} className="h-32 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-center relative overflow-hidden group hover:border-white/10 transition-all duration-300">
                        <div className="absolute inset-0 accent-gradient opacity-0 group-hover:opacity-10 transition-opacity" />
                        <Activity size={24} className="text-zinc-800 animate-pulse" />
                      </div>
                    ))}
                 </div>
              </div>
            </div>
          )}
        </div>

        <div className="glass p-8 rounded-[3rem] flex flex-col md:flex-row gap-8 items-center shadow-2xl border-white/10 shrink-0 mb-4 transition-all duration-500 hover:border-white/20">
          <div className="flex-1 w-full">
            <p className="text-[10px] font-black text-zinc-700 uppercase tracking-widest mb-3 ml-2">Motion Directive</p>
            <input 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Inject cinematic motion prompt..."
              className="w-full bg-transparent border-none outline-none text-white text-2xl font-bold placeholder:text-zinc-900 px-2 transition-all duration-300 focus:placeholder:opacity-50"
              onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
            />
          </div>
          <button 
            onClick={handleGenerate}
            disabled={loading || !prompt}
            className="w-full md:w-auto px-16 py-6 bg-pink-600 hover:bg-pink-500 active:scale-95 text-white font-black rounded-3xl shadow-2xl shadow-pink-600/30 transition-all duration-300 flex items-center justify-center gap-4 disabled:opacity-20"
          >
            {loading ? <Loader2 size={24} className="animate-spin" /> : <Play size={24} fill="currentColor" />}
            Ignite Production
          </button>
        </div>
      </div>
    </div>
  );
};

// --- Neural Live ---
const LiveAssistantScreen = () => {
  const [isActive, setIsActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [transcription, setTranscription] = useState<string[]>([]);
  const [heatmap, setHeatmap] = useState<number[]>(Array.from({ length: 40 }).map(() => 10));
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameIntervalRef = useRef<number | null>(null);
  const heatmapIntervalRef = useRef<number | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Optimize heatmap animations for smoothness
  useEffect(() => {
    if (isActive) {
      heatmapIntervalRef.current = window.setInterval(() => {
        setHeatmap(prev => prev.map(() => 15 + Math.random() * 85));
      }, 150);
    } else {
      if (heatmapIntervalRef.current) clearInterval(heatmapIntervalRef.current);
      setHeatmap(Array.from({ length: 40 }).map(() => 10));
    }
    return () => { if (heatmapIntervalRef.current) clearInterval(heatmapIntervalRef.current); };
  }, [isActive]);

  const startSession = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      if (videoRef.current) videoRef.current.srcObject = stream;
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
          systemInstruction: 'You are Zephyr Core, a hyper-intelligent creative assistant. You are analytical, witty, and concise. You provide expert guidance across art, film, and literature.',
          inputAudioTranscription: {},
          outputAudioTranscription: {}
        },
        callbacks: {
          onopen: () => {
            setIsActive(true);
            const source = audioContextRef.current!.createMediaStreamSource(stream);
            const scriptProcessor = audioContextRef.current!.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              if (isMuted) return;
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
              sessionPromise.then(s => s.sendRealtimeInput({ media: { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' } }));
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextRef.current!.destination);
            frameIntervalRef.current = window.setInterval(() => {
              if (!videoRef.current || !canvasRef.current) return;
              const ctx = canvasRef.current.getContext('2d');
              if (!ctx) return;
              canvasRef.current.width = 480;
              canvasRef.current.height = 360;
              ctx.drawImage(videoRef.current, 0, 0, 480, 360);
              const base64Data = canvasRef.current.toDataURL('image/jpeg', 0.4).split(',')[1];
              sessionPromise.then(s => s.sendRealtimeInput({ media: { data: base64Data, mimeType: 'image/jpeg' } }));
            }, 1000);
          },
          onmessage: async (msg: LiveServerMessage) => {
            const audioData = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData && outputAudioContextRef.current) {
              const ctx = outputAudioContextRef.current;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const buffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(ctx.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
              source.onended = () => sourcesRef.current.delete(source);
            }
            if (msg.serverContent?.interrupted) {
              sourcesRef.current.forEach(s => s.stop());
              sourcesRef.current.clear();
              nextStartTimeRef.current = 0;
            }
            if (msg.serverContent?.inputTranscription?.text) setTranscription(prev => [...prev.slice(-4), `INBOUND: ${msg.serverContent!.inputTranscription!.text}`]);
            if (msg.serverContent?.outputTranscription?.text) setTranscription(prev => [...prev.slice(-4), `OUTBOUND: ${msg.serverContent!.outputTranscription!.text}`]);
          },
          onclose: () => stopSession(),
          onerror: (e) => console.error(e)
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (e) { console.error(e); }
  };

  const stopSession = () => {
    sessionRef.current?.close();
    if (frameIntervalRef.current) clearInterval(frameIntervalRef.current);
    if (heatmapIntervalRef.current) clearInterval(heatmapIntervalRef.current);
    setIsActive(false);
    setTranscription([]);
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  return (
    <div className="flex h-full animate-fade-in overflow-hidden">
      <div className="flex-1 flex flex-col p-8 lg:p-12 overflow-hidden">
        <header className="mb-10 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shadow-lg">
              <Mic size={20} />
            </div>
            <h2 className="text-2xl font-black text-white uppercase tracking-tighter">Neural Live <span className="text-zinc-700">Realtime</span></h2>
          </div>
          {isActive && <div className="flex items-center gap-3 px-5 py-2 rounded-full glass border-indigo-500/20 animate-fade-in"><div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_12px_rgba(99,102,241,1)]" /><span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Neural Link Established</span></div>}
        </header>

        <div className="flex-1 glass rounded-[3.5rem] relative overflow-hidden bg-[#010101] border-white/5 flex items-center justify-center shadow-2xl transition-all duration-500">
          <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover opacity-60 grayscale-[0.5] transition-opacity duration-1000" />
          <canvas ref={canvasRef} className="hidden" />
          
          <div className="absolute inset-0 pointer-events-none flex flex-col justify-end p-12">
            <div className={`max-w-2xl bg-black/60 backdrop-blur-3xl border border-white/10 p-10 rounded-[2.5rem] shadow-2xl transition-all duration-500 ${transcription.length > 0 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
              <div className="space-y-4">
                {transcription.length > 0 ? transcription.map((t, i) => (
                  <div key={i} className={`text-sm font-bold tracking-tight uppercase tracking-widest leading-relaxed animate-fade-in ${t.startsWith('OUTBOUND:') ? 'text-indigo-400' : 'text-zinc-500 opacity-60'}`}>
                    {t}
                  </div>
                )) : <div className="flex items-center gap-4 text-zinc-800"><Activity size={20} className="animate-pulse" /><p className="font-black text-xs uppercase tracking-[0.5em]">Awaiting Link Integration</p></div>}
              </div>
            </div>
          </div>

          {!isActive && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-xl animate-fade-in">
              <button onClick={startSession} className="group flex flex-col items-center gap-10">
                <div className="w-32 h-32 rounded-full bg-white text-black flex items-center justify-center shadow-[0_0_60px_rgba(255,255,255,0.3)] group-hover:scale-110 active:scale-95 transition-all duration-700 group-hover:shadow-[0_0_80px_rgba(255,255,255,0.4)]">
                  <Play size={56} fill="currentColor" className="ml-3" />
                </div>
                <div className="text-center">
                  <h3 className="text-4xl font-black text-white mb-3 tracking-tighter uppercase italic">Authorize Live Uplink</h3>
                  <p className="text-zinc-600 font-bold tracking-[0.3em] uppercase text-xs">Biometric Authentication v2.1</p>
                </div>
              </button>
            </div>
          )}
        </div>

        {isActive && (
          <div className="mt-12 flex justify-center gap-8 shrink-0 animate-fade-in">
            <button onClick={() => setIsMuted(!isMuted)} className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 border shadow-2xl active:scale-90 ${isMuted ? 'bg-red-600 border-red-500 text-white' : 'bg-white/5 border-white/10 text-white hover:bg-white/10'}`}><Mic size={32} className={isMuted ? 'opacity-100' : 'opacity-60'} /></button>
            <button onClick={stopSession} className="px-16 h-20 bg-white active:scale-95 text-black font-black uppercase tracking-[0.2em] text-xs rounded-full hover:bg-zinc-200 transition-all duration-300 shadow-[0_0_40px_rgba(255,255,255,0.2)]">Terminate Link</button>
          </div>
        )}
      </div>

      <div className="hidden lg:flex w-[420px] border-l border-white/5 bg-[#030303] p-12 flex-col shrink-0 overflow-y-auto scrollbar-hide">
        <h4 className="text-[10px] font-black text-zinc-700 uppercase tracking-[0.5em] mb-12">System Telemetry</h4>
        <div className="space-y-12">
          <TelemetryBlock label="Encryption" value="AES-256 Quantum Resistant" icon={ShieldCheck} />
          <TelemetryBlock label="Stream Fidelity" value="480p Multimodal Vision" icon={Eye} />
          <TelemetryBlock label="Latency" value="124ms Global Relay" icon={Zap} />
        </div>
        
        <div className="mt-auto">
           <div className="p-8 rounded-[2.5rem] bg-white/[0.02] border border-white/5 shadow-2xl transition-all duration-500 hover:border-white/10">
             <div className="flex justify-between items-center mb-6">
                <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest">Core Heatmap</p>
                <div className="flex gap-1">
                  {[1,2,3].map(i => <div key={i} className="w-1 h-1 bg-indigo-500/40 rounded-full"/>)}
                </div>
             </div>
             <div className="grid grid-cols-10 gap-1 h-20 items-end">
               {heatmap.map((h, i) => (
                 <div key={i} className={`rounded-sm transition-all duration-[200ms] ${isActive ? 'bg-indigo-500/40 shadow-[0_0_10px_rgba(99,102,241,0.2)]' : 'bg-white/5'}`} style={{ height: `${h}%` }} />
               ))}
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

const TelemetryBlock = ({ label, value, icon: Icon }: any) => (
  <div className="flex gap-6 items-start group transition-all duration-300 hover:translate-x-2">
    <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-zinc-500 group-hover:text-white transition-colors border border-white/5"><Icon size={20} /></div>
    <div>
      <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest mb-1">{label}</p>
      <p className="text-sm font-black text-white tracking-tight">{value}</p>
    </div>
  </div>
);

// --- Render ---
const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}
