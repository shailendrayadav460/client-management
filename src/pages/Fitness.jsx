import React from 'react';
import { Card } from '../components/ui/Card';
import { Droplets, Flame, Activity as ActivityIcon, Timer } from 'lucide-react';
import { clsx } from 'clsx';

export function Fitness() {
    return (
        <div className="pb-24 pt- safe-top min-h-screen bg-gray-50">
            <div className="px-6 pt-8 pb-4">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Fitness Stats</h1>
                <p className="text-gray-500 text-sm">Keep up the good work!</p>
            </div>

            <div className="px-6 space-y-4">
                {/* Steps Card */}
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-primary-50 rounded-full -mr-10 -mt-10 blur-3xl opacity-50"></div>
                    <div className="flex justify-between items-start relative z-10">
                        <div>
                            <p className="text-sm font-semibold text-gray-500 mb-1">Daily Steps</p>
                            <h2 className="text-4xl font-bold text-gray-900">8,432</h2>
                            <p className="text-green-500 text-xs font-bold mt-2 flex items-center gap-1">
                                <ActivityIcon size={12} /> +12% vs yesterday
                            </p>
                        </div>
                        <div className="w-20 h-20 relative flex items-center justify-center">
                            {/* Simple SVG Ring */}
                            <svg className="w-full h-full transform -rotate-90">
                                <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-gray-100" />
                                <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="226" strokeDashoffset="50" className="text-primary-500" strokeLinecap="round" />
                            </svg>
                            <Flame size={20} className="absolute text-primary-500" />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <Card className="bg-blue-50/50 border-blue-100 text-center py-6">
                        <div className="w-12 h-12 mx-auto bg-white rounded-full flex items-center justify-center text-blue-500 shadow-sm mb-3">
                            <Droplets size={24} />
                        </div>
                        <h3 className="font-bold text-gray-900 text-lg">1.2L</h3>
                        <p className="text-xs text-gray-500 font-medium">Water Intake</p>
                    </Card>
                    <Card className="bg-orange-50/50 border-orange-100 text-center py-6">
                        <div className="w-12 h-12 mx-auto bg-white rounded-full flex items-center justify-center text-orange-500 shadow-sm mb-3">
                            <Timer size={24} />
                        </div>
                        <h3 className="font-bold text-gray-900 text-lg">45m</h3>
                        <p className="text-xs text-gray-500 font-medium">Workout Time</p>
                    </Card>
                </div>

                <div className="pt-4">
                    <h3 className="font-bold text-gray-900 mb-3">Today's Activity</h3>
                    <Card className="flex items-center gap-4 py-4 hover:shadow-md transition-shadow">
                        <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600">
                            <ActivityIcon size={24} />
                        </div>
                        <div className="flex-1">
                            <h4 className="font-bold text-gray-900 text-sm">Morning Run</h4>
                            <p className="text-xs text-gray-400 font-medium">6:00 AM - 6:45 AM</p>
                        </div>
                        <span className="font-bold text-sm text-gray-600">350 kcal</span>
                    </Card>
                </div>
            </div>
        </div>
    );
}
