import React, { useEffect, useState, useRef } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { User, Settings, Bell, Shield, LogOut, ChevronRight, RefreshCw, MapPin, Mail, Phone, Hash, Camera, Save, X, Check, Calendar, Users, Map } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { cn } from '../utils/cn';
import userService from '../services/userService';

export function Profile() {
    const { user, logout, fetchUserProfile, updateUserProfile } = useAuth();
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState(null);

    // Form States
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [city, setCity] = useState('');
    const [stateField, setStateField] = useState('');
    const [country, setCountry] = useState('');
    const [zipCode, setZipCode] = useState('');
    const [dob, setDob] = useState('');
    const [gender, setGender] = useState('');

    // Image States
    const [newImage, setNewImage] = useState(null);
    const [imgPreview, setImgPreview] = useState(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        // Fetch fresh data from /users/me on mount
        fetchUserProfile();
    }, []);

    // Set form data when entering edit mode or when user data updates
    useEffect(() => {
        if (user) {
            setFirstName(user.first_name || user.name?.split(' ')[0] || '');
            setLastName(user.last_name || user.name?.split(' ').slice(1).join(' ') || '');
            setPhone(user.phone || '');
            setAddress(user.address || '');
            setCity(user.city || '');
            setStateField(user.state || '');
            setCountry(user.country || '');
            setZipCode(user.zip_code || '');
            setDob(user.dob ? user.dob.trim().substring(0, 10) : '');
            setGender(user.gender || '');
        }
    }, [user, isEditing]);

    const handleRefresh = async () => {
        setIsRefreshing(true);
        await fetchUserProfile();
        setTimeout(() => setIsRefreshing(false), 500);
    };

    const handleEditToggle = () => {
        setIsEditing(!isEditing);
        setMessage(null);
        setNewImage(null);
        setImgPreview(null);
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) { // 2MB limit
                setMessage({ type: 'error', text: 'Image size must be less than 2MB' });
                return;
            }
            setNewImage(file);
            setImgPreview(URL.createObjectURL(file));
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!user?.id) return;

        setIsLoading(true);
        setMessage(null);

        const data = {
            first_name: firstName,
            last_name: lastName,
            name: `${firstName} ${lastName}`,
            email: user.email || '',
            username: user.username || '',
            role: user.role || '',
            phone: phone,
            address: address,
            city: city,
            state: stateField,
            country: country,
            zip_code: zipCode,
            dob: dob,
            gender: gender
        };

        try {
            await userService.updateUserProfileById(user.id, data);

            // Upload Avatar sequentially if a new image was selected
            if (newImage) {
                const imageFormData = new FormData();
                imageFormData.append('profile_image', newImage);
                await userService.uploadAvatar(imageFormData);
            }

            // Refresh main profile data from /users/me
            await fetchUserProfile();

            setMessage({ type: 'success', text: 'Profile updated successfully!' });

            setTimeout(() => {
                setIsEditing(false);
                setMessage(null);
            }, 1000);
        } catch (error) {
            console.error(error);
            setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to update profile' });
        } finally {
            setIsLoading(false);
        }
    };

    const menuItems = [
        { icon: User, label: 'Edit Profile', action: handleEditToggle },
        { icon: Bell, label: 'Notifications' },
        { icon: Shield, label: 'Privacy & Security' },
        { icon: Settings, label: 'Settings' },
    ];

    if (!user) {
        return (
            <div className="pb-24 pt-safe-top min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-pulse flex flex-col items-center">
                    <div className="w-24 h-24 bg-gray-200 rounded-full mb-4"></div>
                    <div className="h-6 w-32 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 w-24 bg-gray-200 rounded"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="pb-24 pt-safe-top min-h-screen bg-gray-50 relative">
            <div className="absolute top-4 right-4 z-20 flex gap-2">
                {!isEditing && (
                    <button
                        onClick={handleRefresh}
                        className={cn(
                            "p-2 bg-white/80 backdrop-blur-md rounded-full shadow-sm border border-gray-100 text-gray-600 hover:text-orange-500 transition-all",
                            isRefreshing && "animate-spin text-orange-500"
                        )}
                    >
                        <RefreshCw size={18} />
                    </button>
                )}
            </div>

            {/* Profile Header */}
            <div className="flex flex-col items-center pt-10 pb-12 bg-white rounded-b-[2.5rem] shadow-sm relative overflow-hidden transition-all duration-500">
                <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-orange-400 via-rose-500 to-purple-500 opacity-80" />

                {/* Avatar Section */}
                <div className="relative mb-4 group">
                    <div className={cn(
                        "w-28 h-28 rounded-[2rem] bg-gray-50 p-1 ring-1 ring-gray-100 shadow-xl overflow-hidden relative transition-all duration-300",
                        isEditing && "ring-orange-300 ring-2 scale-105"
                    )}>
                        <img
                            src={imgPreview || user.avatar || user.profile_image || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"}
                            alt="Profile"
                            className="w-full h-full object-cover rounded-[1.8rem]"
                            onError={(e) => { e.target.onerror = null; e.target.src = `https://ui-avatars.com/api/?name=${user.name || 'User'}&background=random`; }}
                        />
                        {isEditing && (
                            <div
                                className="absolute inset-0 bg-black/40 flex items-center justify-center cursor-pointer backdrop-blur-sm transition-opacity"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <Camera className="text-white drop-shadow-md" size={32} />
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    accept="image/jpeg, image/png, image/jpg"
                                    onChange={handleImageChange}
                                />
                            </div>
                        )}
                    </div>
                </div>

                {!isEditing ? (
                    <>
                        <h2 className="text-2xl font-black text-gray-900 tracking-tight mb-1">{user.first_name || user.name || 'Simulated User'}</h2>
                        <div className="px-3 py-1 bg-orange-50 text-orange-600 rounded-full text-xs font-bold uppercase tracking-wider border border-orange-100">
                            {user.role || 'Member'}
                        </div>
                    </>
                ) : (
                    <div className="text-center">
                        <h2 className="text-xl font-bold text-gray-800">Edit Profile</h2>
                        <p className="text-xs text-gray-400 font-medium">Update your details</p>
                    </div>
                )}
            </div>

            <div className="px-5 -mt-6 relative z-10 space-y-6">

                {/* Feedback Message */}
                {message && (
                    <div className={cn(
                        "p-3 rounded-2xl text-sm font-medium flex items-center gap-2 animate-in fade-in slide-in-from-top-2 shadow-sm border",
                        message.type === 'success' ? "bg-green-50 text-green-600 border-green-100" : "bg-red-50 text-red-600 border-red-100"
                    )}>
                        {message.type === 'success' ? <Check size={16} /> : <X size={16} />}
                        {message.text}
                    </div>
                )}

                {!isEditing ? (
                    /* View Mode */
                    <>
                        <Card className="p-5 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.05)] border-0 ring-1 ring-gray-100 bg-white/90 backdrop-blur-xl rounded-3xl space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">Contact Details</h3>

                            <div className="space-y-1">
                                <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-2xl transition-colors group">
                                    <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                                        <Mail size={18} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs text-gray-400 font-medium">Email Address</p>
                                        <p className="text-sm font-semibold text-gray-900 truncate">{user.email || 'N/A'}</p>
                                    </div>
                                </div>

                                {user.phone && (
                                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-2xl transition-colors group">
                                        <div className="w-10 h-10 rounded-full bg-green-50 text-green-500 flex items-center justify-center group-hover:bg-green-100 transition-colors">
                                            <Phone size={18} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs text-gray-400 font-medium">Phone Number</p>
                                            <p className="text-sm font-semibold text-gray-900">{user.phone}</p>
                                        </div>
                                    </div>
                                )}

                                <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-2xl transition-colors group">
                                    <div className="w-10 h-10 rounded-full bg-purple-50 text-purple-500 flex items-center justify-center group-hover:bg-purple-100 transition-colors">
                                        <Hash size={18} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs text-gray-400 font-medium">Username</p>
                                        <p className="text-sm font-semibold text-gray-900">{user.username || 'N/A'}</p>
                                    </div>
                                </div>

                                {(user.city || user.country || user.address) && (
                                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-2xl transition-colors group">
                                        <div className="w-10 h-10 rounded-full bg-red-50 text-red-500 flex items-center justify-center group-hover:bg-red-100 transition-colors">
                                            <MapPin size={18} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs text-gray-400 font-medium">Location</p>
                                            <p className="text-sm font-semibold text-gray-900">
                                                {[user.address, user.city, user.state, user.country, user.zip_code].filter(Boolean).join(', ')}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {user.dob && (
                                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-2xl transition-colors group">
                                        <div className="w-10 h-10 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center group-hover:bg-orange-100 transition-colors">
                                            <Calendar size={18} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs text-gray-400 font-medium">Date of Birth</p>
                                            <p className="text-sm font-semibold text-gray-900">{new Date(user.dob).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                )}

                                {user.gender && (
                                    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-2xl transition-colors group">
                                        <div className="w-10 h-10 rounded-full bg-teal-50 text-teal-500 flex items-center justify-center group-hover:bg-teal-100 transition-colors">
                                            <Users size={18} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs text-gray-400 font-medium">Gender</p>
                                            <p className="text-sm font-semibold text-gray-900 capitalize">{user.gender}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </Card>

                        {/* Settings Menu */}
                        <Card className="p-0 overflow-hidden shadow-sm border-0 ring-1 ring-gray-100 rounded-3xl animate-in fade-in slide-in-from-bottom-8 duration-500 fill-mode-forwards">
                            {menuItems.map((item, index) => (
                                <button
                                    key={index}
                                    onClick={item.action}
                                    className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-none group"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center text-gray-600 group-hover:bg-white group-hover:shadow-sm transition-all duration-300">
                                            <item.icon size={18} />
                                        </div>
                                        <span className="font-semibold text-gray-700 text-sm">{item.label}</span>
                                    </div>
                                    <ChevronRight size={16} className="text-gray-300 group-hover:text-gray-400 group-hover:translate-x-1 transition-all" />
                                </button>
                            ))}
                        </Card>

                        <button
                            onClick={logout}
                            className="w-full bg-white ring-1 ring-gray-200 text-red-500 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-red-50 hover:ring-red-100 transition-all shadow-sm active:scale-[0.98] animate-in fade-in slide-in-from-bottom-10 duration-500"
                        >
                            <LogOut size={18} />
                            Sign Out
                        </button>
                    </>
                ) : (
                    /* Edit Mode Form */
                    <form onSubmit={handleSave} className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <Card className="p-6 shadow-xl shadow-orange-500/5 border-0 ring-1 ring-gray-100 bg-white rounded-3xl space-y-5">
                            <div className="grid grid-cols-2 gap-4">
                                <Input
                                    label="First Name"
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    placeholder="Jane"
                                    required
                                    className="bg-gray-50"
                                />
                                <Input
                                    label="Last Name"
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                    placeholder="Doe"
                                    required
                                    className="bg-gray-50"
                                />
                            </div>

                            <Input
                                label="Phone Number"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="+1 234 567 890"
                                icon={Phone}
                                className="bg-gray-50"
                            />

                            <div className="grid grid-cols-2 gap-4">
                                <Input
                                    label="Date of Birth"
                                    type="date"
                                    value={dob}
                                    onChange={(e) => setDob(e.target.value)}
                                    className="bg-gray-50"
                                />
                                <div className="space-y-1.5">
                                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider pl-1">Gender</label>
                                    <select
                                        value={gender}
                                        onChange={(e) => setGender(e.target.value)}
                                        className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl text-sm font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all shadow-sm"
                                    >
                                        <option value="">Select Gender</option>
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                            </div>

                            <Input
                                label="Address"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                                placeholder="123 Main St"
                                className="bg-gray-50"
                            />

                            <div className="grid grid-cols-2 gap-4">
                                <Input
                                    label="City"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                    placeholder="City"
                                    className="bg-gray-50"
                                />
                                <Input
                                    label="State"
                                    value={stateField}
                                    onChange={(e) => setStateField(e.target.value)}
                                    placeholder="State"
                                    className="bg-gray-50"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <Input
                                    label="Country"
                                    value={country}
                                    onChange={(e) => setCountry(e.target.value)}
                                    placeholder="Country"
                                    className="bg-gray-50"
                                />
                                <Input
                                    label="Zip Code"
                                    value={zipCode}
                                    onChange={(e) => setZipCode(e.target.value)}
                                    placeholder="Zip Code"
                                    className="bg-gray-50"
                                />
                            </div>

                            <Input
                                label="Email Address"
                                value={user.email}
                                disabled
                                icon={Mail}
                                className="bg-gray-100 text-gray-500 cursor-not-allowed border-transparent"
                            />
                        </Card>

                        <div className="flex gap-3 pt-2">
                            <Button
                                type="button"
                                variant="secondary"
                                className="flex-1 rounded-xl h-12 font-bold text-gray-600 bg-white border-gray-200 hover:bg-gray-50"
                                onClick={handleEditToggle}
                            >
                                <X size={18} className="mr-2" />
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={isLoading}
                                className="flex-[2] rounded-xl h-12 font-bold bg-gradient-to-r from-orange-500 to-rose-600 hover:shadow-lg hover:shadow-orange-500/30 transition-all border-0"
                            >
                                {isLoading ? (
                                    <>Saving...</>
                                ) : (
                                    <>
                                        <Save size={18} className="mr-2" />
                                        Save Changes
                                    </>
                                )}
                            </Button>
                        </div>
                    </form>
                )}

                {!isEditing && (
                    <div className="text-center pb-4">
                        <p className="text-[10px] text-gray-400 font-medium tracking-widest uppercase">
                            Version 1.0.5 • Build 2026.02
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
