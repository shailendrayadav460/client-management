import React, { useState } from 'react';
import { X, Calendar, Clock, MapPin, AlignLeft, Users, Save, CheckCircle } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { cn } from '../../utils/cn';

const CATEGORIES = [
    { label: 'Finance', value: 'finance' },
    { label: 'Health', value: 'health' },
    { label: 'Business', value: 'business' },
    { label: 'Goals', value: 'goals' },
    { label: 'Education', value: 'education' },
    { label: 'Travels', value: 'travels' }
];

export function CreateMeetingModal({ onClose, onSave, loading }) {
    const [formData, setFormData] = useState({
        title: '',
        location: '',
        startDate: new Date().toISOString().split('T')[0],
        startTime: '09:00',
        endDate: new Date().toISOString().split('T')[0],
        endTime: '10:00',
        req_type: 'business',
        description: '',
    });
    const [errors, setErrors] = useState({});

    const set = (key, value) => {
        setFormData(prev => ({ ...prev, [key]: value }));
        if (errors[key]) setErrors(prev => ({ ...prev, [key]: undefined }));
    };

    const handleSave = () => {
        const validationErrors = {};
        if (!formData.title.trim()) validationErrors.title = 'Service / Title is required';
        if (!formData.startDate) validationErrors.startDate = 'Start date is required';

        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        onSave(formData);
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50 shrink-0">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Create a Request / Meeting</h2>
                        <p className="text-sm text-gray-500">Schedule a new meeting event</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-6 space-y-5 overflow-y-auto flex-1">
                    <div className="space-y-1">
                        <Input
                            label="Service *"
                            placeholder="Event Service name here"
                            value={formData.title}
                            onChange={(e) => set('title', e.target.value)}
                            className={cn(errors.title && 'border-red-400')}
                            icon={CheckCircle}
                        />
                        {errors.title && <p className="text-xs text-red-500 ml-1 mt-1">{errors.title}</p>}
                    </div>

                    <div className="space-y-1">
                        <Input
                            label="Location"
                            placeholder="Location here..."
                            value={formData.location}
                            onChange={(e) => set('location', e.target.value)}
                            icon={MapPin}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-gray-700 ml-1">Due Date</label>
                            <div className="flex bg-white rounded-xl border border-gray-200 overflow-hidden focus-within:border-primary-500 focus-within:ring-1 focus-within:ring-primary-500 transition-all">
                                <div className="pl-3 flex items-center text-gray-400">
                                    <Calendar size={18} />
                                </div>
                                <input
                                    type="date"
                                    className="flex-1 bg-transparent border-0 px-3 py-2.5 text-sm text-gray-900 focus:ring-0"
                                    value={formData.startDate}
                                    onChange={(e) => set('startDate', e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-gray-700 ml-1">Time</label>
                            <div className="flex bg-white rounded-xl border border-gray-200 overflow-hidden focus-within:border-primary-500 focus-within:ring-1 focus-within:ring-primary-500 transition-all">
                                <div className="pl-3 flex items-center text-gray-400">
                                    <Clock size={18} />
                                </div>
                                <input
                                    type="time"
                                    className="flex-1 bg-transparent border-0 px-3 py-2.5 text-sm text-gray-900 focus:ring-0"
                                    value={formData.startTime}
                                    onChange={(e) => set('startTime', e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-gray-700 ml-1">End Date</label>
                            <div className="flex bg-white rounded-xl border border-gray-200 overflow-hidden focus-within:border-primary-500 transition-all">
                                <input
                                    type="date"
                                    className="flex-1 bg-transparent border-0 px-3 py-2.5 text-sm text-gray-900 focus:ring-0"
                                    value={formData.endDate}
                                    onChange={(e) => set('endDate', e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-gray-700 ml-1">Time</label>
                            <div className="flex bg-white rounded-xl border border-gray-200 overflow-hidden focus-within:border-primary-500 transition-all">
                                <input
                                    type="time"
                                    className="flex-1 bg-transparent border-0 px-3 py-2.5 text-sm text-gray-900 focus:ring-0"
                                    value={formData.endTime}
                                    onChange={(e) => set('endTime', e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-sm font-medium text-gray-700 ml-1">Category</label>
                        <select
                            className="w-full h-[46px] rounded-xl border border-gray-200 bg-white px-4 text-gray-900 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 appearance-auto text-sm transition-all"
                            value={formData.req_type}
                            onChange={(e) => set('req_type', e.target.value)}
                        >
                            {CATEGORIES.map(cat => (
                                <option key={cat.value} value={cat.value}>{cat.label}</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-sm font-medium text-gray-700 ml-1">Special Info</label>
                        <div className="relative">
                            <div className="absolute top-3 left-3 text-gray-400">
                                <AlignLeft size={18} />
                            </div>
                            <textarea
                                className="w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 py-3 text-gray-900 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 min-h-[90px] resize-none text-sm transition-all"
                                placeholder="Enter Request note here..."
                                value={formData.description}
                                onChange={(e) => set('description', e.target.value)}
                            />
                        </div>
                    </div>

                </div>

                <div className="p-6 border-t border-gray-100 bg-white shadow-[0_-4px_20px_rgb(0,0,0,0.05)] flex gap-4 shrink-0">
                    <Button variant="secondary" onClick={onClose} disabled={loading} className="flex-1 h-12">Cancel</Button>
                    <Button variant="primary" onClick={handleSave} disabled={loading} className="flex-1 h-12">
                        {loading ? 'Saving...' : 'Save'}
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default CreateMeetingModal;
