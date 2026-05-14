import React, { useState, useEffect } from 'react';
import { Save, Bell, MessageSquare, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

export default function SettingsTab({ contractor }) {
    const [emailNotifications, setEmailNotifications] = useState(true);
    const [smsAlerts, setSmsAlerts]                   = useState(false);
    const [loading, setLoading]                       = useState(true);
    const [saving, setSaving]                         = useState(false);
    const [feedback, setFeedback]                     = useState(null);

    // Load settings on mount
    useEffect(() => {
        if (!contractor?.user_id) {
            setLoading(false);
            return;
        }
        const fetchSettings = async () => {
            try {
                const res = await fetch(`/wp-json/buildsyn/v1/contractor/settings?user_id=${contractor.user_id}`);
                if (res.ok) {
                    const data = await res.json();
                    setEmailNotifications(!!data.emailNotifications);
                    setSmsAlerts(!!data.smsAlerts);
                }
            } catch (e) {
                console.error(e);
            }
            setLoading(false);
        };
        fetchSettings();
    }, [contractor?.user_id]);

    if (!contractor) {
        return (
            <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto pb-20 fade-in text-center text-gray-500 font-bold">
                Contractor profile not found yet. Complete onboarding first.
            </div>
        );
    }

    const handleSave = async () => {
        setSaving(true);
        setFeedback(null);
        try {
            const res = await fetch('/wp-json/buildsyn/v1/contractor/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: contractor?.user_id,
                    emailNotifications,
                    smsAlerts
                })
            });
            if (res.ok) {
                setFeedback({ type: 'success', msg: 'Preferences saved successfully.' });
            } else {
                setFeedback({ type: 'error', msg: 'Failed to save preferences. Please try again.' });
            }
        } catch (e) {
            console.error(e);
            setFeedback({ type: 'error', msg: 'An error occurred. Please try again.' });
        }
        setSaving(false);
        setTimeout(() => setFeedback(null), 4000);
    };

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto space-y-6 lg:space-y-8 pb-20 fade-in">

            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight mb-1">Settings</h1>
                <p className="text-sm text-gray-500 font-medium">Manage your platform preferences and notification settings.</p>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-16 text-gray-400">
                    <Loader2 className="h-6 w-6 animate-spin mr-3" />
                    <span className="font-semibold text-sm">Loading settings...</span>
                </div>
            ) : (
                <>
                    {/* Notifications Card */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-8 py-6 border-b border-gray-100">
                            <h2 className="text-base font-bold text-gray-900 mb-1">Notifications</h2>
                            <p className="text-sm text-gray-500">Choose how we contact you when you receive new leads or updates.</p>
                        </div>

                        <div className="px-8 py-6 space-y-6">

                            {/* Email Notifications */}
                            <div className="flex items-center justify-between gap-6">
                                <div className="flex items-start gap-4">
                                    <div className="h-10 w-10 rounded-xl bg-[#CCA860]/10 flex items-center justify-center flex-shrink-0">
                                        <Bell className="h-5 w-5 text-[#CCA860]" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold text-gray-900">Email Notifications</h3>
                                        <p className="text-xs text-gray-500 font-medium mt-0.5">Receive an email when you get a new lead invite or status update.</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setEmailNotifications(v => !v)}
                                    className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                                        emailNotifications ? 'bg-[#CCA860]' : 'bg-gray-200'
                                    }`}
                                    role="switch"
                                    aria-checked={emailNotifications}
                                >
                                    <span
                                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ${
                                            emailNotifications ? 'translate-x-5' : 'translate-x-0'
                                        }`}
                                    />
                                </button>
                            </div>

                            <div className="border-t border-gray-100" />

                            {/* SMS Alerts */}
                            <div className="flex items-center justify-between gap-6">
                                <div className="flex items-start gap-4">
                                    <div className="h-10 w-10 rounded-xl bg-[#CCA860]/10 flex items-center justify-center flex-shrink-0">
                                        <MessageSquare className="h-5 w-5 text-[#CCA860]" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold text-gray-900">SMS Alerts</h3>
                                        <p className="text-xs text-gray-500 font-medium mt-0.5">Get text messages for urgent lead updates and new recommendations.</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setSmsAlerts(v => !v)}
                                    className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
                                        smsAlerts ? 'bg-[#CCA860]' : 'bg-gray-200'
                                    }`}
                                    role="switch"
                                    aria-checked={smsAlerts}
                                >
                                    <span
                                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ${
                                            smsAlerts ? 'translate-x-5' : 'translate-x-0'
                                        }`}
                                    />
                                </button>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="px-8 py-5 bg-gray-50/60 border-t border-gray-100 flex items-center justify-between">
                            {feedback ? (
                                <div className={`flex items-center gap-2 text-sm font-semibold ${
                                    feedback.type === 'success' ? 'text-emerald-600' : 'text-red-600'
                                }`}>
                                    {feedback.type === 'success'
                                        ? <CheckCircle className="h-4 w-4" />
                                        : <AlertCircle className="h-4 w-4" />
                                    }
                                    {feedback.msg}
                                </div>
                            ) : (
                                <span />
                            )}
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="bg-[#CCA860] hover:bg-[#b89445] text-white px-6 h-[42px] rounded-xl font-bold text-sm shadow-sm transition-colors flex items-center gap-2 disabled:opacity-60"
                            >
                                {saving ? (
                                    <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</>
                                ) : (
                                    <><Save className="h-4 w-4" /> Save Preferences</>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Account Info Card */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                        <div className="px-8 py-6 border-b border-gray-100">
                            <h2 className="text-base font-bold text-gray-900 mb-1">Account</h2>
                            <p className="text-sm text-gray-500">Your account details and membership information.</p>
                        </div>
                        <div className="px-8 py-6 space-y-4">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-semibold text-gray-500">Name</span>
                                <span className="text-sm font-bold text-gray-900">{contractor?.name || '—'}</span>
                            </div>
                            <div className="border-t border-gray-100" />
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-semibold text-gray-500">Email</span>
                                <span className="text-sm font-bold text-gray-900">{contractor?.email || '—'}</span>
                            </div>
                            <div className="border-t border-gray-100" />
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-semibold text-gray-500">Trade</span>
                                <span className="text-sm font-bold text-gray-900">{contractor?.trade || '—'}</span>
                            </div>
                            <div className="border-t border-gray-100" />
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-semibold text-gray-500">Status</span>
                                <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                                    contractor?.status === 'approved'
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                        : contractor?.status === 'pending'
                                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                        : 'bg-red-50 text-red-600 border border-red-200'
                                }`}>
                                    {contractor?.status ? contractor.status.charAt(0).toUpperCase() + contractor.status.slice(1) : '—'}
                                </span>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
