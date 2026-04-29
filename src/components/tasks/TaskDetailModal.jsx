import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { X, Calendar, Clock, UserCircle, CheckSquare, Square, Plus, ChevronLeft } from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../utils/cn';
import {
    closeTaskModal,
    selectIsTaskModalOpen,
    selectActiveTaskResolved,
} from '../../store/slices/taskSlice';

/**
 * TaskDetailModal
 *
 * Identical visual design as the original TaskDetail panel.
 * Reads ALL data from Redux — no props required.
 * Opens / closes via isTaskModalOpen in Redux.
 */
export function TaskDetailModal() {
    const dispatch = useDispatch();
    const isOpen = useSelector(selectIsTaskModalOpen);
    const task = useSelector(selectActiveTaskResolved);

    // Local checklist state (mirrors the original TaskDetail behaviour)
    const [checklist, setChecklist] = useState([]);
    const [newItemText, setNewItemText] = useState('');

    // Sync checklist when the active task changes
    useEffect(() => {
        setChecklist(task?.checklist || []);
        setNewItemText('');
    }, [task?.id]);

    if (!isOpen || !task) return null;

    const toggleItem = (id) => {
        setChecklist(checklist.map(item =>
            item.id === id ? { ...item, completed: !item.completed } : item
        ));
    };

    const addItem = () => {
        if (!newItemText.trim()) return;
        setChecklist([...checklist, { id: Date.now(), text: newItemText, completed: false }]);
        setNewItemText('');
    };

    const completedCount = checklist.filter(i => i.completed).length;
    const progress = checklist.length > 0 ? (completedCount / checklist.length) * 100 : 0;

    // Resolve "assigned by" display: prefer the real name from Redux mapping
    const advisorName = task.assignedByName || 'Dr. Sarah Wilson';
    const showAdvisor = task.assignedBy === 'Advisor' || task.assignedToName;

    return (
        /* ── Exact same layout / classes as the original TaskDetail ── */
        <div className="fixed inset-0 z-[60] bg-white sm:max-w-md sm:ml-auto w-full h-full flex flex-col animate-in slide-in-from-right duration-300 shadow-2xl">

            {/* Nav Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-white/80 backdrop-blur-md sticky top-0 z-20">
                <button
                    onClick={() => dispatch(closeTaskModal())}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-600"
                >
                    <ChevronLeft size={24} />
                </button>
                <span className="font-bold text-gray-900">Task Details</span>
                <button className="p-2 text-primary-500 font-semibold text-sm">Edit</button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">

                {/* Advisor / Assigned-by Context */}
                {showAdvisor && (
                    <div className="flex items-center gap-4 bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100">
                        <div className="relative">
                            <div className="w-12 h-12 bg-indigo-200 rounded-full flex items-center justify-center text-indigo-600 font-bold text-lg">
                                {advisorName ? advisorName.charAt(0).toUpperCase() : 'AD'}
                            </div>
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-0.5">
                                Assigned by Navigator
                            </p>
                            {/* Show resolved name or assignedToName from Redux */}
                            <p className="font-semibold text-gray-900">
                                {task.assignedByName || task.assignedToName || advisorName}
                            </p>
                        </div>
                    </div>
                )}

                {/* Main Info */}
                <div className="space-y-4">
                    <div className="space-y-2">
                        <span className={cn(
                            'px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border inline-block',
                            task.category === 'Business' ? 'bg-purple-50 text-purple-600 border-purple-100' :
                                task.category === 'Health' ? 'bg-green-50  text-green-600  border-green-100' :
                                    task.category === 'Finance' ? 'bg-amber-50  text-amber-600  border-amber-100' :
                                        task.category === 'Goals' ? 'bg-rose-50   text-rose-600   border-rose-100' :
                                            task.category === 'Personal' ? 'bg-blue-50   text-blue-600   border-blue-100' :
                                                'bg-gray-100  text-gray-600'
                        )}>
                            {task.category || task.req_type || 'Task'}
                        </span>
                        <h1 className="text-3xl font-extrabold text-gray-900 leading-tight">{task.title}</h1>
                    </div>

                    <div className="flex items-center gap-6 text-sm text-gray-500 font-medium">
                        <div className="flex items-center gap-2">
                            <Calendar size={18} className="text-gray-400" />
                            <span>{task.dueData || (task.start_time
                                ? new Date(task.start_time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                                : 'No Date')}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Clock size={18} className="text-gray-400" />
                            <span>{task.start_time
                                ? new Date(task.start_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                                : '10:00 AM'}</span>
                        </div>
                    </div>

                    {/* Assigned To row — shows resolved name from mappedUsers */}
                    {task.assignedToName && (
                        <div className="flex items-center gap-2">
                            <UserCircle size={18} className="text-indigo-400" />
                            <span className="text-sm font-semibold text-indigo-700">
                                {task.assignedToName}
                            </span>
                        </div>
                    )}

                    <p className="text-gray-600 leading-relaxed text-base border-l-2 border-primary-200 pl-4 py-1">
                        {task.description || 'No description provided for this task.'}
                    </p>
                </div>

                <hr className="border-gray-100" />

                {/* Checklist Section */}
                <div className="space-y-4">
                    <div className="flex justify-between items-end">
                        <h3 className="font-bold text-gray-900 text-lg">Checklist</h3>
                        <span className="text-xs text-gray-500 font-medium">
                            {completedCount}/{checklist.length} Completed
                        </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-green-500 rounded-full transition-all duration-500 ease-out"
                            style={{ width: `${progress}%` }}
                        />
                    </div>

                    <div className="space-y-3 pt-2">
                        {checklist.map((item) => (
                            <div
                                key={item.id}
                                onClick={() => toggleItem(item.id)}
                                className={cn(
                                    'flex items-center gap-3 p-3 rounded-xl border transition-all duration-300 cursor-pointer active:scale-[0.98]',
                                    item.completed
                                        ? 'bg-gray-50 border-gray-100'
                                        : 'bg-white border-gray-200 hover:border-gray-300 hover:shadow-sm'
                                )}
                            >
                                <div className={cn('transition-colors duration-300', item.completed ? 'text-green-500' : 'text-gray-300')}>
                                    {item.completed ? <CheckSquare size={24} /> : <Square size={24} />}
                                </div>
                                <span className={cn(
                                    'flex-1 font-medium transition-all duration-300',
                                    item.completed ? 'text-gray-400 line-through' : 'text-gray-900'
                                )}>
                                    {item.text}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Add Item Input */}
                    <div className="relative group">
                        <input
                            type="text"
                            placeholder="Add a new item..."
                            value={newItemText}
                            onChange={(e) => setNewItemText(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && addItem()}
                            className="w-full pl-4 pr-12 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-primary-500/20 text-sm placeholder:text-gray-400"
                        />
                        <button
                            onClick={addItem}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-white shadow-sm rounded-lg text-primary-500 hover:bg-primary-50 transition-colors"
                        >
                            <Plus size={18} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Bottom Actions */}
            <div className="p-4 border-t border-gray-100 bg-white safe-bottom">
                <Button className="w-full h-14 text-lg shadow-lg shadow-green-500/20 bg-green-600 hover:bg-green-700">
                    Mark as Completed
                </Button>
            </div>
        </div>
    );
}

export default TaskDetailModal;
