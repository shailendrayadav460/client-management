import React from 'react';
import { Calendar, CheckCircle2, Circle, AlertCircle, UserCircle, CheckSquare } from 'lucide-react';
import { Card } from '../ui/Card';
import { cn } from '../../utils/cn';

const getCategoryStyles = (category) => {
    switch (category) {
        case 'Business': return 'text-purple-600 bg-purple-50 border-purple-100';
        case 'Personal': return 'text-blue-600 bg-blue-50 border-blue-100';
        case 'Health': return 'text-green-600 bg-green-50 border-green-100';
        case 'Finance': return 'text-amber-600 bg-amber-50 border-amber-100';
        case 'Goals': return 'text-rose-600 bg-rose-50 border-rose-100';
        default: return 'text-gray-600 bg-gray-50 border-gray-100';
    }
};

/**
 * @param {{ task: object, onClick: function, isActive: boolean }} props
 */
export function TaskCard({ task, onClick, isActive = false }) {
    const isCompleted = task.status === 'Completed';

    return (
        <Card
            onClick={onClick}
            className={cn(
                'group flex flex-col gap-2.5 p-3.5 border shadow-sm hover:shadow-md transition-all duration-300 hover:translate-y-[-1px] cursor-pointer relative overflow-hidden bg-white/80 backdrop-blur-sm',
                isCompleted && 'opacity-75 bg-gray-50/50',
                // Subtle active indicator that fits the original design
                isActive
                    ? 'border-primary-300 ring-1 ring-primary-200/60 shadow-md'
                    : 'border-gray-100/80',
            )}
        >
            <div className="flex items-start gap-3">
                {/* Checkbox */}
                <button
                    className={cn(
                        'mt-0.5 transition-all duration-300 shrink-0',
                        isCompleted ? 'text-green-500' : 'text-gray-300 group-hover:text-primary-400'
                    )}
                    onClick={(e) => e.stopPropagation()}
                >
                    {isCompleted
                        ? <CheckCircle2 size={20} className="fill-green-50" />
                        : <Circle size={20} strokeWidth={2} />}
                </button>

                <div className="flex-1 min-w-0">
                    {/* Header: Category & Priority */}
                    <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                            <span className={cn(
                                'px-2 py-0.5 rounded-[6px] text-[10px] font-bold uppercase tracking-wider border',
                                getCategoryStyles(task.category)
                            )}>
                                {task.category}
                            </span>
                            {task.priority === 'High' && !isCompleted && (
                                <span className="flex items-center gap-0.5 text-[9px] font-bold text-red-500 bg-red-50 px-1.5 py-0.5 rounded-full">
                                    <AlertCircle size={10} strokeWidth={3} />
                                    HIGH
                                </span>
                            )}
                        </div>
                        {task.dueData && (
                            <span className={cn(
                                'text-[10px] font-medium flex items-center gap-1',
                                task.dueData === 'Today' ? 'text-orange-500 font-bold' : 'text-gray-400'
                            )}>
                                {task.dueData}
                            </span>
                        )}
                    </div>

                    {/* Title & Desc */}
                    <h3 className={cn(
                        'font-bold text-[15px] text-gray-900 leading-tight truncate pr-2',
                        isCompleted && 'line-through text-gray-400 decoration-gray-300'
                    )}>
                        {task.title}
                    </h3>

                    {task.description && (
                        <p className="text-gray-500 text-[11px] mt-0.5 line-clamp-1 leading-relaxed font-medium">
                            {task.description}
                        </p>
                    )}

                    {/* Footer: Assigned user + Checklist */}
                    <div className="flex items-center justify-between mt-2.5">
                        {task.assignedByName ? (
                            <div className="flex items-center gap-1.5 bg-indigo-50/80 px-2 py-1 rounded-md border border-indigo-100/50">
                                <UserCircle size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-bold text-indigo-700 tracking-wide truncate max-w-[90px]">
                                    {task.assignedByName.toUpperCase()}
                                </span>
                            </div>
                        ) : task.assignedBy === 'Advisor' ? (
                            <div className="flex items-center gap-1.5 bg-indigo-50/80 px-2 py-1 rounded-md border border-indigo-100/50">
                                <UserCircle size={12} className="text-indigo-600" />
                                <span className="text-[9px] font-bold text-indigo-700 tracking-wide">ADVISOR ASSIGNED</span>
                            </div>
                        ) : (
                            <div />
                        )}

                        {task.checklist && task.checklist.length > 0 && (
                            <div className="flex items-center gap-1.5 text-[10px] font-medium text-gray-400 bg-gray-50 px-2 py-1 rounded-md">
                                <CheckSquare size={12} className={cn(
                                    task.checklist.every(i => i.completed) ? 'text-green-500' : 'text-gray-400'
                                )} />
                                <span>
                                    {task.checklist.filter(i => i.completed).length}/{task.checklist.length}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Card>
    );
}

export default TaskCard;
