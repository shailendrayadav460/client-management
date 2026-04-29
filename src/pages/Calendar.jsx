import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Card } from '../components/ui/Card';
import { ChevronLeft, ChevronRight, Clock, MapPin, Plus, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';
import { AddRequestModal } from '../components/calendar/AddRequestModal';
import { AddTaskModal } from '../components/tasks/AddTaskModal';
import { ToastContainer, useToast } from '../components/ui/Toast';

import {
    fetchTaskCalendar,
    createTask,
    selectTasks,
    selectTaskLoading,
} from '../store/slices/taskSlice';
import taskService from '../services/taskService';
import { selectMappedUsers } from '../store/slices/userSlice';
import { toDateKey } from '../services/taskService';

// ─── Priority → left-border colour ────────────────────────────────────────────
const PRIORITY_BORDER = {
    High: 'border-l-red-500',
    Medium: 'border-l-orange-400',
    Low: 'border-l-green-500',
};
const CATEGORY_BORDER = {
    Personal: 'border-l-purple-500',
    Health: 'border-l-green-500',
    Finance: 'border-l-amber-500',
    Business: 'border-l-primary-500',
    Goals: 'border-l-rose-500',
};
const REQ_TYPE_BADGE = {
    health: 'bg-green-50  text-green-700',
    goals: 'bg-rose-50   text-rose-700',
    work: 'bg-purple-50 text-purple-700',
    finance: 'bg-amber-50  text-amber-700',
    personal: 'bg-blue-50   text-blue-700',
};

// ─── Calendar helpers ──────────────────────────────────────────────────────────
const getDaysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
const getFirstDayOfMonth = (y, m) => new Date(y, m, 1).getDay();
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEK_DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

// ─── Static demo events ────────────────────────────────────────────────────────
const DEMO_EVENTS = [
    { id: 'd1', dateKey: '2023-10-24', title: 'Project Kickoff', time: '10:00 AM – 11:30 AM', type: 'Online', category: 'Business', participants: ['https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&q=80'] },
    { id: 'd2', dateKey: '2023-10-24', title: 'Lunch with Client', time: '1:00 PM – 2:00 PM', type: 'Cafe Coffee Day', category: 'Business', participants: ['https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=100&q=80'] },
    { id: 'd3', dateKey: '2023-10-25', title: 'Gym Session', time: '7:00 AM – 8:30 AM', type: 'Anytime Fitness', category: 'Health', participants: [] },
    { id: 'd4', dateKey: '2023-10-25', title: 'Review Portfolio', time: '2:00 PM – 3:00 PM', type: 'Advisor Call', category: 'Finance', participants: ['https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&q=80'] },
    { id: 'd5', dateKey: '2023-10-26', title: 'Team Sync', time: '4:00 PM – 5:00 PM', type: 'Conference Room', category: 'Business', participants: ['https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80'] },
    { id: 'd6', dateKey: '2023-10-28', title: 'Weekend Getaway', time: 'All Day', type: 'Request', category: 'Personal', participants: [] },
];

// ─── Component ─────────────────────────────────────────────────────────────────
export function Calendar() {
    const dispatch = useDispatch();

    // ── Redux state ────────────────────────────────────────────────────────────
    const tasks = useSelector(selectTasks);
    const taskLoading = useSelector(selectTaskLoading);
    const mappedUsers = useSelector(selectMappedUsers);

    const { toasts, removeToast, toast } = useToast();

    const [showRequestModal, setShowRequestModal] = useState(false);
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [taskSubmitting, setTaskSubmitting] = useState(false);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDateKey, setSelectedDateKey] = useState(toDateKey(new Date()));
    // Events loaded from POST /api/v1/events (GET same endpoint)
    const [apiEvents, setApiEvents] = useState([]);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);

    const calendarGrid = [];
    for (let i = 0; i < firstDay; i++) calendarGrid.push(null);
    for (let i = 1; i <= daysInMonth; i++) calendarGrid.push(i);

    // Fetch tasks on mount
    useEffect(() => {
        if (tasks.length === 0 && !taskLoading) {
            dispatch(fetchTaskCalendar());
        }
        loadEvents();
    }, [dispatch]); // eslint-disable-line

    const loadEvents = async () => {
        try {
            const data = await taskService.getEvents();
            // API may return array or { data: [...] }
            const list = Array.isArray(data) ? data : (data?.data ?? []);
            setApiEvents(list);
        } catch {
            // silent — don't block the calendar
        }
    };

    // ── Convert API tasks → calendar event shape ───────────────────────────────
    const taskEvents = tasks.map(t => {
        const assignedUser = mappedUsers.find(u => String(u.id) === String(t.assign_to));
        return {
            id: `task-${t.id}`,
            dateKey: toDateKey(t.start_time) || '',
            title: t.title,
            time: t.start_time
                ? new Date(t.start_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                : 'All Day',
            type: t.req_type || 'task',
            category: t.category || t.req_type,
            priority: t.priority,
            req_type: t.req_type,
            assignedTo: assignedUser?.name ?? t.assign_to ?? null,
            participants: [],
            isApiTask: true,
        };
    });

    // Convert API events → calendar shape
    const apiEventsMapped = apiEvents.map(ev => ({
        id: `ev-${ev.id}`,
        dateKey: toDateKey(ev.start_time) || '',
        title: ev.title,
        time: ev.start_time
            ? new Date(ev.start_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
            : 'All Day',
        type: ev.req_type || 'Request',
        category: ev.req_type ?? 'Personal',
        location: ev.location,
        participants: ev.participants ?? [],
        isApiEvent: true,
    }));

    const allEvents = [...apiEventsMapped, ...taskEvents];
    const filteredEvents = allEvents.filter(e => e.dateKey === selectedDateKey);

    // ── Handlers ───────────────────────────────────────────────────────────────
    // Called by AddRequestModal after successful API creation
    const handleRequestCreated = () => {
        setShowRequestModal(false);
        loadEvents();
        toast.success('Request submitted successfully! 🎉');
    };

    const handleCreateTask = async (formData) => {
        setTaskSubmitting(true);
        const enriched = { ...formData, date: formData.date || selectedDateKey };
        const result = await dispatch(createTask(enriched));
        setTaskSubmitting(false);
        if (createTask.fulfilled.match(result)) {
            setShowTaskModal(false);
            toast.success('Task added to calendar! 🗓️');
        } else {
            toast.error(result.payload || 'Failed to create task.');
        }
    };

    const navigateMonth = (dir) => {
        const d = new Date(currentDate);
        d.setMonth(currentDate.getMonth() + dir);
        setCurrentDate(d);
    };

    const handleDateClick = (day) => {
        if (!day) return;
        const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        setSelectedDateKey(key);
    };

    const getBorderClass = (event) => {
        if (event.priority) return PRIORITY_BORDER[event.priority] || 'border-l-gray-300';
        return CATEGORY_BORDER[event.category] || 'border-l-primary-500';
    };

    // ─────────────────────────────────────────────────────────────────────────
    return (
        <div className="pb-28 pt-safe-top min-h-screen bg-gradient-to-b from-gray-50 to-white">

            {/* ── Header ─────────────────────────────────────────────────────── */}
            <div className="px-5 py-4 sticky top-0 bg-white/80 backdrop-blur-xl z-20 border-b border-gray-100/50 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                    <div>
                        <h1 className="text-xl font-extrabold text-gray-900 tracking-tight leading-none">Calendar</h1>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-1">Schedule & Tasks</p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setShowTaskModal(true)}
                            className="flex items-center gap-1.5 bg-primary-500 text-white pl-3 pr-4 py-2 rounded-full text-[10px] font-bold shadow-lg shadow-primary-500/20 hover:scale-105 transition-all active:scale-95"
                        >
                            <Plus size={14} />TASK
                        </button>
                        <button
                            onClick={() => setShowRequestModal(true)}
                            className="flex items-center gap-1.5 bg-gray-900 text-white pl-3 pr-4 py-2 rounded-full text-[10px] font-bold shadow-lg shadow-gray-900/10 hover:scale-105 transition-all active:scale-95"
                        >
                            <Plus size={14} />REQUEST
                        </button>
                    </div>
                </div>

                {/* Month Nav */}
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-base font-bold text-gray-900">
                        {MONTHS[month]} <span className="text-gray-400 font-medium">{year}</span>
                    </h2>
                    <div className="flex gap-1.5">
                        <button onClick={() => navigateMonth(-1)} className="w-7 h-7 flex items-center justify-center border border-gray-100 bg-white rounded-lg hover:bg-gray-50 text-gray-500 shadow-sm transition-all">
                            <ChevronLeft size={16} />
                        </button>
                        <button onClick={() => navigateMonth(1)} className="w-7 h-7 flex items-center justify-center border border-gray-100 bg-white rounded-lg hover:bg-gray-50 text-gray-500 shadow-sm transition-all">
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-y-2 mb-1 text-center">
                    {WEEK_DAYS.map(d => (
                        <span key={d} className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-2">{d}</span>
                    ))}
                    {calendarGrid.map((day, idx) => {
                        if (day === null) return <div key={`empty-${idx}`} />;
                        const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                        const hasEvent = allEvents.some(e => e.dateKey === key);
                        const isSel = selectedDateKey === key;
                        return (
                            <div key={key} className="flex flex-col items-center cursor-pointer" onClick={() => handleDateClick(day)}>
                                <button className={clsx(
                                    'w-8 h-8 rounded-full flex items-center justify-center text-xs transition-all z-10',
                                    isSel ? 'bg-primary-500 text-white font-bold shadow-md shadow-primary-500/25 scale-110'
                                        : 'text-gray-600 hover:bg-gray-100 font-medium',
                                    !isSel && hasEvent && 'font-bold text-gray-900 bg-gray-50',
                                    !isSel && !hasEvent && 'text-gray-400',
                                )}>
                                    {day}
                                </button>
                                <div className="flex gap-0.5 mt-0.5 h-1">
                                    {hasEvent && <span className={clsx('w-1 h-1 rounded-full', isSel ? 'bg-white' : 'bg-primary-400')} />}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* ── Events for selected date ───────────────────────────────────── */}
            <div className="px-5 py-5 animate-in fade-in slide-in-from-bottom-2 duration-300 min-h-[200px]" key={selectedDateKey}>
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs font-bold text-gray-900 uppercase tracking-widest opacity-60">
                        {new Date(selectedDateKey + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </h3>
                    {filteredEvents.length > 0 && (
                        <span className="text-[10px] bg-white border border-gray-100 text-gray-400 px-2 py-0.5 rounded-full font-bold shadow-sm">
                            {filteredEvents.length} Active
                        </span>
                    )}
                </div>

                <div className="space-y-3">
                    {filteredEvents.length > 0 ? (
                        filteredEvents.map(event => (
                            <Card key={event.id} className={clsx(
                                'border-l-[3px] p-3.5 shadow-[0_2px_8px_rgb(0,0,0,0.04)] hover:shadow-md transition-all active:scale-[0.99] cursor-pointer bg-white border-0 ring-1 ring-gray-100',
                                getBorderClass(event)
                            )}>
                                <div className="flex justify-between items-start">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                                            <h4 className="font-bold text-sm text-gray-900 leading-tight">{event.title}</h4>
                                            {event.req_type && (
                                                <span className={clsx('text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wide', REQ_TYPE_BADGE[event.req_type] || 'bg-gray-100 text-gray-500')}>
                                                    {event.req_type}
                                                </span>
                                            )}
                                            {event.priority && (
                                                <span className={clsx('text-[9px] font-bold px-1.5 py-0.5 rounded-full',
                                                    event.priority === 'High' ? 'bg-red-50    text-red-600' :
                                                        event.priority === 'Medium' ? 'bg-orange-50 text-orange-600' :
                                                            'bg-green-50  text-green-600'
                                                )}>
                                                    {event.priority}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-3 mt-1">
                                            <div className="flex items-center gap-1 text-[10px] text-gray-500 font-medium bg-gray-50 px-1.5 py-0.5 rounded-md">
                                                <Clock size={10} className="text-gray-400" />{event.time}
                                            </div>
                                            <div className="flex items-center gap-1 text-[10px] text-gray-500 font-medium">
                                                <MapPin size={10} className="text-gray-400" />{event.type}
                                            </div>
                                        </div>
                                        {/* Show resolved assigned-to user name */}
                                        {event.assignedTo && (
                                            <div className="mt-1.5 text-[10px] text-indigo-600 font-bold">
                                                Assigned: {event.assignedTo}
                                            </div>
                                        )}
                                    </div>
                                    {event.participants?.length > 0 && (
                                        <div className="flex -space-x-2 ml-2">
                                            {event.participants.map((p, i) => (
                                                <img key={i} src={p} alt="Participant" className="w-6 h-6 rounded-full border-2 border-white bg-gray-100" />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </Card>
                        ))
                    ) : (
                        <div className="text-center py-10">
                            <div className="w-10 h-10 bg-white/50 rounded-full flex items-center justify-center mx-auto mb-2 text-primary-200">
                                <Sparkles size={18} />
                            </div>
                            <p className="text-gray-400 font-medium text-xs">No events for this day.</p>
                            <button onClick={() => setShowTaskModal(true)} className="text-primary-600 text-[10px] font-bold mt-2 hover:underline tracking-wide uppercase">
                                + Add Task
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <ToastContainer toasts={toasts} onRemove={removeToast} />

            {showRequestModal && <AddRequestModal onClose={() => setShowRequestModal(false)} onCreated={handleRequestCreated} />}
            {showTaskModal && (
                <AddTaskModal
                    onClose={() => setShowTaskModal(false)}
                    onSave={handleCreateTask}
                    loading={taskSubmitting}
                    mappedUsers={mappedUsers}
                />
            )}
        </div>
    );
}

export default Calendar;
