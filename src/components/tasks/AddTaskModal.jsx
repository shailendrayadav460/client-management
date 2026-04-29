import React, { useState } from 'react';
import { X, Calendar, Save } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { cn } from '../../utils/cn';
import { CATEGORY_TO_REQ_TYPE, toISODateTime } from '../../services/taskService';

// ─── Field Validation ──────────────────────────────────────────────────────────
function validate(taskData) {
    const errors = {};
    if (!taskData.title.trim()) errors.title = 'Title is required.';
    if (!taskData.date) errors.date = 'Due date is required.';
    return errors;
}

// ─── Priority badge colours ────────────────────────────────────────────────────
const PRIORITY_STYLES = {
    High: 'bg-red-50    text-red-600    border-red-200',
    Medium: 'bg-orange-50 text-orange-600 border-orange-200',
    Low: 'bg-green-50  text-green-600  border-green-200',
};

const CATEGORIES = ['Business', 'Personal', 'Health', 'Finance', 'Goals'];

// ─── Component ────────────────────────────────────────────────────────────────
/**
 * @param {{ onClose: fn, onSave: fn, loading: bool, mappedUsers: {id:string,name:string}[] }} props
 */
export function AddTaskModal({ onClose, onSave, loading, mappedUsers = [] }) {

    const [taskData, setTaskData] = useState({
        title: '',
        description: '',
        category: 'Business',
        priority: 'Medium',
        date: new Date().toISOString().split('T')[0],
        assigned_to: '',
        status: 'Pending',
    });
    const [errors, setErrors] = useState({});

    // ── Save handler ──────────────────────────────────────────────────────────
    const handleSave = () => {
        const validationErrors = validate(taskData);
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }
        setErrors({});
        // Pass the form data up — TaskContext / Tasks.jsx will build the API payload
        onSave(taskData);
    };

    const set = (key, value) => {
        setTaskData(prev => ({ ...prev, [key]: value }));
        if (errors[key]) setErrors(prev => ({ ...prev, [key]: undefined }));
    };

    // ── Quick dates ───────────────────────────────────────────────────────────
    const setQuickDate = (daysFromNow) => {
        const d = new Date();
        d.setDate(d.getDate() + daysFromNow);
        set('date', d.toISOString().split('T')[0]);
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-10 duration-300 flex flex-col max-h-[90vh]">

                {/* ── Header ──────────────────────────────────────────────────── */}
                <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50 shrink-0">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Create New Task</h2>
                        <p className="text-sm text-gray-500">Type manually or use AI voice assistant</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* ── Scrollable Body ──────────────────────────────────────────── */}
                <div className="p-6 space-y-5 overflow-y-auto flex-1">



                    {/* ── Title ─────────────────────────────────────────────── */}
                    <div className="space-y-1">
                        <Input
                            label="Task Title *"
                            placeholder="e.g., Pay electricity bill"
                            value={taskData.title}
                            onChange={(e) => set('title', e.target.value)}
                            className={cn(errors.title && 'border-red-400 focus:border-red-500')}
                        />
                        {errors.title && <p className="text-xs text-red-500 ml-1 mt-1">{errors.title}</p>}
                    </div>

                    {/* ── Category ──────────────────────────────────────────── */}
                    <div className="space-y-1.5">
                        <label className="text-sm font-medium text-gray-700 ml-1">Category <span className="text-gray-400 font-normal text-xs">(req_type)</span></label>
                        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                            {CATEGORIES.map(cat => (
                                <button
                                    key={cat}
                                    type="button"
                                    onClick={() => set('category', cat)}
                                    className={cn(
                                        'px-4 py-2 rounded-xl text-sm font-semibold border transition-all shrink-0',
                                        taskData.category === cat
                                            ? 'bg-gray-900 text-white border-gray-900'
                                            : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'
                                    )}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                        <p className="text-[10px] text-gray-400 ml-1">Maps to: <code className="bg-gray-100 px-1 rounded">{CATEGORY_TO_REQ_TYPE[taskData.category] || 'work'}</code></p>
                    </div>

                    {/* ── Priority + Date ───────────────────────────────────── */}
                    <div className="grid grid-cols-2 gap-4">
                        {/* Priority */}
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-gray-700 ml-1">Priority</label>
                            <div className="flex flex-col gap-1.5">
                                {['High', 'Medium', 'Low'].map(p => (
                                    <button
                                        key={p}
                                        type="button"
                                        onClick={() => set('priority', p)}
                                        className={cn(
                                            'px-3 py-1.5 rounded-xl text-xs font-bold border-2 transition-all text-left flex items-center gap-2',
                                            taskData.priority === p
                                                ? PRIORITY_STYLES[p] + ' border-current'
                                                : 'bg-white text-gray-400 border-gray-100 hover:border-gray-200'
                                        )}
                                    >
                                        <span className={cn('w-2 h-2 rounded-full shrink-0', p === 'High' ? 'bg-red-500' : p === 'Medium' ? 'bg-orange-400' : 'bg-green-500')} />
                                        {p}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Due Date + quick chips */}
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-gray-700 ml-1">Due Date *</label>
                            <div className="relative group cursor-pointer">
                                <input
                                    type="date"
                                    className="absolute inset-0 opacity-0 z-10 w-full h-full cursor-pointer"
                                    value={taskData.date}
                                    onChange={(e) => set('date', e.target.value)}
                                />
                                <div className={cn(
                                    'w-full h-[52px] rounded-xl border bg-white flex items-center p-1.5 transition-all group-hover:border-primary-300',
                                    errors.date ? 'border-red-400' : 'border-gray-200'
                                )}>
                                    <div className="h-full aspect-square bg-gray-50 rounded-lg border border-gray-100 flex flex-col items-center justify-center text-xs overflow-hidden shrink-0 shadow-sm">
                                        <div className="w-full bg-red-500 h-2.5" />
                                        <div className="flex-1 flex items-center justify-center font-bold text-gray-800 text-lg">
                                            {taskData.date ? new Date(taskData.date).getDate() : <Calendar size={18} className="text-gray-400" />}
                                        </div>
                                    </div>
                                    <div className="ml-3 flex flex-col justify-center">
                                        <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
                                            {taskData.date ? new Date(taskData.date).toLocaleString('default', { month: 'short' }).toUpperCase() : 'SELECT'}
                                        </span>
                                        <span className="text-sm font-bold text-gray-900 leading-none mt-0.5">
                                            {taskData.date ? new Date(taskData.date).toLocaleString('default', { weekday: 'short' }) : 'Date'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            {errors.date && <p className="text-xs text-red-500 ml-1">{errors.date}</p>}
                            <div className="flex gap-1 flex-wrap">
                                {[['Today', 0], ['Tomorrow', 1], ['Next Week', 7]].map(([label, days]) => (
                                    <button key={label} type="button" onClick={() => setQuickDate(days)}
                                        className="text-[11px] font-semibold bg-gray-50 text-gray-600 px-2.5 py-1 rounded-lg border border-gray-100 hover:bg-gray-100 transition-colors">
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* ── Description ───────────────────────────────────────── */}
                    <div className="space-y-1.5">
                        <label className="text-sm font-medium text-gray-700 ml-1">Description <span className="text-gray-400 font-normal">(optional)</span></label>
                        <textarea
                            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900 focus:border-primary-500 min-h-[90px] resize-none text-sm"
                            placeholder="Add notes..."
                            value={taskData.description}
                            onChange={(e) => set('description', e.target.value)}
                        />
                    </div>

                    {/* ── Assign To + Status ────────────────────────────────── */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-gray-700 ml-1">
                                Assign To
                                {mappedUsers.length > 0 && (
                                    <span className="ml-1 text-[10px] text-gray-400 font-normal">({mappedUsers.length} users)</span>
                                )}
                            </label>

                            {mappedUsers.length > 0 ? (
                                <select
                                    className="w-full h-[52px] rounded-xl border border-gray-200 bg-gray-50 px-4 text-gray-900 focus:border-primary-500 appearance-auto text-sm"
                                    value={taskData.assigned_to}
                                    onChange={(e) => set('assigned_to', e.target.value)}
                                >
                                    <option value="">— Select user —</option>
                                    {mappedUsers.map(u => (
                                        <option key={u.id} value={u.id}>{u.name}</option>
                                    ))}
                                </select>
                            ) : (
                                // Fallback: free-text if mappings not loaded yet
                                <Input
                                    placeholder="User ID (e.g. 850)"
                                    value={taskData.assigned_to}
                                    onChange={(e) => set('assigned_to', e.target.value)}
                                />
                            )}
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-gray-700 ml-1">Status</label>
                            <select
                                className="w-full h-[52px] rounded-xl border border-gray-200 bg-gray-50 px-4 text-gray-900 focus:border-primary-500 appearance-auto text-sm"
                                value={taskData.status}
                                onChange={(e) => set('status', e.target.value)}
                            >
                                <option value="Pending">Pending</option>
                                <option value="Completed">Completed</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* ── Footer ──────────────────────────────────────────────────── */}
                <div className="p-6 border-t border-gray-100 bg-white shadow-[0_-4px_20px_rgb(0,0,0,0.05)] flex gap-4 shrink-0">
                    <Button variant="secondary" onClick={onClose} disabled={loading} className="flex-1 h-12">Cancel</Button>
                    <Button variant="primary" onClick={handleSave} disabled={loading} className="flex-1 h-12 shadow-primary-500/25">
                        {loading ? (
                            <div className="flex items-center justify-center gap-2">
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                <span>Creating...</span>
                            </div>
                        ) : (
                            <div className="flex items-center justify-center gap-2">
                                <Save className="w-5 h-5" />
                                <span>Save Task</span>
                            </div>
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default AddTaskModal;
