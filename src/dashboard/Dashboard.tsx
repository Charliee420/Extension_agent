import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, AnimatePresence } from 'framer-motion';
import '../styles/index.css';

// Declare jsPDF on window for typescript
declare global {
    interface Window {
        jspdf: any;
    }
}

const typeColors: Record<string, string> = {
    rose: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
    indigo: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
    emerald: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    amber: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
};

type Assignment = {
    id: number;
    title: string;
    subject: string;
    date: string;
    type: string;
    color: string;
    done: boolean;
};

const initialAssignments: Assignment[] = [
    { id: 1, title: "Advanced AI Ethics Essay", subject: "Comp Sci 401", date: "Tomorrow, 11:59 PM", type: "Urgent", color: "rose", done: false },
    { id: 2, title: "Calculus III Midterm Prep", subject: "Math 301", date: "Friday", type: "Study", color: "indigo", done: false },
    { id: 3, title: "Figma Prototype Mockups", subject: "Design 205", date: "Next Monday", type: "Project", color: "emerald", done: false },
];

type Note = {
    id: number;
    title: string;
    content: string;
    date: string;
};

const Dashboard = () => {
    const [activeTab, setActiveTab] = useState('assignments');
    const [assignments, setAssignments] = useState<Assignment[]>(initialAssignments);
    const [isAddingTask, setIsAddingTask] = useState(false);
    const [newTask, setNewTask] = useState({ title: '', subject: '', date: '', type: 'Study', color: 'indigo' });

    // Quick Notes State
    const [notes, setNotes] = useState<Note[]>([]);
    const [activeNoteId, setActiveNoteId] = useState<number | null>(null);

    // Storage interactions
    useEffect(() => {
        chrome.storage.local.get(['quickNotes'], (result) => {
            if (result.quickNotes) {
                setNotes(JSON.parse(result.quickNotes));
            }
        });
    }, []);

    const saveNotes = (newNotes: Note[]) => {
        setNotes(newNotes);
        chrome.storage.local.set({ quickNotes: JSON.stringify(newNotes) });
    };

    const handleCreateNote = () => {
        const newNote = {
            id: Date.now(),
            title: 'Untitled Note',
            content: '',
            date: new Date().toLocaleDateString()
        };
        saveNotes([newNote, ...notes]);
        setActiveNoteId(newNote.id);
    };

    const handleUpdateNote = (id: number, field: 'title' | 'content', value: string) => {
        saveNotes(notes.map(n => n.id === id ? { ...n, [field]: value } : n));
    };

    const handleDeleteNote = (id: number) => {
        saveNotes(notes.filter(n => n.id !== id));
        if (activeNoteId === id) setActiveNoteId(null);
    };

    const exportToTxt = (note: Note) => {
        const element = document.createElement("a");
        const file = new Blob([note.title + '\n\n' + note.content], { type: 'text/plain' });
        element.href = URL.createObjectURL(file);
        element.download = `${note.title.replace(/\s+/g, '_')}.txt`;
        document.body.appendChild(element); // Required for FireFox
        element.click();
        document.body.removeChild(element);
    };

    const exportToPdf = (note: Note) => {
        if (!window.jspdf) {
            alert('PDF Library is still loading or could not be reached. Please check your internet connection and try again.');
            return;
        }
        const doc = new window.jspdf.jsPDF();

        doc.setFontSize(22);
        doc.text(note.title, 20, 20);

        doc.setFontSize(12);
        const splitText = doc.splitTextToSize(note.content, 170);
        doc.text(splitText, 20, 35);

        doc.save(`${note.title.replace(/\s+/g, '_')}.pdf`);
    };

    const tabs = [
        { id: 'assignments', label: '📖 Assignments', desc: 'Track deadlines and coursework' },
        { id: 'quick-notes', label: '📝 Quick Notes', desc: 'Take notes & export as PDF' },
        { id: 'analytics', label: '📊 Focus Analytics', desc: 'Pomodoro stats & heatmaps' },
        { id: 'gpa', label: '🎓 GPA Calculator', desc: 'Monitor academic progress' },
        { id: 'ai-planner', label: '✨ AI Planner', desc: 'Smart adaptive study schedules' }
    ];

    const handleMarkDone = (id: number) => {
        setAssignments(assignments.map(a => a.id === id ? { ...a, done: !a.done } : a));
    };

    const handleAddTask = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTask.title.trim()) return;

        setAssignments([
            ...assignments,
            {
                id: Date.now(),
                ...newTask,
                done: false
            }
        ]);
        setIsAddingTask(false);
        setNewTask({ title: '', subject: '', date: '', type: 'Study', color: 'indigo' });
    };

    return (
        <div className="min-h-screen flex flex-col md:flex-row bg-[#0B0F19] text-slate-100 font-sans selection:bg-indigo-500/30">
            {/* Sidebar navigation */}
            <aside className="w-full md:w-80 bg-[#111827]/80 backdrop-blur-xl border-r border-indigo-500/10 p-6 flex flex-col gap-8 shadow-2xl relative z-20">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
                        <span className="text-xl font-bold text-white">S</span>
                    </div>
                    <h1 className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 tracking-tight">
                        Student OS
                    </h1>
                </div>

                <nav className="flex flex-col gap-2">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`text-left px-5 py-4 rounded-2xl transition-all duration-300 font-medium group relative overflow-hidden ${activeTab === tab.id
                                ? 'text-white shadow-lg shadow-indigo-500/20'
                                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                                }`}
                        >
                            {activeTab === tab.id && (
                                <motion.div
                                    layoutId="active-tab"
                                    className="absolute inset-0 bg-gradient-to-r from-indigo-600/80 to-purple-600/80 -z-10"
                                    initial={false}
                                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                />
                            )}
                            <span className="relative z-10 font-bold text-base">{tab.label}</span>
                            {activeTab === tab.id && <p className="text-xs text-indigo-200/80 mt-1 font-normal relative z-10">{tab.desc}</p>}
                        </button>
                    ))}
                </nav>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 p-8 md:p-12 overflow-y-auto relative z-10">
                {/* Decorative background blobs */}
                <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
                    <div className="absolute top-[-20%] left-[10%] w-[50%] h-[50%] bg-indigo-600/10 blur-[130px] rounded-full mix-blend-screen" />
                    <div className="absolute bottom-[-10%] right-[10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full mix-blend-screen" />
                </div>

                <AnimatePresence mode="wait">
                    {activeTab === 'assignments' && (
                        <motion.div
                            key="assignments"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.3 }}
                            className="space-y-8 max-w-5xl mx-auto pt-6"
                        >
                            <header className="flex justify-between items-end mb-10">
                                <div>
                                    <h2 className="text-4xl font-bold mb-3 text-white tracking-tight">Upcoming Deadlines</h2>
                                    <p className="text-slate-400 text-lg">You have <span className="text-indigo-400 font-bold">{assignments.filter(a => !a.done).length}</span> tasks pending.</p>
                                </div>
                                <button
                                    onClick={() => setIsAddingTask(!isAddingTask)}
                                    className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center gap-2 rounded-xl transition-all shadow-xl hover:shadow-indigo-500/40"
                                >
                                    <span className="text-xl leading-none">{isAddingTask ? '×' : '+'}</span> {isAddingTask ? 'Cancel' : 'Add Task'}
                                </button>
                            </header>

                            <AnimatePresence>
                                {isAddingTask && (
                                    <motion.form
                                        initial={{ opacity: 0, height: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, height: 'auto', scale: 1 }}
                                        exit={{ opacity: 0, height: 0, scale: 0.95 }}
                                        onSubmit={handleAddTask}
                                        className="bg-[#1E293B]/80 backdrop-blur-xl border border-indigo-500/30 p-6 rounded-[2rem] shadow-2xl mb-8 overflow-hidden"
                                    >
                                        <h3 className="text-xl font-bold mb-4">Create New Task</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                            <input
                                                required
                                                type="text"
                                                placeholder="Task Title (e.g. Read Chapter 4)"
                                                value={newTask.title}
                                                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                                                className="bg-black/40 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                                            />
                                            <input
                                                required
                                                type="text"
                                                placeholder="Subject (e.g. Biology)"
                                                value={newTask.subject}
                                                onChange={(e) => setNewTask({ ...newTask, subject: e.target.value })}
                                                className="bg-black/40 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                                            />
                                            <input
                                                required
                                                type="text"
                                                placeholder="Deadline (e.g. Tomorrow 5 PM)"
                                                value={newTask.date}
                                                onChange={(e) => setNewTask({ ...newTask, date: e.target.value })}
                                                className="bg-black/40 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                                            />
                                            <div className="flex gap-2">
                                                <select
                                                    value={newTask.color}
                                                    onChange={(e) => setNewTask({ ...newTask, color: e.target.value, type: e.target.options[e.target.selectedIndex].text })}
                                                    className="bg-black/40 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 flex-1"
                                                >
                                                    <option value="indigo">Study</option>
                                                    <option value="rose">Urgent</option>
                                                    <option value="emerald">Project</option>
                                                    <option value="amber">Reading</option>
                                                </select>
                                                <button type="submit" className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl font-bold hover:opacity-90 transition-opacity">
                                                    Add
                                                </button>
                                            </div>
                                        </div>
                                    </motion.form>
                                )}
                            </AnimatePresence>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <AnimatePresence>
                                    {assignments.map((item) => (
                                        <motion.div
                                            layout
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: item.done ? 0.6 : 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.9 }}
                                            key={item.id}
                                            className={`group bg-[#1E293B]/60 hover:bg-[#1E293B] backdrop-blur-md p-7 rounded-[2rem] shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 flex flex-col h-full border ${item.done ? 'border-emerald-500/20 grayscale-[0.5]' : 'border-slate-700/50 hover:border-indigo-500/30'}`}
                                        >
                                            <div className="flex justify-between items-start mb-6 w-full">
                                                <span className={`text-[10px] font-black px-3 py-1.5 rounded-lg uppercase tracking-widest border ${typeColors[item.color]}`}>
                                                    {item.type}
                                                </span>
                                                <span className="text-slate-400 text-sm font-semibold">{item.date}</span>
                                            </div>
                                            <h3 className={`text-2xl font-bold mb-2 text-white group-hover:text-indigo-300 transition-colors leading-tight ${item.done ? 'line-through text-slate-500' : ''}`}>
                                                {item.title}
                                            </h3>
                                            <p className="text-slate-400 text-sm font-medium mb-10">{item.subject}</p>

                                            <button
                                                onClick={() => handleMarkDone(item.id)}
                                                className={`mt-auto w-full py-3.5 rounded-xl text-sm font-bold transition-all relative overflow-hidden flex items-center justify-center gap-2 border ${item.done
                                                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                                                    : 'bg-white/5 text-slate-300 border-white/5 hover:border-indigo-500 hover:bg-indigo-600 hover:text-white'
                                                    }`}
                                            >
                                                {item.done ? (
                                                    <><span>Completed</span> <span className="text-lg leading-none">✓</span></>
                                                ) : (
                                                    'Mark as Done'
                                                )}
                                            </button>
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'quick-notes' && (
                        <motion.div
                            key="quick-notes"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="h-[80vh] flex flex-col md:flex-row gap-6 pt-6"
                        >
                            {/* Left Panel: Note List */}
                            <div className="w-full md:w-1/3 min-h-[400px] bg-[#111827]/80 backdrop-blur-xl border border-slate-700/50 rounded-[2rem] p-6 flex flex-col shadow-2xl relative overflow-hidden">
                                <div className="absolute top-[-50px] left-[-50px] w-32 h-32 bg-indigo-500/10 blur-[40px] rounded-full pointer-events-none" />
                                <div className="flex justify-between items-center mb-6 relative z-10">
                                    <h3 className="text-2xl font-bold text-white tracking-tight">Your Notes</h3>
                                    <button onClick={handleCreateNote} className="w-10 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center font-bold text-xl transition-all shadow-lg shadow-indigo-500/20 hover:scale-105">
                                        +
                                    </button>
                                </div>
                                <div className="flex-1 overflow-y-auto pr-2 space-y-3 relative z-10 nice-scrollbar">
                                    {notes.length === 0 ? (
                                        <div className="text-center text-slate-500 mt-10">No notes yet.<br />Click + to create one.</div>
                                    ) : (
                                        notes.map(note => (
                                            <div
                                                key={note.id}
                                                onClick={() => setActiveNoteId(note.id)}
                                                className={`p-4 rounded-2xl cursor-pointer transition-all border ${activeNoteId === note.id ? 'bg-indigo-500/20 border-indigo-500/50' : 'bg-white/5 border-transparent hover:bg-white/10'}`}
                                            >
                                                <div className="flex justify-between items-start mb-1">
                                                    <h4 className="font-bold text-white truncate pr-2">{note.title || 'Untitled'}</h4>
                                                    <button onClick={(e) => { e.stopPropagation(); handleDeleteNote(note.id); }} className="text-slate-500 hover:text-rose-400 font-bold px-2">×</button>
                                                </div>
                                                <p className="text-xs text-slate-400 mb-2 truncate">{note.content || '...'}</p>
                                                <span className="text-[10px] uppercase font-bold text-indigo-300">{note.date}</span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>

                            {/* Right Panel: Active Note Editor */}
                            <div className="flex-1 bg-[#1E293B]/60 backdrop-blur-md border border-slate-700/50 rounded-[2rem] shadow-xl p-8 flex flex-col relative overflow-hidden">
                                {activeNoteId ? (
                                    <>
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 blur-[80px] rounded-full pointer-events-none -z-10" />
                                        <div className="flex flex-col md:flex-row md:justify-between items-start md:items-end gap-4 mb-6 relative z-10">
                                            <input
                                                type="text"
                                                className="bg-transparent text-3xl font-bold text-white focus:outline-none placeholder-slate-600 w-full md:w-3/4 max-w-full truncate"
                                                placeholder="Note Title..."
                                                value={notes.find(n => n.id === activeNoteId)?.title || ''}
                                                onChange={(e) => handleUpdateNote(activeNoteId, 'title', e.target.value)}
                                            />
                                            <div className="flex gap-2">
                                                <button onClick={() => exportToTxt(notes.find(n => n.id === activeNoteId)!)} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-semibold transition-colors border border-slate-600">
                                                    TXT
                                                </button>
                                                <button onClick={() => exportToPdf(notes.find(n => n.id === activeNoteId)!)} className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-90 text-white rounded-xl text-sm font-semibold transition-all shadow-lg shadow-indigo-500/20">
                                                    PDF
                                                </button>
                                            </div>
                                        </div>
                                        <textarea
                                            className="flex-1 min-h-[300px] w-full bg-black/20 border border-slate-700/50 rounded-2xl p-6 text-slate-200 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all font-sans resize-none relative z-10 text-lg leading-relaxed"
                                            placeholder="Start typing your notes here..."
                                            value={notes.find(n => n.id === activeNoteId)?.content || ''}
                                            onChange={(e) => handleUpdateNote(activeNoteId, 'content', e.target.value)}
                                        />
                                        <p className="text-xs text-slate-500 mt-4 text-center font-medium">All changes are auto-saved locally.</p>
                                    </>
                                ) : (
                                    <div className="flex-1 flex flex-col items-center justify-center text-center opacity-50 relative z-10 min-h-[400px]">
                                        <span className="text-5xl mb-4">📓</span>
                                        <h3 className="text-2xl font-bold text-white mb-2">Select a Note</h3>
                                        <p className="text-slate-400">Choose a note from the sidebar or explicitly create a new one to start writing.</p>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'analytics' && (
                        <motion.div
                            key="analytics"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="space-y-8 max-w-5xl mx-auto pt-6"
                        >
                            <header className="mb-10">
                                <h2 className="text-4xl font-bold mb-3 text-white tracking-tight">Focus Analytics</h2>
                                <p className="text-slate-400 text-lg">Your productivity trends over the last 7 days.</p>
                            </header>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                                {[
                                    { label: "Total Focus Time", value: "14h 25m", trend: "+2.5h this week" },
                                    { label: "Current Streak", value: "5 Days", trend: "Personal Best: 12" },
                                    { label: "Avg Session", value: "42 mins", trend: "Optimal zone" }
                                ].map((stat, i) => (
                                    <div key={i} className="bg-[#1E293B]/60 backdrop-blur-md border border-slate-700/50 p-6 rounded-3xl flex flex-col justify-center relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-[40px] rounded-full pointer-events-none" />
                                        <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">{stat.label}</p>
                                        <h4 className="text-4xl font-black text-white mb-2">{stat.value}</h4>
                                        <p className="text-xs font-semibold text-emerald-400">{stat.trend}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Mock Bar Chart */}
                            <div className="bg-[#1E293B]/60 backdrop-blur-md border border-slate-700/50 p-8 rounded-3xl w-full">
                                <h3 className="text-lg font-bold text-white mb-8">Focus Hours (Past Week)</h3>
                                <div className="flex items-end justify-between h-48 gap-2">
                                    {[
                                        { day: 'Mon', height: '40%' },
                                        { day: 'Tue', height: '60%' },
                                        { day: 'Wed', height: '30%' },
                                        { day: 'Thu', height: '80%' },
                                        { day: 'Fri', height: '100%' },
                                        { day: 'Sat', height: '20%' },
                                        { day: 'Sun', height: '50%' },
                                    ].map((bar, i) => (
                                        <div key={i} className="flex flex-col items-center flex-1 gap-3 group">
                                            <div className="w-full bg-slate-800 rounded-t-lg relative flex-1 flex items-end">
                                                <motion.div
                                                    initial={{ height: 0 }}
                                                    animate={{ height: bar.height }}
                                                    transition={{ duration: 1, delay: i * 0.1 }}
                                                    className={`w-full rounded-t-lg bg-gradient-to-t ${i === 4 ? 'from-indigo-600 to-purple-400' : 'from-slate-600 to-slate-500 group-hover:from-indigo-600/50 group-hover:to-purple-500/50'} relative group-hover:opacity-100 transition-colors`}
                                                >
                                                    <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-white text-black text-xs font-bold px-2 py-1 rounded transition-opacity">
                                                        {bar.height}
                                                    </div>
                                                </motion.div>
                                            </div>
                                            <span className="text-xs font-bold text-slate-500">{bar.day}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'ai-planner' && (
                        <motion.div
                            key="ai-planner"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="space-y-8 max-w-4xl mx-auto pt-6"
                        >
                            <header className="text-center mb-10">
                                <div className="inline-flex items-center justify-center p-3.5 rounded-2xl bg-indigo-500/10 mb-5 border border-indigo-500/20 shadow-inner">
                                    <span className="text-3xl">✨</span>
                                </div>
                                <h2 className="text-4xl font-black mb-4 bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400 tracking-tight">AI Study Director</h2>
                                <p className="text-slate-400 text-lg max-w-2xl mx-auto font-medium">Paste your syllabus or express your current state below, and let the AI build an optimized, brain-friendly study rhythm instantly.</p>
                            </header>

                            <div className="bg-[#1E293B]/60 backdrop-blur-2xl border border-indigo-500/20 p-8 rounded-[2rem] shadow-2xl relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 blur-[80px] rounded-full pointer-events-none" />

                                <h3 className="text-lg font-bold mb-4 text-white">How are you feeling right now?</h3>
                                <div className="flex flex-wrap gap-3 mb-8">
                                    {['Focused 🎯', 'Tired ☕', 'Stressed 😫', 'Motivated 🚀'].map(mood => (
                                        <button key={mood} className="px-5 py-3 rounded-xl bg-black/20 hover:bg-indigo-500/20 border border-slate-700/50 hover:border-indigo-500/50 transition-all text-sm font-semibold tracking-wide text-slate-300 hover:text-white hover:scale-105">
                                            {mood}
                                        </button>
                                    ))}
                                </div>

                                <textarea
                                    className="w-full bg-black/40 border border-slate-700/50 rounded-2xl p-6 mb-6 text-slate-200 focus:outline-none focus:border-indigo-500/80 focus:ring-4 focus:ring-indigo-500/10 transition-all font-sans placeholder:text-slate-600 text-lg resize-none relative z-10"
                                    placeholder="E.g. I have a massive math exam on Friday and I haven't studied integrals yet. I feel overwhelmed..."
                                    rows={4}
                                ></textarea>

                                <div className="flex justify-end relative z-10">
                                    <button className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl font-bold text-white shadow-lg shadow-indigo-500/30 transition-all hover:-translate-y-1 hover:shadow-indigo-500/50 flex items-center gap-2">
                                        <span>Generate Smart Schedule</span>
                                        <span className="text-xl">✨</span>
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'gpa' && (
                        <motion.div
                            key="gpa"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="flex flex-col items-center justify-center h-[60vh] text-center"
                        >
                            <div className="w-24 h-24 mb-6 rounded-full bg-[#1E293B] shadow-inner flex items-center justify-center border border-slate-700/50 relative">
                                <div className="absolute inset-0 border-2 border-indigo-500/20 rounded-full animate-ping" />
                                <span className="text-4xl opacity-50 relative z-10">🚧</span>
                            </div>
                            <h2 className="text-3xl font-bold text-white mb-3">Module in Development</h2>
                            <p className="text-slate-400 max-w-md font-medium text-lg leading-relaxed">The GPA Calculator is currently being crafted.</p>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
        </div>
    );
};

const rootId = document.getElementById('root');
if (rootId) {
    const root = createRoot(rootId);
    root.render(<Dashboard />);
}
