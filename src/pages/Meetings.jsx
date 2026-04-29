import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Calendar, Video, Plus, Loader2, ArrowRight, ArrowLeft } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { fetchMeetingList, createMeeting, selectMeetings, selectMeetingLoading } from '../store/slices/meetingSlice';
import CreateMeetingModal from '../components/meetings/CreateMeetingModal';
import MeetingDetailsModal from '../components/meetings/MeetingDetailsModal';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

export function Meetings() {
    const dispatch = useDispatch();
    const meetings = useSelector(selectMeetings);
    const loading = useSelector(selectMeetingLoading);
    const navigate = useNavigate();

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [selectedMeeting, setSelectedMeeting] = useState(null);

    useEffect(() => {
        dispatch(fetchMeetingList());
    }, [dispatch]);

    const handleCreateSave = async (data) => {
        // format start/end time
        const startDateTime = `${data.startDate}T${data.startTime}:00Z`;
        const endDateTime = `${data.endDate}T${data.endTime}:00Z`;

        const requestData = {
            title: data.title,
            description: data.description,
            location: data.location,
            type: 1, // as used in Old Client
            start_time: startDateTime,
            end_time: endDateTime,
            user_id: null,
            req_type: data.req_type,
            participants: [826] // Taking the hardcoded mapping from old client, ideally dynamic
        };

        try {
            await dispatch(createMeeting(requestData)).unwrap();
            toast.success("Meeting created successfully!");
            setIsCreateModalOpen(false);
            dispatch(fetchMeetingList());
        } catch (error) {
            toast.error("Failed to create meeting.");
        }
    };

    return (
        <div className="pb-24 pt- safe-top min-h-screen bg-gray-50">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-6 sticky top-0 bg-gray-50/90 backdrop-blur-sm z-10">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate('/')}
                        className="p-2 -ml-2 bg-white/50 hover:bg-white rounded-full text-gray-500 shadow-sm border border-gray-100 transition-colors"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Meetings</h1>
                        <p className="text-sm text-gray-500">Manage your scheduled events</p>
                    </div>
                </div>
                <Button
                    variant="primary"
                    className="rounded-full w-12 h-12 p-0 flex items-center justify-center shadow-lg hover:scale-105 active:scale-95 transition-transform"
                    onClick={() => setIsCreateModalOpen(true)}
                >
                    <Plus size={24} />
                </Button>
            </div>

            <div className="px-6 space-y-4">
                {listContent()}
            </div>

            {isCreateModalOpen && (
                <CreateMeetingModal
                    onClose={() => setIsCreateModalOpen(false)}
                    onSave={handleCreateSave}
                    loading={loading}
                />
            )}

            {selectedMeeting && (
                <MeetingDetailsModal
                    meeting={selectedMeeting}
                    onClose={() => setSelectedMeeting(null)}
                />
            )}
        </div>
    );

    function listContent() {
        if (loading && meetings.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary-500" />
                    <p>Loading your schedule...</p>
                </div>
            );
        }

        if (meetings.length === 0) {
            return (
                <div className="text-center py-20">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                        <Video size={32} />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">No upcoming meetings</h3>
                    <p className="text-gray-500 text-sm">Tap the + button to schedule your first meeting.</p>
                </div>
            );
        }

        return (
            <div className="space-y-4">
                {meetings.map((meeting, index) => (
                    <Card key={index} className="overflow-hidden hover:shadow-md transition-shadow cursor-pointer border-transparent hover:border-primary-100" onClick={() => setSelectedMeeting(meeting)}>
                        <div className="p-4 flex gap-4 items-center">
                            {/* Avatar or Icon */}
                            <div className="w-12 h-12 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl flex items-center justify-center shrink-0 border border-indigo-100/50">
                                {meeting.inviter?.profile_image ? (
                                    <img src={meeting.inviter.profile_image} alt="inviter" className="w-full h-full rounded-2xl object-cover" />
                                ) : (
                                    <Calendar className="text-indigo-500" size={20} />
                                )}
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                                <h4 className="text-base font-bold text-gray-900 truncate">{meeting.title || 'Zoom Meeting'}</h4>
                                <div className="text-sm text-gray-500 mt-0.5 flex items-center gap-1.5 truncate">
                                    <span className="font-semibold text-primary-600">{meeting.start_time?.split(' ')[0]}</span>
                                    {meeting.start_time?.split(' ')[1] && (
                                        <>
                                            <span className="w-1 h-1 rounded-full bg-gray-300" />
                                            <span>{meeting.start_time.split(' ')[1]}</span>
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Action arrow */}
                            <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-primary-50 group-hover:text-primary-500 transition-colors">
                                <ArrowRight size={18} />
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
        );
    }
}

export default Meetings;
