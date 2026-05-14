import React, { useState } from 'react';
import { Save, Pencil } from 'lucide-react';

export default function AdminProfileTab() {
    const userData = window.buildsynData || {};

    const [firstName, setFirstName] = useState(userData.firstName || '');
    const [lastName, setLastName] = useState(userData.lastName || '');
    const [email] = useState(userData.email || '');
    const [phone, setPhone] = useState(userData.phone || '');
    const [address, setAddress] = useState(userData.address || '');
    const [saving, setSaving] = useState(false);
    const [feedback, setFeedback] = useState(null);

    const handleSave = async () => {
        setSaving(true);
        setFeedback(null);
        try {
            const res = await fetch('/wp-json/buildsyn/v1/admin/profile', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': userData.nonce || ''
                },
                body: JSON.stringify({ firstName, lastName, phone, address })
            });
            if (res.ok) {
                setFeedback({ type: 'success', msg: 'Profile updated successfully.' });
            } else {
                const data = await res.json();
                setFeedback({ type: 'error', msg: data.message || 'Failed to save profile.' });
            }
        } catch (e) {
            console.error(e);
            setFeedback({ type: 'error', msg: 'An error occurred. Please try again.' });
        }
        setSaving(false);
        setTimeout(() => setFeedback(null), 4000);
    };

    const avatarSrc = userData.avatarUrl || null;
    const initials = ((firstName || '').charAt(0) + (lastName || '').charAt(0)).toUpperCase() || (email || '').charAt(0).toUpperCase();

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto space-y-6 lg:space-y-8 pb-20 fade-in">

            <div className="flex justify-between items-center mb-2">
                <h1 className="text-2xl font-bold text-[#1c212d] tracking-tight">Profile</h1>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 bg-[#CCA860] hover:bg-[#b89445] text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-sm disabled:opacity-50 transition-colors"
                >
                    <Save className="h-4 w-4" />
                    {saving ? 'Saving...' : 'Save Changes'}
                </button>
            </div>

            {feedback && (
                <div className={`px-4 py-3 rounded-xl text-sm font-bold ${
                    feedback.type === 'success'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-red-50 text-red-600 border border-red-200'
                }`}>
                    {feedback.msg}
                </div>
            )}

            <div className="max-w-2xl mx-auto flex flex-col items-center">

                {/* Avatar */}
                <div className="relative mb-12 group">
                    <div className="h-40 w-40 rounded-full border-4 border-white shadow-lg overflow-hidden relative bg-[#CCA860]/10">
                        {avatarSrc ? (
                            <img
                                src={avatarSrc}
                                alt="Admin Avatar"
                                className="w-full h-full object-cover"
                                onError={(e) => { e.target.style.display = 'none'; }}
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#CCA860] font-bold text-4xl">
                                {initials}
                            </div>
                        )}
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors"></div>
                    </div>
                    <div className="absolute top-2 right-2 bg-[#2d3748] hover:bg-black text-white p-2 rounded-full shadow-md transition-colors z-10">
                        <Pencil className="h-3 w-3" />
                    </div>
                </div>

                {/* Form */}
                <div className="w-full space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-xs font-bold text-gray-900 mb-2 pl-1">First Name</label>
                            <input
                                type="text"
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                                placeholder="First name"
                                className="w-full bg-white border border-gray-200 text-gray-700 h-[52px] px-4 rounded-lg outline-none text-sm font-semibold focus:border-[#CCA860] transition-colors"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gray-900 mb-2 pl-1">Last Name</label>
                            <input
                                type="text"
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                                placeholder="Last name"
                                className="w-full bg-white border border-gray-200 text-gray-700 h-[52px] px-4 rounded-lg outline-none text-sm font-semibold focus:border-[#CCA860] transition-colors"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-900 mb-2 pl-1">Email <span className="text-gray-400 font-normal">(read-only)</span></label>
                        <input
                            type="email"
                            value={email}
                            readOnly
                            className="w-full bg-gray-50 border border-gray-200 text-gray-500 h-[52px] px-4 rounded-lg outline-none text-sm font-semibold cursor-not-allowed"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-900 mb-2 pl-1">Phone Number</label>
                        <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="e.g. +1 555 000 1234"
                            className="w-full bg-white border border-gray-200 text-gray-700 h-[52px] px-4 rounded-lg outline-none text-sm font-semibold focus:border-[#CCA860] transition-colors"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-900 mb-2 pl-1">Address</label>
                        <input
                            type="text"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder="Office address"
                            className="w-full bg-white border border-gray-200 text-gray-700 h-[52px] px-4 rounded-lg outline-none text-sm font-semibold focus:border-[#CCA860] transition-colors"
                        />
                    </div>

                    <div className="pt-2">
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="w-full bg-[#CCA860] hover:bg-[#b89445] text-white h-[52px] rounded-xl font-bold text-[15px] shadow-sm disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                        >
                            <Save className="h-4 w-4" />
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
