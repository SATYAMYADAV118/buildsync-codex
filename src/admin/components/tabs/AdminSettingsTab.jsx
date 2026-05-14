import React, { useState, useEffect } from 'react';
import { Save, Plus, Trash2, MapPin, Settings as SettingsIcon, Mail, Database, RefreshCw } from 'lucide-react';

export default function AdminSettingsTab() {
    const [settings, setSettings] = useState({
        allowedZips: [],
        projectTypes: [],
        adminEmail: '',
        featuredCards: {
            enabled: false,
            limit: 8,
            priorityOrder: []
        }
    });
    const [approvedContractors, setApprovedContractors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [demoFeedback, setDemoFeedback] = useState(null);

    // For new input
    const [newZip, setNewZip] = useState('');
    const [bulkZipsText, setBulkZipsText] = useState('');
    const [zipImportFeedback, setZipImportFeedback] = useState(null);
    const [newType, setNewType] = useState({ name: '', status: 'active' });

    const normalizeZipToken = (value) => String(value || '')
        .trim()
        .replace(/[^a-zA-Z0-9-]/g, '')
        .toUpperCase();

    const parseZipTokens = (raw) => {
        if (!raw) return [];
        const blocked = new Set(['zip', 'zipcode', 'postal', 'postalcode']);
        return Array.from(
            new Set(
                String(raw)
                    .split(/[\n,;|\t ]+/)
                    .map(normalizeZipToken)
                    .filter((t) => t.length >= 3)
                    .filter((t) => !blocked.has(t.toLowerCase()))
            )
        );
    };

    const normalizeZipArray = (arr) => {
        if (!Array.isArray(arr)) return [];
        const merged = [];
        arr.forEach((value) => {
            parseZipTokens(String(value || '')).forEach((zip) => merged.push(zip));
        });
        return Array.from(new Set(merged));
    };

    useEffect(() => {
        Promise.all([
            fetch('/wp-json/buildsyn/v1/settings').then(res => res.json()),
            fetch('/wp-json/buildsyn/v1/contractors?status=approved').then(res => res.ok ? res.json() : [])
        ])
            .then(([settingsData, contractorsData]) => {
                setSettings({
                    allowedZips: normalizeZipArray(settingsData?.allowedZips || []),
                    projectTypes: settingsData?.projectTypes || [],
                    adminEmail: settingsData?.adminEmail || '',
                    featuredCards: {
                        enabled: !!settingsData?.featuredCards?.enabled,
                        limit: Number(settingsData?.featuredCards?.limit || 8),
                        priorityOrder: Array.isArray(settingsData?.featuredCards?.priorityOrder) ? settingsData.featuredCards.priorityOrder.map(Number).filter(Boolean) : []
                    }
                });
                setApprovedContractors(Array.isArray(contractorsData) ? contractorsData : []);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const featuredSettings = settings.featuredCards || { enabled: false, limit: 8, priorityOrder: [] };
    const setFeaturedSettings = (patch) => {
        setSettings((prev) => ({
            ...prev,
            featuredCards: {
                enabled: !!prev.featuredCards?.enabled,
                limit: Number(prev.featuredCards?.limit || 8),
                priorityOrder: Array.isArray(prev.featuredCards?.priorityOrder) ? prev.featuredCards.priorityOrder : [],
                ...patch
            }
        }));
    };

    const priorityOrder = Array.isArray(featuredSettings.priorityOrder) ? featuredSettings.priorityOrder : [];
    const prioritySet = new Set(priorityOrder.map(Number));
    const prioritizedContractors = priorityOrder
        .map((id) => approvedContractors.find((c) => Number(c.id) === Number(id)))
        .filter(Boolean);
    const unprioritizedContractors = approvedContractors.filter((c) => !prioritySet.has(Number(c.id)));

    const addPriorityContractor = (id) => {
        const numeric = Number(id);
        if (!numeric || prioritySet.has(numeric)) return;
        setFeaturedSettings({ priorityOrder: [...priorityOrder, numeric] });
    };
    const removePriorityContractor = (id) => {
        const numeric = Number(id);
        setFeaturedSettings({ priorityOrder: priorityOrder.filter((x) => Number(x) !== numeric) });
    };
    const movePriorityContractor = (id, direction) => {
        const numeric = Number(id);
        const idx = priorityOrder.findIndex((x) => Number(x) === numeric);
        if (idx < 0) return;
        const target = direction === 'up' ? idx - 1 : idx + 1;
        if (target < 0 || target >= priorityOrder.length) return;
        const next = [...priorityOrder];
        const tmp = next[idx];
        next[idx] = next[target];
        next[target] = tmp;
        setFeaturedSettings({ priorityOrder: next });
    };

    const saveSettings = async () => {
        setSaving(true);
        try {
            const payload = {
                ...settings,
                allowedZips: normalizeZipArray(settings.allowedZips)
            };
            const res = await fetch('/wp-json/buildsyn/v1/admin/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (res.ok) {
                setDemoFeedback({ type: 'success', msg: 'Settings saved successfully!' });
            } else {
                setDemoFeedback({ type: 'error', msg: 'Failed to save settings.' });
            }
        } catch (e) {
            console.error(e);
            setDemoFeedback({ type: 'error', msg: 'Failed to save settings.' });
        }
        setSaving(false);
        setTimeout(() => setDemoFeedback(null), 3000);
    };

    const importDemo = async () => {
        setDemoFeedback({ type: 'loading', msg: 'Importing demo data...' });
        try {
            const res = await fetch('/wp-json/buildsyn/v1/admin/import-demo', { method: 'POST' });
            if (res.ok) {
                setDemoFeedback({ type: 'success', msg: 'Demo data imported! Reloading...' });
                setTimeout(() => window.location.reload(), 1200);
            } else {
                setDemoFeedback({ type: 'error', msg: 'Failed to import demo data.' });
            }
        } catch (e) {
            setDemoFeedback({ type: 'error', msg: 'An error occurred.' });
        }
    };

    const resetData = async () => {
        if (!window.confirm('Are you sure you want to delete ALL data? This cannot be undone.')) return;
        setDemoFeedback({ type: 'loading', msg: 'Resetting data...' });
        try {
            const res = await fetch('/wp-json/buildsyn/v1/admin/reset-data', { method: 'POST' });
            if (res.ok) {
                setDemoFeedback({ type: 'success', msg: 'Data reset. Reloading...' });
                setTimeout(() => window.location.reload(), 1200);
            } else {
                setDemoFeedback({ type: 'error', msg: 'Failed to reset data.' });
            }
        } catch (e) {
            setDemoFeedback({ type: 'error', msg: 'An error occurred.' });
        }
    };

    const addZip = () => {
        const incoming = parseZipTokens(newZip);
        if (incoming.length === 0) return;
        const existing = new Set(normalizeZipArray(settings.allowedZips));
        const merged = [...normalizeZipArray(settings.allowedZips)];
        incoming.forEach((zip) => {
            if (!existing.has(zip)) {
                merged.push(zip);
                existing.add(zip);
            }
        });
        setSettings({ ...settings, allowedZips: merged });
        setNewZip('');
    };

    const addBulkZips = () => {
        const incoming = parseZipTokens(bulkZipsText);
        if (incoming.length === 0) {
            setZipImportFeedback({ type: 'error', msg: 'No valid ZIP codes found in pasted text.' });
            setTimeout(() => setZipImportFeedback(null), 3000);
            return;
        }
        const existing = new Set(normalizeZipArray(settings.allowedZips));
        const merged = [...normalizeZipArray(settings.allowedZips)];
        let added = 0;
        incoming.forEach((zip) => {
            if (!existing.has(zip)) {
                merged.push(zip);
                existing.add(zip);
                added += 1;
            }
        });
        setSettings({ ...settings, allowedZips: merged });
        setBulkZipsText('');
        setZipImportFeedback({ type: 'success', msg: `Added ${added} ZIP code(s).` });
        setTimeout(() => setZipImportFeedback(null), 3000);
    };

    const importZipSheet = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        try {
            const text = await file.text();
            const incoming = parseZipTokens(text);
            if (incoming.length === 0) {
                setZipImportFeedback({ type: 'error', msg: 'No valid ZIP codes found in file.' });
                setTimeout(() => setZipImportFeedback(null), 3000);
                return;
            }
            const existing = new Set(normalizeZipArray(settings.allowedZips));
            const merged = [...normalizeZipArray(settings.allowedZips)];
            let added = 0;
            incoming.forEach((zip) => {
                if (!existing.has(zip)) {
                    merged.push(zip);
                    existing.add(zip);
                    added += 1;
                }
            });
            setSettings({ ...settings, allowedZips: merged });
            setZipImportFeedback({ type: 'success', msg: `Imported ${added} ZIP code(s) from file.` });
        } catch (e) {
            setZipImportFeedback({ type: 'error', msg: 'Failed to read ZIP import file.' });
        }
        setTimeout(() => setZipImportFeedback(null), 3000);
    };

    const removeZip = (zip) => {
        setSettings({
            ...settings,
            allowedZips: settings.allowedZips.filter(z => z !== zip)
        });
    };

    const addProjectType = () => {
        if (newType.name.trim()) {
            setSettings({
                ...settings,
                projectTypes: [
                    ...settings.projectTypes,
                    { id: Date.now().toString(), name: newType.name.trim(), status: newType.status }
                ]
            });
            setNewType({ name: '', status: 'active' });
        }
    };

    const removeProjectType = (id) => {
        setSettings({
            ...settings,
            projectTypes: settings.projectTypes.filter(pt => pt.id !== id)
        });
    };

    const updateProjectTypeStatus = (id, newStatus) => {
        setSettings({
            ...settings,
            projectTypes: settings.projectTypes.map(pt => pt.id === id ? { ...pt, status: newStatus } : pt)
        });
    };

    if (loading) {
        return <div className="p-10 text-center flex-1">Loading settings...</div>;
    }

    return (
        <div className="flex-1 overflow-y-auto bg-gray-50/50 p-6 sm:p-10 fade-in">
            <div className="max-w-4xl mx-auto space-y-8">

                <div className="flex justify-between items-center mb-8 gap-4">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                            <SettingsIcon className="h-6 w-6 text-[#cca550]" />
                            Platform Settings
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">Manage allowed service areas and project types.</p>
                    </div>
                    <button
                        onClick={saveSettings}
                        disabled={saving}
                        className="bg-black hover:bg-gray-800 text-white px-6 py-2.5 rounded-xl text-sm font-bold flex items-center shadow-sm disabled:opacity-50 transition-colors"
                    >
                        {saving ? 'Saving...' : (
                            <>
                                <Save className="h-4 w-4 mr-2" /> Save Changes
                            </>
                        )}
                    </button>
                </div>

                {demoFeedback && (
                    <div className={`mb-6 px-4 py-3 rounded-xl text-sm font-bold ${
                        demoFeedback.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        demoFeedback.type === 'error'   ? 'bg-red-50 text-red-600 border border-red-200' :
                        'bg-blue-50 text-blue-600 border border-blue-200'
                    }`}>
                        {demoFeedback.msg}
                    </div>
                )}

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8 max-w-2xl">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                        <div className="h-10 w-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500">
                            <Mail className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-900">Admin Notification Email</h3>
                            <p className="text-xs font-semibold text-gray-500">Where all incoming system alerts will be sent.</p>
                        </div>
                    </div>
                    <div>
                        <input
                            type="email"
                            value={settings.adminEmail || ''}
                            onChange={(e) => setSettings({ ...settings, adminEmail: e.target.value })}
                            placeholder="e.g. admin@buildsync.com"
                            className="w-full h-12 px-4 border border-gray-200 rounded-lg text-sm font-semibold focus:border-[#cca550] outline-none"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                    {/* Location Settings */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                            <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-500">
                                <MapPin className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900">Allowed Service Areas</h3>
                                <p className="text-xs font-semibold text-gray-500">ZIP codes open for homeowner requests.</p>
                            </div>
                        </div>

                        <div className="flex gap-2 mb-6">
                            <input
                                type="text"
                                value={newZip}
                                onChange={(e) => setNewZip(e.target.value)}
                                placeholder="Enter ZIP code"
                                className="flex-1 h-10 px-3 border border-gray-200 rounded-lg text-sm focus:border-[#cca550] outline-none"
                            />
                            <button onClick={addZip} className="bg-blue-50 text-blue-600 hover:bg-blue-100 px-4 h-10 rounded-lg font-bold text-sm flex items-center transition-colors">
                                <Plus className="h-4 w-4 mr-1" /> Add
                            </button>
                        </div>

                        <div className="mb-4">
                            <label className="block text-xs font-bold text-gray-700 mb-2">Paste Multiple ZIP Codes</label>
                            <textarea
                                value={bulkZipsText}
                                onChange={(e) => setBulkZipsText(e.target.value)}
                                placeholder="Example: 10001, 90210, 30301 or one ZIP per line"
                                className="w-full min-h-[84px] p-3 border border-gray-200 rounded-lg text-sm focus:border-[#cca550] outline-none"
                            />
                            <div className="mt-2 flex items-center justify-between gap-2">
                                <p className="text-[11px] font-semibold text-gray-500">Supports comma, space, or new-line separated ZIPs.</p>
                                <button onClick={addBulkZips} className="bg-blue-50 text-blue-600 hover:bg-blue-100 px-3 h-8 rounded-lg font-bold text-xs transition-colors">
                                    Add All
                                </button>
                            </div>
                        </div>

                        <div className="mb-6">
                            <label className="block text-xs font-bold text-gray-700 mb-2">Import ZIP Sheet (.csv / .txt)</label>
                            <div className="flex items-center gap-3">
                                <label className="bg-gray-100 hover:bg-gray-200 px-3 h-9 rounded-lg text-xs font-bold text-gray-700 flex items-center cursor-pointer transition-colors">
                                    Choose File
                                    <input type="file" accept=".csv,.txt" className="hidden" onChange={importZipSheet} />
                                </label>
                                <p className="text-[11px] font-semibold text-gray-500">Format: `zip` column or plain ZIP list (e.g. `10001,90210,30301`).</p>
                            </div>
                        </div>

                        {zipImportFeedback && (
                            <div className={`mb-4 px-3 py-2 rounded-lg text-xs font-bold ${
                                zipImportFeedback.type === 'success'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-red-50 text-red-600 border border-red-200'
                            }`}>
                                {zipImportFeedback.msg}
                            </div>
                        )}

                        <div className="flex flex-wrap gap-2">
                            {settings.allowedZips.length === 0 ? (
                                <p className="text-xs text-gray-400">All regions allowed (no restrictions).</p>
                            ) : (
                                settings.allowedZips.map(zip => (
                                    <div key={zip} className="bg-gray-100 px-3 py-1.5 rounded-lg flex items-center text-sm font-bold text-gray-700">
                                        {zip}
                                        <button onClick={() => removeZip(zip)} className="ml-2 text-gray-400 hover:text-red-500 transition-colors">
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Project Types Settings */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                            <div className="h-10 w-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-500">
                                <SettingsIcon className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900">Project Types</h3>
                                <p className="text-xs font-semibold text-gray-500">Manage categories shown in the homeowner form.</p>
                            </div>
                        </div>

                        <div className="flex gap-2 mb-6">
                            <input
                                type="text"
                                value={newType.name}
                                onChange={(e) => setNewType({ ...newType, name: e.target.value })}
                                placeholder="Category Name"
                                className="flex-1 h-10 px-3 border border-gray-200 rounded-lg text-sm focus:border-[#cca550] outline-none"
                            />
                            <select
                                value={newType.status}
                                onChange={(e) => setNewType({ ...newType, status: e.target.value })}
                                className="h-10 px-3 border border-gray-200 rounded-lg text-sm outline-none bg-white"
                            >
                                <option value="active">Active</option>
                                <option value="coming_soon">Coming Soon</option>
                            </select>
                            <button onClick={addProjectType} className="bg-purple-50 text-purple-600 hover:bg-purple-100 px-4 h-10 rounded-lg font-bold text-sm flex items-center transition-colors">
                                <Plus className="h-4 w-4 mr-1" /> Add
                            </button>
                        </div>

                        <div className="space-y-2">
                            {settings.projectTypes.map(pt => (
                                <div key={pt.id} className="flex items-center justify-between border border-gray-100 p-3 rounded-lg">
                                    <span className="font-bold text-sm text-gray-800">{pt.name}</span>
                                    <div className="flex items-center gap-3">
                                        <select
                                            value={pt.status}
                                            onChange={(e) => updateProjectTypeStatus(pt.id, e.target.value)}
                                            className={`text-xs font-bold px-2 py-1 rounded outline-none border-none ${pt.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}
                                        >
                                            <option value="active">Active</option>
                                            <option value="coming_soon">Coming Soon</option>
                                        </select>
                                        <button onClick={() => removeProjectType(pt.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {settings.projectTypes.length === 0 && (
                                <p className="text-xs text-gray-400">No project types defined yet.</p>
                            )}
                        </div>
                    </div>

                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                        <div className="h-10 w-10 rounded-xl bg-[#fcfaf5] flex items-center justify-center text-[#cca550]">
                            <SettingsIcon className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-900">Landing Featured Contractor Cards</h3>
                            <p className="text-xs font-semibold text-gray-500">Control dynamic cards block visibility, limit, and contractor priority order.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        <label className="flex items-center justify-between border border-gray-200 rounded-lg px-4 h-12">
                            <span className="text-sm font-bold text-gray-800">Enable Dynamic Cards</span>
                            <input
                                type="checkbox"
                                checked={!!featuredSettings.enabled}
                                onChange={(e) => setFeaturedSettings({ enabled: e.target.checked })}
                                className="h-4 w-4"
                            />
                        </label>
                        <label className="flex items-center justify-between border border-gray-200 rounded-lg px-4 h-12">
                            <span className="text-sm font-bold text-gray-800">Cards Limit</span>
                            <input
                                type="number"
                                min={1}
                                max={100}
                                value={featuredSettings.limit || 8}
                                onChange={(e) => setFeaturedSettings({ limit: Math.max(1, Number(e.target.value) || 1) })}
                                className="w-20 h-8 px-2 border border-gray-200 rounded text-sm font-semibold text-right"
                            />
                        </label>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div>
                            <h4 className="text-sm font-bold text-gray-900 mb-3">Priority Order (Top shows first)</h4>
                            <div className="border border-gray-100 rounded-lg p-3 space-y-2 min-h-[120px]">
                                {prioritizedContractors.length === 0 ? (
                                    <p className="text-xs text-gray-400">No priority set. Fallback sorting uses reviews/rating.</p>
                                ) : prioritizedContractors.map((c, idx) => (
                                    <div key={c.id} className="flex items-center justify-between border border-gray-100 rounded-md px-3 py-2">
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">{idx + 1}. {c.name || c.company}</p>
                                            <p className="text-xs text-gray-500">{c.trade || 'Contractor'} · {c.reviews || 0} reviews</p>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <button onClick={() => movePriorityContractor(c.id, 'up')} className="px-2 py-1 text-xs font-bold border border-gray-200 rounded">↑</button>
                                            <button onClick={() => movePriorityContractor(c.id, 'down')} className="px-2 py-1 text-xs font-bold border border-gray-200 rounded">↓</button>
                                            <button onClick={() => removePriorityContractor(c.id)} className="px-2 py-1 text-xs font-bold border border-red-200 text-red-600 rounded">Remove</button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h4 className="text-sm font-bold text-gray-900 mb-3">Approved Contractors</h4>
                            <div className="border border-gray-100 rounded-lg p-3 space-y-2 max-h-[260px] overflow-y-auto">
                                {unprioritizedContractors.length === 0 ? (
                                    <p className="text-xs text-gray-400">All approved contractors are already prioritized.</p>
                                ) : unprioritizedContractors.map((c) => (
                                    <div key={c.id} className="flex items-center justify-between border border-gray-100 rounded-md px-3 py-2">
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">{c.name || c.company}</p>
                                            <p className="text-xs text-gray-500">{c.trade || 'Contractor'} · {c.reviews || 0} reviews</p>
                                        </div>
                                        <button
                                            onClick={() => addPriorityContractor(c.id)}
                                            className="px-2 py-1 text-xs font-bold border border-[#cca550]/40 text-[#cca550] rounded"
                                        >
                                            Add
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Demo / Data Management */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
                        <div className="h-10 w-10 rounded-xl bg-gray-100 flex items-center justify-center text-gray-600">
                            <Database className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-900">Data Management</h3>
                            <p className="text-xs font-semibold text-gray-500">Import sample data or reset the platform for a fresh start.</p>
                        </div>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <button
                            onClick={importDemo}
                            className="flex-1 flex items-center justify-center gap-2 bg-[#CCA860] hover:bg-[#b89445] text-white h-[48px] rounded-xl font-bold text-sm shadow-sm transition-colors"
                        >
                            <Database className="h-4 w-4" /> Import Demo Data
                        </button>
                        <button
                            onClick={resetData}
                            className="flex-1 flex items-center justify-center gap-2 bg-white border border-red-200 text-red-600 hover:bg-red-50 h-[48px] rounded-xl font-bold text-sm transition-colors"
                        >
                            <RefreshCw className="h-4 w-4" /> Reset All Data
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
}
