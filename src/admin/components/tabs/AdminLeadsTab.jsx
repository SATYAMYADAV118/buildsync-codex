import React, { useState, useEffect } from 'react';
import {
    Building2,
    MapPin,
    Calendar,
    Mail,
    Phone,
    ChevronLeft,
    X,
    User
} from 'lucide-react';

export default function AdminLeadsTab() {
    const [selectedLead, setSelectedLead] = useState(null);
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);

    // Separate state: which lead is being recommended (without navigating to detail)
    const [recommendingLead, setRecommendingLead] = useState(null);
    const [contractors, setContractors] = useState([]);
    const [selectedContractor, setSelectedContractor] = useState('');
    const [recommending, setRecommending] = useState(false);
    const [recommendFeedback, setRecommendFeedback] = useState(null);

    // Contact modal state
    const [contactLead, setContactLead] = useState(null);

    // Recommended contractors for the detail view
    const [recommendedContractors, setRecommendedContractors] = useState([]);
    const [loadingRecommended, setLoadingRecommended] = useState(false);

    // Saved contractors (bookmarked by the homeowner)
    const [savedContractors, setSavedContractors] = useState([]);
    const [loadingSaved, setLoadingSaved] = useState(false);

    useEffect(() => {
        const fetchLeads = async () => {
            try {
                const [leadsRes, contractorsRes] = await Promise.all([
                    fetch('/wp-json/buildsyn/v1/homeowners'),
                    fetch('/wp-json/buildsyn/v1/contractors?status=approved')
                ]);
                if (leadsRes.ok) setLeads(await leadsRes.json());
                if (contractorsRes.ok) setContractors(await contractorsRes.json());
            } catch (e) {
                console.error(e);
            }
            setLoading(false);
        };
        fetchLeads();
    }, []);

    useEffect(() => {
        if (!selectedLead) return;

        setLoadingRecommended(true);
        fetch(`/wp-json/buildsyn/v1/projects/${selectedLead.id}/contractors`)
            .then(r => r.ok ? r.json() : [])
            .then(data => setRecommendedContractors(data))
            .catch(() => setRecommendedContractors([]))
            .finally(() => setLoadingRecommended(false));

        // Fetch homeowner's saved (bookmarked) contractors
        if (selectedLead.homeowner_id) {
            setLoadingSaved(true);
            fetch(`/wp-json/buildsyn/v1/homeowners/${selectedLead.homeowner_id}/saved`)
                .then(r => r.ok ? r.json() : [])
                .then(data => setSavedContractors(Array.isArray(data) ? data : []))
                .catch(() => setSavedContractors([]))
                .finally(() => setLoadingSaved(false));
        }
    }, [selectedLead?.id]);

    const handleRecommend = async (leadId) => {
        if (!selectedContractor) {
            setRecommendFeedback({ type: 'error', msg: 'Please select a contractor.' });
            return;
        }
        setRecommending(true);
        setRecommendFeedback(null);
        try {
            const res = await fetch(`/wp-json/buildsyn/v1/projects/${leadId}/invite`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contractorId: selectedContractor, status: 'recommended' })
            });
            if (res.ok) {
                setRecommendFeedback({ type: 'success', msg: 'Contractor recommended successfully!' });
                // Update the lead's hasRecommendation flag locally
                setLeads(prev => prev.map(l => l.id === leadId ? { ...l, hasRecommendation: true } : l));
                if (selectedLead?.id === leadId) {
                    setSelectedLead(prev => ({ ...prev, hasRecommendation: true }));
                    // Refresh recommended contractors list
                    fetch(`/wp-json/buildsyn/v1/projects/${leadId}/contractors`)
                        .then(r => r.ok ? r.json() : [])
                        .then(data => setRecommendedContractors(data))
                        .catch(() => {});
                }
                setTimeout(() => {
                    setRecommendingLead(null);
                    setSelectedContractor('');
                    setRecommendFeedback(null);
                }, 1500);
            } else {
                setRecommendFeedback({ type: 'error', msg: 'Failed to recommend contractor.' });
            }
        } catch (e) {
            console.error(e);
            setRecommendFeedback({ type: 'error', msg: 'An error occurred.' });
        }
        setRecommending(false);
    };

    // Recommend modal — used both from list and detail view
    const RecommendModal = ({ lead, onClose }) => (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center fade-in p-4">
            <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-xl">
                <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-bold text-gray-900">Recommend Contractor</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-700 transition-colors">
                        <X className="h-5 w-5" />
                    </button>
                </div>
                <p className="text-sm font-semibold text-gray-500 mb-2">Project: <span className="text-gray-800">{lead.projectTitle}</span></p>
                <p className="text-sm font-semibold text-gray-500 mb-6">Select an approved contractor to recommend.</p>

                <select
                    className="w-full bg-gray-50 border border-gray-200 text-gray-700 h-[52px] px-4 rounded-lg outline-none text-sm font-semibold mb-4 focus:border-[#CCA860]"
                    value={selectedContractor}
                    onChange={(e) => setSelectedContractor(e.target.value)}
                >
                    <option value="">Select a contractor...</option>
                    {contractors.map(c => (
                        <option key={c.id} value={c.id}>{c.name} — {c.trade}</option>
                    ))}
                </select>

                {recommendFeedback && (
                    <p className={`text-sm font-bold mb-4 ${recommendFeedback.type === 'success' ? 'text-emerald-600' : 'text-red-500'}`}>
                        {recommendFeedback.msg}
                    </p>
                )}

                <div className="flex gap-4 justify-end">
                    <button onClick={onClose} className="px-6 h-[44px] rounded-lg font-bold text-sm text-gray-600 hover:bg-gray-100 transition-colors">
                        Cancel
                    </button>
                    <button
                        onClick={() => handleRecommend(lead.id)}
                        disabled={recommending}
                        className="px-6 h-[44px] bg-[#CCA860] text-white rounded-lg font-bold text-sm hover:bg-[#b89445] transition-colors disabled:opacity-50"
                    >
                        {recommending ? 'Sending...' : 'Recommend'}
                    </button>
                </div>
            </div>
        </div>
    );

    // Contact modal — shows owner info
    const ContactModal = ({ lead, onClose }) => (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center fade-in p-4">
            <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-xl">
                <div className="flex justify-between items-start mb-6">
                    <h3 className="text-xl font-bold text-gray-900">Contact Details</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-700 transition-colors">
                        <X className="h-5 w-5" />
                    </button>
                </div>
                {lead.owner.avatar && (
                    <div className="flex justify-center mb-6">
                        <img src={lead.owner.avatar} alt="Owner" className="h-20 w-20 rounded-full object-cover border-2 border-[#CCA860]/20" />
                    </div>
                )}
                <h4 className="font-bold text-[18px] text-gray-900 text-center mb-6">{lead.owner.name}</h4>
                <div className="space-y-4">
                    <div className="flex items-center text-[13px] font-semibold text-gray-700 bg-gray-50 rounded-xl p-3">
                        <Mail className="h-4 w-4 mr-3 text-[#CCA860] flex-shrink-0" />
                        <a href={`mailto:${lead.owner.email}`} className="hover:text-[#CCA860] transition-colors truncate">{lead.owner.email}</a>
                    </div>
                    <div className="flex items-center text-[13px] font-semibold text-gray-700 bg-gray-50 rounded-xl p-3">
                        <Phone className="h-4 w-4 mr-3 text-[#CCA860] flex-shrink-0" />
                        <a href={`tel:${lead.owner.phone}`} className="hover:text-[#CCA860] transition-colors">{lead.owner.phone}</a>
                    </div>
                    <div className="flex items-center text-[13px] font-semibold text-gray-700 bg-gray-50 rounded-xl p-3">
                        <MapPin className="h-4 w-4 mr-3 text-[#CCA860] flex-shrink-0" />
                        <span>{lead.owner.zip}</span>
                    </div>
                </div>
                <a
                    href={`mailto:${lead.owner.email}`}
                    className="mt-6 w-full h-[48px] bg-[#CCA860] hover:bg-[#b89445] text-white rounded-xl font-bold text-[14px] shadow-sm transition-colors flex items-center justify-center"
                >
                    Send Email
                </a>
            </div>
        </div>
    );

    // --- Detail View ---
    if (selectedLead) {
        return (
            <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto pb-20 fade-in w-full">
                {recommendingLead && (
                    <RecommendModal
                        lead={recommendingLead}
                        onClose={() => { setRecommendingLead(null); setSelectedContractor(''); setRecommendFeedback(null); }}
                    />
                )}
                {contactLead && (
                    <ContactModal lead={contactLead} onClose={() => setContactLead(null)} />
                )}

                <button
                    onClick={() => setSelectedLead(null)}
                    className="flex items-center text-sm font-semibold text-gray-800 hover:text-gray-900 mb-6 transition-colors"
                >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Back
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-8 items-start">
                    {/* Left Column */}
                    <div className="bg-[#fdfaf5] rounded-3xl p-10 border border-[#CCA860]/10 shadow-sm relative">
                        <div className="flex flex-col md:flex-row gap-8 pb-8 border-b border-[#CCA860]/10 mb-8">
                            {selectedLead.image && (
                                <div className="w-full md:w-[240px] h-[160px] rounded-xl overflow-hidden flex-shrink-0 shadow-sm">
                                    <img src={selectedLead.image} alt="Project" className="w-full h-full object-cover" />
                                </div>
                            )}
                            <div className="flex-1">
                                <h2 className="text-[20px] font-bold text-gray-900 mb-1">{selectedLead.projectTitle}</h2>
                                <p className="text-[12px] font-semibold text-gray-500 mb-6">{selectedLead.submitted}</p>
                                <div className="space-y-2.5">
                                    <div className="flex items-center text-[13px] font-semibold text-gray-600">
                                        <MapPin className="h-4 w-4 mr-3 text-[#CCA860]" /> {selectedLead.location}
                                    </div>
                                    <div className="flex items-center text-[13px] font-semibold text-gray-600">
                                        <Building2 className="h-4 w-4 mr-3 text-[#CCA860]" /> {selectedLead.size}
                                    </div>
                                    <div className="flex items-center text-[13px] font-semibold text-gray-600">
                                        <Calendar className="h-4 w-4 mr-3 text-[#CCA860]" /> {selectedLead.timeline}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {selectedLead.hasRecommendation && (
                            <div className="absolute top-10 right-10">
                                <span className="bg-emerald-50 border border-emerald-200 px-4 py-1.5 rounded-2xl text-[12px] font-bold text-emerald-700 flex items-center shadow-sm">
                                    ✓ Contractor Recommended
                                </span>
                            </div>
                        )}

                        <p className="text-[14px] font-semibold text-[#1c212d] leading-relaxed">{selectedLead.description}</p>

                        <div className="flex gap-4 mt-12 justify-center">
                            <button
                                onClick={() => setRecommendingLead(selectedLead)}
                                className="bg-[#2d3748] hover:bg-[#1a202c] text-white px-10 h-[52px] rounded-lg font-bold text-[14px] shadow-sm transition-colors md:min-w-[180px]"
                            >
                                Recommend
                            </button>
                            <button
                                onClick={() => setContactLead(selectedLead)}
                                className="bg-[#CCA860] hover:bg-[#b89445] text-white px-10 h-[52px] rounded-lg font-bold text-[14px] shadow-sm transition-colors md:min-w-[180px]"
                            >
                                Contact
                            </button>
                        </div>
                    </div>

                    {/* Right Column — Owner Card */}
                    <div className="bg-white rounded-3xl p-10 border border-gray-100 shadow-sm flex flex-col items-center">
                        {selectedLead.owner.avatar && (
                            <div className="h-24 w-24 rounded-full overflow-hidden shadow-sm mb-6 border-2 border-white">
                                <img src={selectedLead.owner.avatar} alt="Owner" className="w-full h-full object-cover" />
                            </div>
                        )}
                        <h3 className="font-bold text-[18px] text-gray-900 mb-8">{selectedLead.owner.name}</h3>
                        <div className="w-full space-y-4 max-w-[220px]">
                            <div className="flex items-center text-[12px] font-bold text-gray-600">
                                <Mail className="h-4 w-4 mr-4 text-gray-800 flex-shrink-0" /> <span className="truncate">{selectedLead.owner.email}</span>
                            </div>
                            <div className="flex items-center text-[12px] font-bold text-gray-600">
                                <Phone className="h-4 w-4 mr-4 text-gray-800 flex-shrink-0" /> {selectedLead.owner.phone}
                            </div>
                            <div className="flex items-center text-[12px] font-bold text-gray-600">
                                <MapPin className="h-4 w-4 mr-4 text-gray-800 flex-shrink-0" /> {selectedLead.owner.zip}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Saved (Bookmarked) Contractors Section */}
                <div className="mt-8">
                    <h3 className="text-[16px] font-bold text-gray-900 mb-5 flex items-center gap-2">
                        <span className="h-7 w-7 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 text-xs font-bold">
                            {savedContractors.length}
                        </span>
                        Homeowner's Saved Contractors
                    </h3>

                    {loadingSaved ? (
                        <p className="text-sm text-gray-400 font-semibold">Loading...</p>
                    ) : savedContractors.length === 0 ? (
                        <div className="bg-white border border-dashed border-gray-200 rounded-2xl p-6 text-center mb-8">
                            <p className="text-sm text-gray-400 font-semibold">This homeowner hasn't saved any contractors yet.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
                            {savedContractors.map(c => (
                                <div key={c.id} className="bg-white border border-blue-100 rounded-2xl p-5 shadow-sm flex flex-col items-center text-center">
                                    {c.avatar_url ? (
                                        <img src={c.avatar_url} alt={c.name} className="h-14 w-14 rounded-full object-cover border-2 border-white shadow mb-3" />
                                    ) : (
                                        <div className="h-14 w-14 rounded-full bg-blue-50 flex items-center justify-center mb-3">
                                            <User className="h-6 w-6 text-blue-400" />
                                        </div>
                                    )}
                                    <p className="font-bold text-gray-900 text-[13px]">{c.name}</p>
                                    <p className="text-[11px] text-gray-500 font-semibold mt-0.5">{c.company}</p>
                                    <p className="text-[11px] text-gray-400 mt-0.5 mb-2">{c.trade}</p>
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-200">Bookmarked</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Recommended Contractors Section */}
                <div className="mt-4">
                    <h3 className="text-[16px] font-bold text-gray-900 mb-5 flex items-center gap-2">
                        <span className="h-7 w-7 rounded-lg bg-[#CCA860]/10 flex items-center justify-center text-[#CCA860] text-xs font-bold">
                            {recommendedContractors.length}
                        </span>
                        Recommended / Invited Contractors
                    </h3>

                    {loadingRecommended ? (
                        <p className="text-sm text-gray-400 font-semibold">Loading...</p>
                    ) : recommendedContractors.length === 0 ? (
                        <div className="bg-white border border-dashed border-gray-200 rounded-2xl p-8 text-center">
                            <p className="text-sm text-gray-400 font-semibold">No contractors recommended yet for this lead.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {recommendedContractors.map(c => {
                                const statusStyles = {
                                    recommended: 'bg-amber-50 text-amber-600 border-amber-200',
                                    invited:     'bg-blue-50 text-blue-600 border-blue-200',
                                    accepted:    'bg-emerald-50 text-emerald-600 border-emerald-200',
                                    rejected:    'bg-red-50 text-red-500 border-red-200',
                                    hired:       'bg-purple-50 text-purple-600 border-purple-200',
                                };
                                const statusLabel = {
                                    recommended: 'Recommended',
                                    invited:     'Invited',
                                    accepted:    'Accepted',
                                    rejected:    'Declined',
                                    hired:       'Hired',
                                };
                                const style = statusStyles[c.invite_status] || 'bg-gray-100 text-gray-500 border-gray-200';
                                const label = statusLabel[c.invite_status] || c.invite_status;

                                return (
                                    <div key={c.invite_id} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm flex flex-col items-center text-center">
                                        {c.avatar_url ? (
                                            <img src={c.avatar_url} alt={c.name} className="h-16 w-16 rounded-full object-cover border-2 border-white shadow mb-3" />
                                        ) : (
                                            <div className="h-16 w-16 rounded-full bg-[#CCA860]/10 flex items-center justify-center mb-3">
                                                <User className="h-7 w-7 text-[#CCA860]" />
                                            </div>
                                        )}
                                        <p className="font-bold text-gray-900 text-[14px] leading-tight">{c.name}</p>
                                        <p className="text-[12px] text-gray-500 font-semibold mt-0.5 mb-1">{c.company}</p>
                                        <p className="text-[11px] text-gray-400 font-semibold mb-3">{c.trade}</p>
                                        <span className={`text-[11px] font-bold px-3 py-1 rounded-full border ${style}`}>
                                            {label}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // --- List View ---
    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto space-y-6 lg:space-y-8 pb-20 fade-in">
            {recommendingLead && (
                <RecommendModal
                    lead={recommendingLead}
                    onClose={() => { setRecommendingLead(null); setSelectedContractor(''); setRecommendFeedback(null); }}
                />
            )}
            {contactLead && (
                <ContactModal lead={contactLead} onClose={() => setContactLead(null)} />
            )}

            <div>
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight mb-6">Home Owner Leads</h1>
            </div>

            <div className="space-y-6">
                {loading ? (
                    <div className="text-center text-gray-400 font-semibold text-sm py-10">Loading leads...</div>
                ) : leads.length === 0 ? (
                    <div className="text-center text-gray-500 font-semibold py-10">No homeowners registered yet. Use &quot;Import Demo Data&quot; in Settings to generate some.</div>
                ) : leads.map((lead) => (
                    <div key={lead.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col xl:flex-row gap-6 hover:shadow-md transition-shadow">

                        {/* Left — Image & Project Info */}
                        <div className="flex flex-col md:flex-row gap-6 flex-1 pr-6 xl:border-r border-gray-100 items-center md:items-start">
                            {lead.image && (
                                <div className="w-[220px] h-[150px] rounded-xl overflow-hidden flex-shrink-0 shadow-sm">
                                    <img src={lead.image} alt="Project" className="w-full h-full object-cover" />
                                </div>
                            )}
                            <div className="flex flex-col justify-center min-w-0 flex-1 w-full">
                                <div className="flex items-center gap-3 mb-1 flex-wrap">
                                    <h3 className="font-bold text-gray-900 text-[18px]">{lead.projectTitle}</h3>
                                    {lead.hasRecommendation && (
                                        <span className="bg-emerald-50 border border-emerald-200 px-3 py-0.5 rounded-full text-[11px] font-bold text-emerald-700">
                                            ✓ Recommended
                                        </span>
                                    )}
                                </div>
                                <p className="text-[12px] font-semibold text-gray-400 mb-5">{lead.submitted}</p>
                                <div className="space-y-2.5">
                                    <div className="flex items-center text-[13px] font-bold text-gray-600 truncate">
                                        <MapPin className="h-4 w-4 mr-3 text-[#CCA860] flex-shrink-0" /> <span className="truncate">{lead.location}</span>
                                    </div>
                                    <div className="flex items-center text-[13px] font-bold text-gray-600">
                                        <Building2 className="h-4 w-4 mr-3 text-[#CCA860] flex-shrink-0" /> {lead.size}
                                    </div>
                                    <div className="flex items-center text-[13px] font-bold text-gray-600">
                                        <Calendar className="h-4 w-4 mr-3 text-[#CCA860] flex-shrink-0" /> {lead.timeline}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right — Owner Info & Actions */}
                        <div className="flex flex-col lg:flex-row items-center gap-6 xl:w-[500px] flex-shrink-0 pl-2">
                            <div className="bg-[#f8f8f8] rounded-2xl p-6 flex-1 w-full lg:w-auto self-stretch flex flex-col justify-center">
                                <h4 className="font-bold text-gray-900 text-[14px] mb-4">{lead.owner.name}</h4>
                                <div className="space-y-3">
                                    <div className="flex items-center text-[12px] font-bold text-gray-600">
                                        <Mail className="h-4 w-4 mr-3 text-gray-800 flex-shrink-0" /> <span className="truncate">{lead.owner.email}</span>
                                    </div>
                                    <div className="flex items-center text-[12px] font-bold text-gray-600">
                                        <Phone className="h-4 w-4 mr-3 text-gray-800 flex-shrink-0" /> {lead.owner.phone}
                                    </div>
                                    <div className="flex items-center text-[12px] font-bold text-gray-600">
                                        <MapPin className="h-4 w-4 mr-3 text-gray-800 flex-shrink-0" /> {lead.owner.zip}
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3 w-full lg:w-[150px] justify-center">
                                <button
                                    onClick={() => { setRecommendingLead(lead); setSelectedContractor(''); setRecommendFeedback(null); }}
                                    className="w-full bg-[#CCA860] hover:bg-[#b89445] text-white h-[52px] rounded-lg font-bold text-[13px] shadow-sm transition-colors"
                                >
                                    Recommend
                                </button>
                                <button
                                    onClick={() => setContactLead(lead)}
                                    className="w-full bg-white border border-[#CCA860] text-[#CCA860] hover:bg-[#CCA860]/5 h-[52px] rounded-lg font-bold text-[13px] transition-colors"
                                >
                                    Contact
                                </button>
                                <button
                                    onClick={() => setSelectedLead(lead)}
                                    className="w-full bg-[#2d3748] hover:bg-[#1a202c] text-white h-[52px] rounded-lg font-bold text-[13px] shadow-sm transition-colors"
                                >
                                    View Details
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
