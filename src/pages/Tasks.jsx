import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Plus } from 'lucide-react';

import {
    fetchTaskCalendar,
    createTask,
    setActiveTask,
    openTaskModal,
    selectTasks,
    selectTaskLoading,
    selectTaskError,
    selectActiveTaskId,
} from '../store/slices/taskSlice';
import { selectMappedUsers } from '../store/slices/userSlice';

import { TaskCard } from '../components/tasks/TaskCard';
import { CategoryFilter } from '../components/tasks/CategoryFilter';
import { AddTaskModal } from '../components/tasks/AddTaskModal';
import { TaskDetailModal } from '../components/tasks/TaskDetailModal';
import { ToastContainer, useToast } from '../components/ui/Toast';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const REQ_TYPE_TO_CATEGORY = {
    work: 'Business',
    personal: 'Personal',
    health: 'Health',
    finance: 'Finance',
    goals: 'Goals',
};

function normaliseTask(apiTask, mappedUsers) {
    const isCompleted =
        apiTask.status === 1 ||
        apiTask.status === '1' ||
        apiTask.status === 'Completed';

    const assignedUser = mappedUsers.find(u => String(u.id) === String(apiTask.assign_to));

    return {
        ...apiTask,
        category: apiTask.category || REQ_TYPE_TO_CATEGORY[apiTask.req_type] || 'Business',
        status: isCompleted ? 'Completed' : 'Pending',
        priority: apiTask.priority || 'Medium',
        assignedBy: apiTask.assign_to ? 'Advisor' : 'Me',
        assignedByName: assignedUser?.name ?? null,
        dueData: apiTask.start_time
            ? new Date(apiTask.start_time).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
            : '',
        checklist: apiTask.checklist || [],
    };
}

// ─── Component ────────────────────────────────────────────────────────────────

export function Tasks() {
    const dispatch = useDispatch();

    const tasks = useSelector(selectTasks);
    const loading = useSelector(selectTaskLoading);
    const taskError = useSelector(selectTaskError);
    const activeTaskId = useSelector(selectActiveTaskId);
    const mappedUsers = useSelector(selectMappedUsers);

    const [filter, setFilter] = useState('All');
    const [showAddModal, setShowAddModal] = useState(false);

    const { toasts, removeToast, toast } = useToast();

    // Fetch tasks on mount
    useEffect(() => {
        dispatch(fetchTaskCalendar());
    }, [dispatch]);

    // ── Task click: store full task object + open modal ───────────────────────
    const handleTaskClick = (task) => {
        dispatch(setActiveTask(task));
        dispatch(openTaskModal());
    };

    // ── Create task ───────────────────────────────────────────────────────────
    const handleCreateTask = async (formData) => {
        const result = await dispatch(createTask(formData));
        if (createTask.fulfilled.match(result)) {
            setShowAddModal(false);
            toast.success('Task created successfully! 🎉');
        } else {
            toast.error(result.payload || 'Failed to create task.');
        }
    };

    // ── Normalise + filter ────────────────────────────────────────────────────
    const normalisedTasks = tasks.map(t => normaliseTask(t, mappedUsers));
    const filteredTasks = filter === 'All'
        ? normalisedTasks
        : normalisedTasks.filter(t => t.category === filter);

    // ─────────────────────────────────────────────────────────────────────────
    return (
        <div className="pb-28 pt-safe-top min-h-screen bg-gray-50">

            {/* Sticky header */}
            <div className="sticky top-0 bg-white/90 backdrop-blur-xl z-20 pt-4 pb-2 border-b border-gray-100/50">
                <div className="px-6 flex items-center justify-between mb-2">
                    <CategoryFilter activeCategory={filter} onSelectCategory={setFilter} />
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-primary-50 text-primary-600 hover:bg-primary-100 transition-colors"
                    >
                        <Plus size={18} />
                    </button>
                </div>
            </div>

            {/* Loading */}
            {loading && (
                <div className="flex justify-center pt-16">
                    <div className="w-8 h-8 border-2 border-primary-200 border-t-primary-500 rounded-full animate-spin" />
                </div>
            )}

            {/* Error */}
            {taskError && !loading && (
                <div className="mx-6 mt-6 p-4 bg-red-50 border border-red-200 rounded-2xl text-sm text-red-700 font-medium">
                    {taskError}
                </div>
            )}

            {/* Task list */}
            {!loading && (
                <div className="px-6 space-y-4 pt-6">
                    {filteredTasks.map(task => (
                        <TaskCard
                            key={task.id}
                            task={task}
                            isActive={activeTaskId === task.id}
                            onClick={() => handleTaskClick(task)}
                        />
                    ))}

                    {filteredTasks.length === 0 && (
                        <div className="text-center text-gray-400 py-16">
                            <p className="font-medium">No tasks found in this category.</p>
                            <button
                                onClick={() => setShowAddModal(true)}
                                className="mt-3 text-primary-600 text-sm font-bold hover:underline"
                            >
                                + Add one now
                            </button>
                        </div>
                    )}
                    <div className="h-20" />
                </div>
            )}

            {/* FAB */}
            <button
                onClick={() => setShowAddModal(true)}
                className="fixed bottom-24 right-6 w-16 h-16 bg-primary-500 text-white rounded-full shadow-2xl shadow-primary-500/40 flex items-center justify-center transition-transform hover:scale-110 active:scale-95 z-40 group"
            >
                <Plus size={32} className="group-hover:rotate-90 transition-transform duration-300" />
            </button>

            {/* Toast */}
            <ToastContainer toasts={toasts} onRemove={removeToast} />

            {/* Add Task Modal */}
            {showAddModal && (
                <AddTaskModal
                    onClose={() => setShowAddModal(false)}
                    onSave={handleCreateTask}
                    loading={loading}
                    mappedUsers={mappedUsers}
                />
            )}

            {/* Task Detail Modal — reads all state from Redux, no props needed */}
            <TaskDetailModal />
        </div>
    );
}

export default Tasks;
