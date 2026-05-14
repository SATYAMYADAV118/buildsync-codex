import React, { useState, useEffect } from 'react';
import {
    ShieldCheck,
    MapPin,
    Mail,
    Phone,
    Building2,
    Calendar,
    ChevronLeft,
    Check,
    X
} from 'lucide-react';

export default function RecommendedTab({ contractor }) {
    const [selectedLead, setSelectedLead] = useState(null);
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [feedback, setFeedback] = useState(null);

    useEffect(() => {
        if (!contractor?.id) return;
        const fetchLeads = async () => {
            try {
                const res = await fetch(`/wp-json/buildsyn/v1/homeowners?contractor_id=${contractor.id}`);
                if (res.ok) setLeads(await res.json());
            } catch (e) {
                console.error(e);
            }
            setLoading(false);
        };
        fetchLeads();
    }, [contractor?.id]);

    const handleUpdateStatus = async (inviteId, newStatus) => {
        setActionLoading(true);
        setFeedback(null);
        try {
            const res = await fetch(`/wp-json/buildsyn/v1/invites/${inviteId}/status`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            });
            if (res.ok) {
                setLeads(prev => prev.map(l =>
                    l.invite_id === inviteId ? { ...l, status: newStatus } : l
                ));
                setFeedback({
                    type: 'success',
                    msg: newStatus === 'accepted' ? 'Lead accepted! You can now contact the homeowner.' : 'Lead declined.'
                });
                setTimeout(() => {
                    setSelectedLead(null);
                    setFeedback(null);
                }, 2000);
            } else {
                setFeedback({ type: 'error', msg: 'Failed to update lead status.' });
            }
        } catch (e) {
            console.error(e);
            setFeedback({ type: 'error', msg: 'An error occurred.' });
        }
        setActionLoading(false);
    };

    const recommendedLeads = leads.filter(l => l.status === 'recommended');

    // ── Detail View ──────────────────────────────────────────────────────────────
    if (selectedLead) {
        return (
            <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto pb-20 fade-in">
                <button
                    onClick={() => { setSelectedLead(null); setFeedback(null); }}
                    className="flex items-center text-sm font-semibold text-gray-700 hover:text-gray-900 mb-6 transition-colors"
                >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Back
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-[2.5fr_1fr] gap-8">

                    <div className="bg-[#fdfbfa] rounded-3xl border border-[#f5ede3] shadow-sm flex flex-col overflow-hidden">
                        <div className="p-8 flex flex-col md:flex-row gap-8">
                            <div className="w-full md:w-[280px] h-[180px] rounded-2xl overflow-hidden flex-shrink-0">
                                <img
                                    src={selectedLead.image || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=600'}
                                    alt="Project"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h1 className="text-xl font-bold text-gray-900 tracking-tight mb-1">{selectedLead.projectTitle}</h1>
                                        <p className="text-xs font-semibold text-gray-500">{selectedLead.submitted}</p>
                                    </div>
                                    <span className="bg-amber-50 border border-amber-200 text-amber-700 px-3 py-1 rounded-full text-[11px] font-bold">
                                        New Lead
                                    </span>
                                </div>
                                <div className="space-y-3 mt-6">
                                    <div className="flex items-center text-sm font-semibold text-gray-700">
                                        <MapPin className="h-4 w-4 mr-3 text-[#CCA860]" /> {selectedLead.location}
                                    </div>
                                    <div className="flex items-center text-sm font-semibold text-gray-700">
                                        <Building2 className="h-4 w-4 mr-3 text-[#CCA860]" /> {selectedLead.size}
                                    </div>
                                    <div className="flex items-center text-sm font-semibold text-gray-700">
                                        <Calendar className="h-4 w-4 mr-3 text-[#CCA860]" /> {selectedLead.timeline}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="border-t border-[#f5ede3] px-8 py-6 bg-[#fdfbfa] flex-1">
                            <p className="text-sm text-gray-700 leading-relaxed font-medium">
                                {selectedLead.description || 'No description provided.'}
                            </p>

                            {feedback && (
                                <div className={`mt-6 px-4 py-3 rounded-xl text-sm font-bold ${
                                    feedback.type === 'success'
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                        : 'bg-red-50 text-red-600 border border-red-200'
                                }`}>
                                    {feedback.msg}
                                </div>
                            )}

                            <div className="flex items-center gap-4 mt-8">
                                <button
                                    onClick={() => handleUpdateStatus(selectedLead.invite_id, 'rejected')}
                                    disabled={actionLoading}
                                    className="flex-1 border border-gray-200 text-gray-600 hover:bg-gray-50 h-[52px] rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    <X className="h-4 w-4" />
                                    Pass Lead
                                </button>
                                <button
                                    onClick={() => handleUpdateStatus(selectedLead.invite_id, 'accepted')}
                                    disabled={actionLoading}
                                    className="flex-1 bg-[#CCA860] hover:bg-[#b89445] text-white h-[52px] rounded-xl font-bold text-sm shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    <Check className="h-4 w-4" />
                                    {actionLoading ? 'Processing...' : 'Accept & Contact'}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Owner card */}
                    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8 flex flex-col items-center text-center">
                        {selectedLead.owner?.avatar ? (
                            <img src={selectedLead.owner.avatar} alt="Owner" className="h-20 w-20 rounded-full object-cover border-2 border-white shadow mb-4" />
                        ) : (
                            <div className="h-20 w-20 rounded-full bg-[#CCA860]/10 flex items-center justify-center text-[#CCA860] font-bold text-2xl mb-4">
                                {(selectedLead.owner?.name || 'H').charAt(0)}
                            </div>
                        )}
                        <h3 className="text-base font-bold text-gray-900 mb-6">{selectedLead.owner?.name || 'Homeowner'}</h3>
                        <div className="w-full space-y-3 text-left">
                            <div className="flex items-center text-xs font-semibold text-gray-700">
                                <Mail className="h-4 w-4 mr-3 text-gray-500 flex-shrink-0" />
                                <a href={`mailto:${selectedLead.owner?.email}`} className="truncate hover:text-[#CCA860]">{selectedLead.owner?.email}</a>
                            </div>
                            <div className="flex items-center text-xs font-semibold text-gray-700">
                                <Phone className="h-4 w-4 mr-3 text-gray-500 flex-shrink-0" />
                                <a href={`tel:${selectedLead.owner?.phone}`} className="hover:text-[#CCA860]">{selectedLead.owner?.phone}</a>
                            </div>
                            <div className="flex items-center text-xs font-semibold text-gray-700">
                                <MapPin className="h-4 w-4 mr-3 text-gray-500 flex-shrink-0" />
                                {selectedLead.owner?.zip}
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        );
    }

    // ── List View ────────────────────────────────────────────────────────────────
    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8 pb-20 fade-in">
            <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Recommended</h1>
                <span className="flex items-center bg-[#fcf8f3] text-gray-900 border border-[#f5ede3] px-3 py-1 rounded-full text-[11px] font-bold">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#CCA860] mr-1.5" /> Recommended by admin
                </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                    <div className="col-span-3 text-center text-gray-400 font-semibold text-sm py-10">Loading leads...</div>
                ) : recommendedLeads.length === 0 ? (
                    <div className="col-span-3 bg-white border border-dashed border-gray-200 rounded-2xl p-12 text-center">
                        <p className="text-sm text-gray-400 font-semibold">No recommended leads right now.</p>
                        <p className="text-xs text-gray-400 mt-1">When the admin recommends you to a homeowner, it will appear here.</p>
                    </div>
                ) : recommendedLeads.map((lead) => (
                    <div key={lead.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col group transition-shadow hover:shadow-md">
                        <div className="relative h-52 overflow-hidden bg-gray-100">
                            <img
                                src={lead.image || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=600'}
                                alt="Lead"
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            <span className="absolute top-3 right-3 bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-bold px-2.5 py-1 rounded-full">
                                New
                            </span>
                        </div>
                        <div className="p-5 flex-1 flex flex-col justify-between">
                            <div>
                                <h3 className="font-bold text-gray-900 text-base mb-1">{lead.owner?.name || 'Home Owner'}</h3>
                                <p className="text-xs font-semibold text-gray-500 mb-3">{lead.projectTitle} <span className="mx-1.5 text-gray-200">|</span> {lead.timeline}</p>
                                <p className="text-xs text-gray-600 leading-relaxed">{lead.description?.substring(0, 100)}...</p>
                            </div>
                            <div className="mt-6 flex items-center gap-2">
                                <button
                                    onClick={() => setSelectedLead(lead)}
                                    className="flex-1 bg-[#CCA860] hover:bg-[#b89445] text-white py-2.5 rounded-lg font-bold text-sm shadow-sm transition-colors"
                                >
                                    View Details
                                </button>
                                <button
                                    onClick={() => handleUpdateStatus(lead.invite_id, 'accepted')}
                                    className="h-10 w-10 flex-shrink-0 border border-[#CCA860]/30 rounded-lg flex items-center justify-center text-[#CCA860] hover:bg-[#CCA860]/5 transition-colors bg-white"
                                    title="Accept quickly"
                                >
                                    <Check className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
