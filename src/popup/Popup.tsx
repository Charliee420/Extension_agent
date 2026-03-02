import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { motion } from 'framer-motion';
import '../styles/index.css';

const Popup = () => {
    const [timeLeft, setTimeLeft] = useState(25 * 60);
    const [isRunning, setIsRunning] = useState(false);

    useEffect(() => {
        // Poll service worker for state updates
        const interval = setInterval(() => {
            chrome.runtime.sendMessage({ action: 'GET_TIMER_STATE' }, (response) => {
                if (response) {
                    setTimeLeft(response.timeLeft);
                    setIsRunning(response.isRunning);
                }
            });
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const startFocus = () => {
        chrome.runtime.sendMessage({ action: 'START_TIMER' });
        chrome.storage.local.set({ isFocusModeActive: true });
        setIsRunning(true);
    };

    const stopFocus = () => {
        chrome.runtime.sendMessage({ action: 'STOP_TIMER' });
        chrome.storage.local.set({ isFocusModeActive: false });
        setIsRunning(false);
    };

    const openDashboard = () => {
        chrome.tabs.create({ url: chrome.runtime.getURL('src/dashboard/dashboard.html') });
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // Calculate circle progress percentage
    const totalSeconds = 25 * 60;
    const progressPercent = ((totalSeconds - timeLeft) / totalSeconds) * 100;

    return (
        <div className="flex flex-col h-full bg-[#0B0F19] text-white font-sans p-5 rounded-lg overflow-hidden relative selection:bg-indigo-500/30">
            <div className="absolute top-[-50px] right-[-50px] w-[200px] h-[200px] bg-indigo-500/10 blur-[60px] rounded-full mix-blend-screen pointer-events-none" />
            <div className="absolute overflow-hidden bottom-[-50px] left-[-50px] w-[200px] h-[200px] bg-purple-500/10 blur-[60px] rounded-full mix-blend-screen pointer-events-none" />

            <header className="flex justify-between items-center mb-6 relative z-10 w-full">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-md">
                        <span className="text-sm font-bold text-white">S</span>
                    </div>
                    <h1 className="text-lg font-black bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400 tracking-tight">
                        Student OS
                    </h1>
                </div>
                <button className="text-slate-400 hover:text-white transition-colors bg-white/5 p-2 rounded-lg border border-white/5 hover:bg-white/10">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                </button>
            </header>

            <div className="flex-1 flex flex-col pt-2 relative z-10 w-full">
                {/* Pomodoro Timer */}
                <div className="bg-[#111827]/60 backdrop-blur-2xl p-6 rounded-[2rem] border border-slate-700/50 shadow-2xl flex flex-col items-center flex-1 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />

                    <h2 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em] mb-6 border border-indigo-500/20 bg-indigo-500/10 px-4 py-1.5 rounded-full relative z-10 shadow-inner">
                        Deep Focus
                    </h2>

                    <div className="relative w-44 h-44 flex items-center justify-center mb-6 drop-shadow-2xl">
                        {/* SVG Progress Circle */}
                        <svg className="absolute inset-0 w-full h-full -rotate-90">
                            <circle cx="88" cy="88" r="82" fill="transparent" strokeDasharray="515" strokeDashoffset="0" className="stroke-slate-800" strokeWidth="4" />
                            <motion.circle
                                cx="88" cy="88" r="82"
                                fill="transparent"
                                className="stroke-indigo-500"
                                strokeWidth="6"
                                strokeLinecap="round"
                                strokeDasharray="515"
                                animate={{ strokeDashoffset: isRunning ? (515 - (515 * progressPercent) / 100) : 0 }}
                                transition={{ duration: 1 }}
                                style={{ filter: 'drop-shadow(0 0 12px rgba(99, 102, 241, 0.4))' }}
                            />
                        </svg>
                        <div className="flex flex-col items-center justify-center z-10">
                            <motion.div
                                key={timeLeft}
                                initial={{ opacity: 0.5, y: -5 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-5xl font-black tracking-tighter text-white mb-1"
                                style={{ textShadow: "0 4px 20px rgba(0,0,0,0.5)" }}
                            >
                                {formatTime(timeLeft)}
                            </motion.div>
                            <div className="text-xs font-bold text-slate-400 tracking-wider">
                                {isRunning ? (
                                    <span className="text-indigo-400 animate-pulse">BLOCKING SITES...</span>
                                ) : 'READY TO WORK'}
                            </div>
                        </div>
                    </div>

                    <div className="w-full mt-auto relative z-10">
                        {!isRunning ? (
                            <button
                                onClick={startFocus}
                                className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl font-bold transition-all shadow-lg shadow-indigo-500/30 text-white relative overflow-hidden flex items-center justify-center gap-2 hover:-translate-y-0.5 group/btn"
                            >
                                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover/btn:translate-y-0 transition-transform duration-300 pointer-events-none" />
                                <span>Start Deep Work</span>
                                <span className="text-xl leading-none">🚀</span>
                            </button>
                        ) : (
                            <button
                                onClick={stopFocus}
                                className="w-full py-3.5 bg-slate-800 hover:bg-rose-500/20 border border-slate-700 hover:border-rose-500 hover:text-rose-400 rounded-xl font-bold transition-all shadow-lg text-slate-300 flex items-center justify-center gap-2"
                            >
                                End Session Early
                            </button>
                        )}
                    </div>
                </div>

                {/* Action Grid */}
                <div className="grid grid-cols-2 gap-3 mt-4 w-full relative z-10">
                    <button
                        onClick={openDashboard}
                        className="p-3 bg-[#111827]/60 hover:bg-[#1E293B] backdrop-blur-md border border-slate-700/50 rounded-2xl transition-all flex items-center gap-3 group relative overflow-hidden shadow-lg"
                    >
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/20 flex items-center justify-center text-xl group-hover:scale-110 transition-transform border border-indigo-500/20">
                            📊
                        </div>
                        <div className="text-left relative z-10">
                            <div className="text-sm font-bold text-white group-hover:text-indigo-300 transition-colors">OS System</div>
                            <div className="text-[9px] text-slate-400 font-black tracking-widest mt-0.5">DASHBOARD</div>
                        </div>
                    </button>

                    <button className="p-3 bg-[#111827]/60 hover:bg-[#1E293B] backdrop-blur-md border border-slate-700/50 rounded-2xl transition-all flex items-center gap-3 group relative overflow-hidden shadow-lg">
                        <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center text-xl group-hover:scale-110 transition-transform border border-purple-500/20">
                            📝
                        </div>
                        <div className="text-left relative z-10">
                            <div className="text-sm font-bold text-white group-hover:text-purple-300 transition-colors">Study AI</div>
                            <div className="text-[9px] text-slate-400 font-black tracking-widest mt-0.5">AUTO-NOTES</div>
                        </div>
                    </button>
                </div>
            </div>
        </div>
    );
};

const rootId = document.getElementById('root');
if (rootId) {
    const root = createRoot(rootId);
    root.render(<Popup />);
}
