import React, { useState, useEffect } from 'react';
import {
    UserCircle,
    Mail,
    MapPin,
    Phone,
    LogOut
} from 'lucide-react';

const DEFAULT_PREFS = {
    account_updates: true,
    project_updates: true,
    payment_notifications: true,
    marketing: false,
};

export default function OwnerProfileTab({ homeowner, onHomeownerUpdate }) {
    const [form, setForm] = useState({
        first_name: '',
        last_name: '',
        phone: '',
        zip: ''
    });
    const [prefs, setPrefs]       = useState(DEFAULT_PREFS);
    const [prefSaving, setPrefSaving] = useState(false);
    const [saving, setSaving]     = useState(false);
    const [feedback, setFeedback] = useState(null); // {type: 'success'|'error', msg}
    const [prefFeedback, setPrefFeedback] = useState(null);

    const userId = window.buildsynData?.userId;
    const nonce  = window.buildsynData?.nonce;
    const email  = window.buildsynData?.email || '';

    useEffect(() => {
        if (homeowner) {
            setForm({
                first_name: homeowner.first_name || '',
                last_name: homeowner.last_name || '',
                phone: homeowner.phone || window.buildsynData?.phone || '',
                zip: homeowner.zip || homeowner.address || ''
            });
        } else {
            setForm(prev => ({
                ...prev,
                first_name: window.buildsynData?.firstName || '',
                last_name: window.buildsynData?.lastName || '',
                phone: window.buildsynData?.phone || ''
            }));
        }
    }, [homeowner]);

    // Load email preferences
    useEffect(() => {
        if (!userId) return;
        fetch(`/wp-json/buildsyn/v1/email-preferences?user_id=${userId}`)
            .then(r => r.ok ? r.json() : null)
            .then(data => { if (data && !data.error) setPrefs(p => ({ ...p, ...data })); })
            .catch(() => {});
    }, [userId]);

    const handlePrefToggle = async (key) => {
        const newPrefs = { ...prefs, [key]: !prefs[key] };
        setPrefs(newPrefs);
        setPrefSaving(true);
        setPrefFeedback(null);
        try {
            await fetch('/wp-json/buildsyn/v1/email-preferences', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': nonce },
                body: JSON.stringify({ user_id: userId, ...newPrefs })
            });
            setPrefFeedback({ type: 'success', msg: 'Preferences saved.' });
            setTimeout(() => setPrefFeedback(null), 2000);
        } catch {
            setPrefFeedback({ type: 'error', msg: 'Failed to save.' });
        }
        setPrefSaving(false);
    };

    const handleSave = async () => {
        const homeownerId = homeowner?.id;
        if (!homeownerId) {
            setFeedback({ type: 'error', msg: 'Profile not found. Please refresh and try again.' });
            return;
        }
        setSaving(true);
        setFeedback(null);
        try {
            const res = await fetch(`/wp-json/buildsyn/v1/homeowners/${homeownerId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': nonce
                },
                body: JSON.stringify({
                    user_id: userId,
                    first_name: form.first_name,
                    last_name: form.last_name,
                    phone: form.phone,
                    zip: form.zip
                })
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setFeedback({ type: 'success', msg: 'Profile updated successfully.' });
                if (onHomeownerUpdate) onHomeownerUpdate({ ...homeowner, ...form });
            } else {
                setFeedback({ type: 'error', msg: data.message || 'Failed to save changes.' });
            }
        } catch (e) {
            setFeedback({ type: 'error', msg: 'An error occurred. Please try again.' });
        }
        setSaving(false);
    };

    const handleSignOut = () => {
        // WordPress logout URL
        const logoutUrl = window.buildsynData?.logoutUrl || '/wp-login.php?action=logout';
        window.location.href = logoutUrl;
    };

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 lg:space-y-8 pb-20 fade-in">

            <div>
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight mb-2">My Profile</h1>
                <p className="text-gray-800 font-medium">Manage your personal information and preferences.</p>
            </div>

            <div className="space-y-8 max-w-4xl mx-auto lg:mx-0">

                {/* Personal Info Box */}
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden p-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-6 pb-4 border-b border-gray-100">Personal Information</h2>

                    {feedback && (
                        <div className={`mb-6 p-4 rounded-xl text-sm font-semibold ${feedback.type === 'success' ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700'}`}>
                            {feedback.msg}
                        </div>
                    )}

                    <div className="flex flex-col md:flex-row gap-8 items-start">

                        {/* Avatar Section */}
                        <div className="relative flex-shrink-0">
                            {window.buildsynData?.avatarUrl ? (
                                <img
                                    src={window.buildsynData.avatarUrl}
                                    alt="Profile"
                                    className="h-32 w-32 rounded-2xl object-cover shadow-sm"
                                />
                            ) : (
                                <div className="h-32 w-32 rounded-2xl bg-[#CCA860] flex items-center justify-center shadow-sm">
                                    <span className="text-4xl font-bold text-white">
                                        {(form.first_name || window.buildsynData?.displayName || 'H').charAt(0).toUpperCase()}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Info Grid */}
                        <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">First Name</label>
                                <div className="flex items-center bg-gray-50 px-4 h-[52px] rounded-xl border border-gray-100 focus-within:border-[#CCA860] transition-colors">
                                    <UserCircle className="h-4 w-4 text-[#cca550] mr-3 flex-shrink-0" />
                                    <input
                                        type="text"
                                        value={form.first_name}
                                        onChange={e => setForm(prev => ({ ...prev, first_name: e.target.value }))}
                                        className="flex-1 text-sm font-semibold text-gray-900 bg-transparent outline-none"
                                        placeholder="First name"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Last Name</label>
                                <div className="flex items-center bg-gray-50 px-4 h-[52px] rounded-xl border border-gray-100 focus-within:border-[#CCA860] transition-colors">
                                    <UserCircle className="h-4 w-4 text-[#cca550] mr-3 flex-shrink-0" />
                                    <input
                                        type="text"
                                        value={form.last_name}
                                        onChange={e => setForm(prev => ({ ...prev, last_name: e.target.value }))}
                                        className="flex-1 text-sm font-semibold text-gray-900 bg-transparent outline-none"
                                        placeholder="Last name"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Email Address</label>
                                <div className="flex items-center text-sm font-semibold text-gray-900 bg-gray-100 px-4 h-[52px] rounded-xl border border-gray-100 cursor-not-allowed opacity-70">
                                    <Mail className="h-4 w-4 text-[#cca550] mr-3 flex-shrink-0" />
                                    {email || 'Not available'}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">Phone Number</label>
                                <div className="flex items-center bg-gray-50 px-4 h-[52px] rounded-xl border border-gray-100 focus-within:border-[#CCA860] transition-colors">
                                    <Phone className="h-4 w-4 text-[#cca550] mr-3 flex-shrink-0" />
                                    <input
                                        type="tel"
                                        value={form.phone}
                                        onChange={e => setForm(prev => ({ ...prev, phone: e.target.value }))}
                                        className="flex-1 text-sm font-semibold text-gray-900 bg-transparent outline-none"
                                        placeholder="Phone number"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5 md:col-span-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wide">ZIP / Location</label>
                                <div className="flex items-center bg-gray-50 px-4 h-[52px] rounded-xl border border-gray-100 focus-within:border-[#CCA860] transition-colors">
                                    <MapPin className="h-4 w-4 text-[#cca550] mr-3 flex-shrink-0" />
                                    <input
                                        type="text"
                                        value={form.zip}
                                        onChange={e => setForm(prev => ({ ...prev, zip: e.target.value }))}
                                        className="flex-1 text-sm font-semibold text-gray-900 bg-transparent outline-none"
                                        placeholder="ZIP code or location"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end">
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="bg-[#CCA860] hover:bg-[#b89445] text-[#1c212d] px-8 h-[52px] rounded-xl font-bold text-sm shadow-sm transition-colors cursor-pointer disabled:opacity-60"
                        >
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </div>

                {/* Preferences */}
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden p-8">
                    <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
                        <h2 className="text-xl font-bold text-gray-900">Email Notification Preferences</h2>
                        {prefSaving && <span className="text-xs text-gray-400 font-semibold">Saving...</span>}
                        {prefFeedback && <span className={`text-xs font-bold ${prefFeedback.type === 'success' ? 'text-green-600' : 'text-red-500'}`}>{prefFeedback.msg}</span>}
                    </div>

                    <div className="space-y-4">
                        {[
                            { key: 'account_updates',       label: 'Account Updates',         desc: 'Application status, approval, and account changes.' },
                            { key: 'project_updates',       label: 'Project & Quote Updates',  desc: 'New contractor recommendations and project status changes.' },
                            { key: 'payment_notifications', label: 'Payment Notifications',    desc: 'Billing confirmations and payment reminders.' },
                            { key: 'marketing',             label: 'Tips & Promotions',        desc: 'Helpful tips and occasional promotional emails.' },
                        ].map(({ key, label, desc }) => (
                            <div key={key} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                <div>
                                    <h3 className="font-bold text-gray-900 text-sm">{label}</h3>
                                    <p className="text-xs font-medium text-gray-500 mt-0.5">{desc}</p>
                                </div>
                                <button
                                    onClick={() => handlePrefToggle(key)}
                                    className={`relative inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full transition-colors focus:outline-none cursor-pointer ${prefs[key] ? 'bg-[#CCA860]' : 'bg-gray-200'}`}
                                >
                                    <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${prefs[key] ? 'translate-x-6' : 'translate-x-1'}`} />
                                </button>
                            </div>
                        ))}
                    </div>
                    <p className="text-xs text-gray-400 mt-4 font-medium">Preferences are saved automatically when you toggle them.</p>
                </div>

                <div className="flex justify-start">
                    <button
                        onClick={handleSignOut}
                        className="bg-transparent text-[#e53e3e] hover:bg-red-50 h-[52px] px-6 rounded-xl font-bold text-sm transition-colors flex items-center justify-center cursor-pointer border border-red-100"
                    >
                        <LogOut className="h-[18px] w-[18px] mr-2" />
                        Sign Out
                    </button>
                </div>
            </div>
        </div>
    );
}
