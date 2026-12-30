
import React, { useState } from 'react';
import { usePlayer } from '../hooks/usePlayer';
import { useAuth } from '../context/AuthContext';
import { useAppSettings } from '../hooks/useAppSettings';
import { ICON_SETTINGS, ICON_AI_DJ, ICON_CLOCK, ICON_CHECK_CIRCLE } from '../constants';

// Internal Components for layout consistency
const SettingSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <section className="mb-10 animate-in fade-in slide-in-from-bottom-2 duration-500">
        <h2 className="text-xs uppercase tracking-widest font-bold text-zinc-500 mb-4 ml-1">{title}</h2>
        <div className="bg-[#18181b] border border-white/5 rounded-2xl overflow-hidden divide-y divide-white/5 shadow-xl">
            {children}
        </div>
    </section>
);

const SettingRow: React.FC<{ label: string; description?: string; control: React.ReactNode }> = ({ label, description, control }) => (
    <div className="p-5 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
        <div className="flex-1 pr-4">
            <p className="font-semibold text-white mb-0.5">{label}</p>
            {description && <p className="text-xs text-zinc-500">{description}</p>}
        </div>
        <div>{control}</div>
    </div>
);

const Toggle: React.FC<{ enabled: boolean; onClick: () => void }> = ({ enabled, onClick }) => (
    <button 
        onClick={onClick}
        className={`w-11 h-6 rounded-full p-1 transition-colors duration-300 flex items-center ${enabled ? 'bg-emerald-500' : 'bg-zinc-700'}`}
    >
        <div className={`w-4 h-4 bg-white rounded-full shadow-md transition-transform duration-300 ${enabled ? 'translate-x-5' : 'translate-x-0'}`} />
    </button>
);

const SettingsPage: React.FC = () => {
    const { user, logout } = useAuth();
    const { currentVibe } = usePlayer();
    
    // Playback & Audio
    const [audioQuality, setAudioQuality] = useState('High');
    const [crossfade, setCrossfade] = useState(6);
    const [normalizeVolume, setNormalizeVolume] = useState(true);
    const [automix, setAutomix] = useState(true);

    // Data Saver
    const [dataSaver, setDataSaver] = useState(false);
    
    // Social
    const [listeningActivity, setListeningActivity] = useState(true);
    const [showFollowers, setShowFollowers] = useState(false);

    // Storage
    const [cacheSize, setCacheSize] = useState('1.2 GB');

    // Appearance (persisted globally via useAppSettings)
    const { settings, updateSettings } = useAppSettings();
    const [showVisualizer, setShowVisualizer] = useState(true);

    const handleClearCache = () => {
        if(window.confirm('Clear all cached images and audio previews?')) {
            setCacheSize('0 KB');
        }
    };

    return (
        <div className="p-8 max-w-4xl mx-auto pb-40">
            <header className="mb-10 flex items-end gap-4">
                <div className="p-4 bg-emerald-500/10 rounded-2xl text-emerald-500">
                    {React.cloneElement(ICON_SETTINGS as React.ReactElement, { width: 32, height: 32 })}
                </div>
                <div>
                    <h1 className="text-4xl font-black tracking-tighter text-white">Settings</h1>
                    <p className="text-zinc-500">Manage your VIXO experience</p>
                </div>
            </header>
            
            <SettingSection title="Account Profile">
                <div className="p-6 flex items-center gap-5 bg-gradient-to-br from-emerald-500/10 to-transparent">
                    <div className="w-20 h-20 bg-emerald-500/20 rounded-3xl flex items-center justify-center text-3xl font-black text-emerald-400 border border-emerald-500/20 shadow-lg">
                        {user?.name?.charAt(0) || 'G'}
                    </div>
                    <div>
                        <p className="text-xl font-bold text-white">{user?.name}</p>
                        <p className="text-zinc-400 mb-2">{user?.email}</p>
                        <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-widest rounded-full border border-emerald-500/10">VIXO Premium</span>
                    </div>
                    <button
                        onClick={logout}
                        className="ml-auto px-4 py-2 rounded-full text-xs font-bold bg-zinc-900 text-zinc-100 border border-zinc-700 hover:bg-zinc-800 transition-colors"
                    >
                        Log out
                    </button>
                </div>
            </SettingSection>

            <SettingSection title="Appearance & Theme">
                <SettingRow
                    label="App Theme"
                    description="Switch between Dark mode and Light mode."
                    control={
                        <div className="flex gap-1.5 bg-zinc-800/80 p-1 rounded-full">
                            {(['dark', 'light'] as const).map((mode) => (
                                <button
                                    key={mode}
                                    onClick={() => updateSettings({ theme: mode })}
                                    className={`px-3.5 py-1 rounded-full text-xs font-bold capitalize transition-colors ${
                                        (settings.theme === 'light' ? 'light' : 'dark') === mode
                                            ? 'bg-emerald-500 text-black'
                                            : 'text-zinc-300 hover:text-white'
                                    }`}
                                >
                                    {mode}
                                </button>
                            ))}
                        </div>
                    }
                />
                <SettingRow
                    label="Android App (APK)"
                    description="Download the VIXO MUSIC Android app."
                    control={
                        <a
                            href="/downloads/VIXO-MUSIC.apk"
                            download="VIXO-MUSIC.apk"
                            className="px-4 py-1.5 rounded-full text-xs font-bold bg-emerald-500 text-black hover:brightness-110 transition"
                        >
                            Download APK
                        </a>
                    }
                />
            </SettingSection>

            <SettingSection title="Connectivity & Data">
                <SettingRow 
                    label="Data Saver" 
                    description="Optimizes audio quality and artwork for cellular networks."
                    control={<Toggle enabled={dataSaver} onClick={() => setDataSaver(!dataSaver)} />}
                />
            </SettingSection>

            <SettingSection title="Audio Playback">
                <SettingRow 
                    label="Crossfade" 
                    description={`Transition overlap: ${crossfade} seconds`}
                    control={
                        <div className="flex items-center gap-3">
                            <input 
                                type="range" min="0" max="12" step="1" 
                                value={crossfade} 
                                onChange={(e) => setCrossfade(parseInt(e.target.value))}
                                className="w-32 accent-emerald-500"
                            />
                            <span className="text-xs font-mono text-zinc-400 w-6">{crossfade}s</span>
                        </div>
                    }
                />
                <SettingRow 
                    label="Automix" 
                    description="Enable gapless playback for a seamless music flow."
                    control={<Toggle enabled={automix} onClick={() => setAutomix(!automix)} />}
                />
                <SettingRow 
                    label="Volume Normalization" 
                    description="Ensures all tracks play at a consistent level."
                    control={<Toggle enabled={normalizeVolume} onClick={() => setNormalizeVolume(!normalizeVolume)} />}
                />
                <SettingRow 
                    label="Streaming Quality" 
                    description="Choose your preferred audio bitrate."
                    control={
                        <select 
                            value={audioQuality}
                            onChange={(e) => setAudioQuality(e.target.value)}
                            disabled={dataSaver}
                            className="bg-zinc-800 border-none rounded-lg text-sm px-3 py-2 text-white outline-none focus:ring-2 focus:ring-emerald-500/50 disabled:opacity-30 transition-opacity"
                        >
                            <option>Basic (24kbps)</option>
                            <option>Standard (96kbps)</option>
                            <option>High (160kbps)</option>
                            <option>Ultra (320kbps)</option>
                        </select>
                    }
                />
            </SettingSection>

            <SettingSection title="Social & Privacy">
                <SettingRow 
                    label="Public Activity" 
                    description="Let your followers see what you are currently playing."
                    control={<Toggle enabled={listeningActivity} onClick={() => setListeningActivity(!listeningActivity)} />}
                />
                <SettingRow 
                    label="Artist History" 
                    description="Showcase your top artists on your profile."
                    control={<Toggle enabled={showFollowers} onClick={() => setShowFollowers(!showFollowers)} />}
                />
            </SettingSection>

            <SettingSection title="VIXO Labs">
                <SettingRow 
                    label="Dynamic Visualizer" 
                    description="The interface background adapts to the current song's energy."
                    control={<Toggle enabled={showVisualizer} onClick={() => setShowVisualizer(!showVisualizer)} />}
                />
            </SettingSection>

            <SettingSection title="Storage & Cache">
                <div className="p-5 flex items-center justify-between">
                    <div>
                        <p className="font-semibold text-white mb-0.5">App Storage</p>
                        <div className="w-48 h-2 bg-zinc-800 rounded-full mt-2 overflow-hidden flex">
                            <div className="h-full bg-emerald-500 w-[65%]" title="Music Cache"></div>
                            <div className="h-full bg-zinc-600 w-[15%]" title="Other"></div>
                        </div>
                        <p className="text-[10px] text-zinc-500 mt-2 uppercase tracking-wide">Usage: <span className="text-emerald-400 font-bold">{cacheSize}</span></p>
                    </div>
                    <button 
                        onClick={handleClearCache}
                        className="px-5 py-2 border border-zinc-700 rounded-full text-xs font-bold text-white hover:bg-zinc-800 hover:border-zinc-500 transition-all"
                    >
                        Optimize Storage
                    </button>
                </div>
            </SettingSection>

            {/* Redesigned About Section focused on Mr. NABIN */}
            <SettingSection title="Developer Information">
                <div className="p-8 bg-[#121212] rounded-b-2xl border-t border-white/5">
                    <div className="flex flex-col items-center text-center">
                        <div className="mb-6 relative">
                            <div className="w-24 h-24 bg-gradient-to-tr from-emerald-500 to-cyan-400 rounded-full flex items-center justify-center text-4xl font-black text-black shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                                N
                            </div>
                            <div className="absolute -bottom-1 -right-1 bg-emerald-500 p-1.5 rounded-full border-4 border-[#121212]">
                                {React.cloneElement(ICON_CHECK_CIRCLE as React.ReactElement, { width: 14, height: 14, stroke: "black" })}
                            </div>
                        </div>
                        
                        <h2 className="text-3xl font-black text-white tracking-tighter mb-1">Mr. NABIN</h2>
                        <p className="text-emerald-400 text-sm font-bold uppercase tracking-[0.2em] mb-4">Lead Developer & Software Architect</p>
                        
                        <div className="max-w-md text-zinc-400 text-sm leading-relaxed mb-8">
                            "VIXO is born out of a passion for high-performance audio and seamless user experiences. 
                            As the lead developer, my mission is to provide you with the most intuitive and powerful 
                            music player on the market."
                        </div>

                        <div className="flex gap-3 mb-8">
                            <a href="https://github.com/Nabin887/VIXO_MUSIC" target="_blank" rel="noreferrer" className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-colors border border-white/5">GitHub</a>
                            <a href="https://github.com/Nabin887/VIXO_MUSIC/releases" target="_blank" rel="noreferrer" className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-colors border border-white/5">Releases</a>
                        </div>

                        <div className="w-full grid grid-cols-3 gap-4 border-t border-white/5 pt-8">
                            <div>
                                <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Version</p>
                                <p className="text-white font-mono text-xs">1.2.4-STABLE</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Stack</p>
                                <p className="text-white font-mono text-xs">React 19</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Release</p>
                                <p className="text-white font-mono text-xs">2025</p>
                            </div>
                        </div>
                    </div>
                </div>
            </SettingSection>

            <div className="flex flex-col items-center justify-center gap-2 mt-10">
                <div className="flex items-center gap-4 text-zinc-700 text-[10px] font-black uppercase tracking-[0.4em]">
                    <p>© 2026 VIXO PRODUCTIONS</p>
                </div>
                <p className="text-zinc-800 text-[8px] uppercase tracking-widest">Designed and Developed by Mr. NABIN</p>
            </div>
        </div>
    );
};

export default SettingsPage;


