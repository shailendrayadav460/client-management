import React, { useState } from 'react';
import { X, Send, Loader2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { cn } from '../../utils/cn';
import taskService from '../../services/taskService';

// Map UI category label → API req_type value (matches Old Client)
const CATEGORY_TO_REQ_TYPE = {
    Business: 'work',
    Personal: 'personal',
    Health: 'health',
    Finance: 'finance',
    Goals: 'goals',
};

export function AddRequestModal({ onClose, onCreated }) {
    const [form, setForm] = useState({
        title: '',
        description: '',
        location: '',
        category: 'Personal',
        start_date: '',
        start_time: '',
        end_date: '',
        end_time: '',
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

    const buildISODateTime = (date, time) => {
        if (!date) return new Date().toISOString();
        const dateTimeStr = time ? `${date}T${time}:00` : `${date}T00:00:00`;
        return new Date(dateTimeStr).toISOString();
    };

    const handleSend = async () => {
        if (!form.title.trim()) {
            setError('Title is required.');
            return;
        }
        if (!form.start_date) {
            setError('Start date is required.');
            return;
        }

        setError(null);
        setSubmitting(true);

        const payload = {
            title: form.title.trim(),
            description: form.description.trim(),
            location: form.location.trim(),
            participants: [826],           // fixed participant as per Old Client
            req_type: CATEGORY_TO_REQ_TYPE[form.category] ?? 'personal',
            start_time: buildISODateTime(form.start_date, form.start_time),
            end_time: buildISODateTime(form.end_date || form.start_date, form.end_time),
            type: 1,
            user_id: null,
        };

        try {
            await taskService.createEvent(payload);
            onCreated?.();   // tell Calendar to refresh events
            onClose();
        } catch (err) {
            setError(err?.response?.data?.message || 'Failed to create request. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-10 duration-300 flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50 shrink-0">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">New Request</h2>
                        <p className="text-xs text-gray-500 mt-0.5">Let us handle it for you</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Scrollable Content */}
                <div className="p-6 space-y-4 overflow-y-auto flex-1">

                    {/* Error Banner */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
                            {error}
                        </div>
                    )}

                    {/* Title */}
                    <Input
                        label="Title *"
                        placeholder="e.g., Book travel arrangements"
                        value={form.title}
                        onChange={(e) => set('title', e.target.value)}
                    />

                    {/* Location */}
                    <Input
                        label="Location"
                        placeholder="e.g., Office, Online, Cafe..."
                        value={form.location}
                        onChange={(e) => set('location', e.target.value)}
                    />

                    {/* Category */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wide">Category</label>
                        <select
                            className="w-full h-[46px] rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm text-gray-900 focus:border-primary-500 appearance-auto"
                            value={form.category}
                            onChange={(e) => set('category', e.target.value)}
                        >
                            <option>Business</option>
                            <option>Personal</option>
                            <option>Health</option>
                            <option>Finance</option>
                            <option>Goals</option>
                        </select>
                    </div>

                    {/* Start Date & Time */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wide">Start Date *</label>
                            <Input
                                type="date"
                                value={form.start_date}
                                onChange={(e) => set('start_date', e.target.value)}
                                className="h-[46px]"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wide">Start Time</label>
                            <Input
                                type="time"
                                value={form.start_time}
                                onChange={(e) => set('start_time', e.target.value)}
                                className="h-[46px]"
                            />
                        </div>
                    </div>

                    {/* End Date & Time */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wide">End Date</label>
                            <Input
                                type="date"
                                value={form.end_date}
                                onChange={(e) => set('end_date', e.target.value)}
                                className="h-[46px]"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wide">End Time</label>
                            <Input
                                type="time"
                                value={form.end_time}
                                onChange={(e) => set('end_time', e.target.value)}
                                className="h-[46px]"
                            />
                        </div>
                    </div>

                    {/* Description */}
                    <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-700 ml-1 uppercase tracking-wide">Description</label>
                        <textarea
                            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 focus:border-primary-500 min-h-[80px] resize-none"
                            placeholder="Provide more details about your request..."
                            value={form.description}
                            onChange={(e) => set('description', e.target.value)}
                        />
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-100 bg-white flex gap-3 shrink-0">
                    <Button variant="secondary" onClick={onClose} className="flex-1 h-12 text-sm" disabled={submitting}>
                        Cancel
                    </Button>
                    <Button
                        variant="primary"
                        onClick={handleSend}
                        className="flex-1 h-12 text-sm shadow-primary-500/25"
                        disabled={submitting}
                    >
                        {submitting ? (
                            <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Sending...</>
                        ) : (
                            <><Send className="w-4 h-4 mr-2" />Send Request</>
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default AddRequestModal;
