import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, AnimatePresence } from 'framer-motion';
import '../styles/index.css';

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

const Dashboard = () => {
    const [activeTab, setActiveTab] = useState('assignments');
    const [assignments, setAssignments] = useState<Assignment[]>(initialAssignments);
    const [isAddingTask, setIsAddingTask] = useState(false);
    const [newTask, setNewTask] = useState({ title: '', subject: '', date: '', type: 'Study', color: 'indigo' });

    const tabs = [
        { id: 'assignments', label: '📖 Assignments', desc: 'Track deadlines and coursework' },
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
                                            <p className="text-slate-400 text-sm font-medium mb-10">{item.subjec