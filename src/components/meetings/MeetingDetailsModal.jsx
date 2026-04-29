import React from 'react';
import { X, Calendar, Clock, Bell, User, Users, Video } from 'lucide-react';
import { Button } from '../ui/Button';

export function MeetingDetailsModal({ meeting, onClose }) {
    if (!meeting) return null;

    const handleJoin = () => {
        if (meeting.join_url) {
            window.open(meeting.join_url, '_blank', 'popup');
        }
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50">
                    <div className="flex gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-md">
                            <Video size={24} className="text-white" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-gray-900">{meeting.title || 'Zoom Meeting'}</h2>
                            <p className="text-sm text-gray-500">{meeting.des || 'No description provided'}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full text-gray-400 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-6 space-y-6 overflow-y-auto">
                    <div className="bg-gray-50 rounded-2xl p-4 space-y-4 border border-gray-100">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                                <Calendar size={16} />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 font-medium tracking-wide uppercase">Date</p>
                                <p className="text-sm font-semibold text-gray-900">{meeting.start_time?.split(' ')[0]}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
                                <Clock size={16} />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 font-medium tracking-wide uppercase">Time</p>
                                <p className="text-sm font-semibold text-gray-900">{meeting.start_time?.split(' ')[1]}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-600">
                                <Bell size={16} />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 font-medium tracking-wide uppercase">Notify</p>
                                <p className="text-sm font-semibold text-gray-900">15 Minutes before</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center text-teal-600">
                                <User size={16} />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 font-medium tracking-wide uppercase">Host</p>
                                <p className="text-sm font-semibold text-gray-900">{meeting.invited_by || 'Organizer'}</p>
                            </div>
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <Users size={18} className="text-gray-400" />
                            <h3 className="font-bold text-gray-900">Clients</h3>
                        </div>
                        <div className="space-y-3">
                            {/* Assuming placeholder clients like old system did unless array is provided */}
                            <div className="flex items-center justify-between p-3 rounded-xl border border-gray-100 bg-white hover:border-gray-200 transition-colors">
                                <div className="flex items-center gap-3">
                                    <img src="https://images.unsplash.com/photo-1551836022-deb4988cc6c0?ixlib=rb-4.0.3&auto=format&fit=crop&w=387&q=80" alt="Client" className="w-10 h-10 rounded-full object-cover" />
                                    <div>
                                        <p className="text-sm font-bold text-gray-900">Demetrius Felder</p>
                                        <p className="text-xs text-green-600 font-medium">Attendance Confirmed</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {meeting.join_url && (
                    <div className="p-6 border-t border-gray-100 bg-white">
                        <Button variant="primary" onClick={handleJoin} className="w-full h-12 flex items-center justify-center gap-2 text-lg">
                            <Video size={20} />
                            Join Meeting
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default MeetingDetailsModal;
