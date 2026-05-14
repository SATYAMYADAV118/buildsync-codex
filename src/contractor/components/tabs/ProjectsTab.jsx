import React, { useState, useEffect } from 'react';
import {
    MapPin,
    Building2,
    Calendar,
    Mail,
    Phone,
    Check,
    ChevronLeft,
    Star
} from 'lucide-react';

export default function ProjectsTab({ contractor }) {
    const [activeSubTab, setActiveSubTab] = useState('requests');
    const [selectedProject, setSelectedProject] = useState(null);
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [reviewLoading, setReviewLoading] = useState(false);
    const [reviewFeedback, setReviewFeedback] = useState(null);
    const [requestActionLoading, setRequestActionLoading] = useState(false);
    const [requestFeedback, setRequestFeedback] = useState(null);

    const fetchLeads = React.useCallback(async () => {
        if (!contractor?.id) {
            setLeads([]);
            setLoading(false);
            return;
        }
        try {
            const res = await fetch(`/wp-json/buildsyn/v1/homeowners?contractor_id=${contractor.id}`);
            if (res.ok) {
                const data = await res.json();
                const list = Array.isArray(data) ? data : [];
                setLeads(list);
                setSelectedProject((prev) => {
                    if (!prev?.id) return prev;
                    return list.find((p) => p.id === prev.id) || prev;
                });
            }
        } catch (e) {
            console.error(e);
        }
        setLoading(false);
    }, [contractor?.id]);

    if (!contractor) {
        return (
            <div className="p-8 max-w-7xl mx-auto pb-20 fade-in text-center text-gray-500 font-bold">
                Contractor profile not found yet. Complete onboarding first.
            </div>
        );
    }

    useEffect(() => {
        fetchLeads();
    }, [fetchLeads]);

    useEffect(() => {
        if (!contractor?.id) return undefined;
        const timer = setInterval(fetchLeads, 15000);
        return () => clearInterval(timer);
    }, [fetchLeads, contractor?.id]);

    // Requests = homeowner directly requested quote from contractor.
    const quoteRequests = leads.filter(l => l.status === 'invited');
    // Quotes Sent = contractor accepted the invite (waiting for homeowner decision).
    const sentQuotes = leads.filter(l => l.status === 'accepted');
    // Active Projects = contractor was hired.
    const activeProjects = leads.filter(l => ['hired', 'active', 'completed', 'review_pending', 'reviewed'].includes(l.status));
    const currentList = activeSubTab === 'requests'
        ? quoteRequests
        : activeSubTab === 'quotes'
            ? sentQuotes
            : activeProjects;

    const handleInviteDecision = async (inviteId, status) => {
        if (!inviteId) return;
        setRequestActionLoading(true);
        setRequestFeedback(null);
        try {
            const res = await fetch(`/wp-json/buildsyn/v1/invites/${inviteId}/status`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            if (res.ok) {
                setLeads((prev) => prev.map((l) => (
                    l.invite_id === inviteId ? { ...l, status } : l
                )));
                setRequestFeedback({
                    type: 'success',
                    msg: status === 'accepted' ? 'Request accepted. Homeowner can now review your quote.' : 'Request declined.'
                });
            } else {
                setRequestFeedback({ type: 'error', msg: 'Failed to update request status.' });
            }
        } catch (e) {
            setRequestFeedback({ type: 'error', msg: 'An error occurred.' });
        }
        setRequestActionLoading(false);
    };

    const handleRequestReview = async (projectId) => {
        setReviewLoading(true);
        setReviewFeedback(null);
        try {
            const res = await fetch(`/wp-json/buildsyn/v1/projects/${projectId}/request-review`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            const data = await res.json();
            if (res.ok && data?.success) {
                setLeads((prev) => prev.map((l) => (
                    l.id === projectId ? { ...l, review_requested: true, status: 'review_pending' } : l
                )));
                setSelectedProject((prev) => prev && prev.id === projectId ? { ...prev, review_requested: true, status: 'review_pending' } : prev);
                setReviewFeedback({ type: 'success', msg: 'Review request sent to homeowner!' });
            } else {
                setReviewFeedback({ type: 'error', msg: data?.message || 'Failed to send review request.' });
            }
        } catch (e) {
            setReviewFeedback({ type: 'error', msg: 'An error occurred.' });
        }
        setReviewLoading(false);
        setTimeout(() => setReviewFeedback(null), 4000);
    };

    const handleMarkCompleted = async (projectId) => {
        setReviewLoading(true);
        setReviewFeedback(null);
        try {
            const res = await fetch(`/wp-json/buildsyn/v1/projects/${projectId}/complete`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ actor: 'contractor' })
            });
            const data = await res.json();
            if (res.ok && data?.success) {
                setLeads((prev) => prev.map((l) => (
                    l.id === projectId ? { ...l, status: 'review_pending', review_requested: true } : l
                )));
                setSelectedProject((prev) => prev && prev.id === projectId ? { ...prev, status: 'review_pending', review_requested: true } : prev);
                setReviewFeedback({ type: 'success', msg: 'Project marked complete and review request sent.' });
            } else {
                setReviewFeedback({ type: 'error', msg: data?.message || 'Failed to update project.' });
            }
        } catch (e) {
            setReviewFeedback({ type: 'error', msg: 'An error occurred.' });
        }
        setReviewLoading(false);
        setTimeout(() => setReviewFeedback(null), 4000);
    };

    const renderProgress = (status) => {
        if (activeSubTab === 'requests') {
            const steps = [
                { label: 'Request received', sub: 'Homeowner requested your quote' },
                { label: 'Awaiting your action', sub: 'Accept or decline this request' },
            ];
            return (
                <div className="flex flex-col space-y-4">
                    {steps.map((step, idx) => (
                        <div key={idx} className="flex items-start">
                            <div className="relative flex flex-col items-center mr-4 flex-shrink-0">
                                <div className={`h-6 w-6 rounded-full flex items-center justify-center z-10 ${idx === 0 ? 'bg-[#CCA860] text-white' : 'bg-[#1c212d] text-white'}`}>
                                    {idx === 0 ? <Check className="h-3 w-3 stroke-[3px]" /> : <div className="h-2 w-2 bg-white rounded-full" />}
                                </div>
                                {idx < steps.length - 1 && <div className="w-[2px] h-8 mt-1 bg-[#CCA860]" />}
                            </div>
                            <div className="pt-0.5">
                                <p className="text-xs font-bold text-gray-900">{step.label}</p>
                                <p className="text-[10px] font-semibold text-gray-400 mt-0.5">{step.sub}</p>
                            </div>
                        </div>
                    ))}
                </div>
            );
        }

        if (activeSubTab === 'quotes') {
            const steps = [
                { label: 'Invite accepted', sub: 'You accepted the project invite' },
                { label: 'Quote pending',   sub: 'Waiting for homeowner decision' },
                { label: 'Hired',           sub: 'Homeowner selects you' }
            ];
            const currentStep = 1; // Always at "quote pending" for accepted invites
            return (
                <div className="flex flex-col space-y-4">
                    {steps.map((step, idx) => {
                        const isCompleted = idx < currentStep;
                        const isCurrent   = idx === currentStep;
                        return (
                            <div key={idx} className="flex items-start">
                                <div className="relative flex flex-col items-center mr-4 flex-shrink-0">
                                    <div className={`h-6 w-6 rounded-full flex items-center justify-center z-10 ${
                                        isCompleted ? 'bg-[#CCA860] text-white' :
                                        isCurrent   ? 'bg-[#1c212d] text-white' :
                                        'bg-gray-200 text-gray-400'
                                    }`}>
                                        {isCompleted ? <Check className="h-3 w-3 stroke-[3px]" /> : <div className="h-2 w-2 bg-white rounded-full" />}
                                    </div>
                                    {idx < steps.length - 1 && (
                                        <div className={`w-[2px] h-8 mt-1 ${isCompleted ? 'bg-[#CCA860]' : 'bg-gray-200'}`} />
                                    )}
                                </div>
                                <div className="pt-0.5">
                                    <p className={`text-xs font-bold ${isCompleted || isCurrent ? 'text-gray-900' : 'text-gray-400'}`}>{step.label}</p>
                                    <p className="text-[10px] font-semibold text-gray-400 mt-0.5">{step.sub}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            );
        }

        // Active project progress
        const steps = [
            { label: 'Proposal accepted', sub: 'Proposal is accepted' },
            { label: 'Work in progress',  sub: 'Project work is in progress' },
            { label: 'Job completed',     sub: 'Work finished' }
        ];
        const currentStep = status === 'completed' || status === 'review_pending' ? 2 : status === 'reviewed' ? 3 : 1;
        return (
            <div className="flex flex-col space-y-4">
                {steps.map((step, idx) => {
                    const isCompleted = idx < currentStep;
                    const isCurrent   = idx === currentStep;
                    return (
                        <div key={idx} className="flex items-start">
                            <div className="relative flex flex-col items-center mr-4 flex-shrink-0">
                                <div className={`h-8 w-8 rounded-full flex items-center justify-center z-10 ${
                                    isCompleted ? 'bg-emerald-500 text-white' :
                                    isCurrent   ? 'bg-[#1c212d] text-white' :
                                    'bg-gray-200 text-gray-400'
                                }`}>
                                    {isCompleted ? <Check className="h-4 w-4 stroke-[3px]" /> : <div className="h-2.5 w-2.5 bg-white rounded-full" />}
                                </div>
                                {idx < steps.length - 1 && (
                                    <div className={`w-[2px] h-8 mt-1 ${isCompleted ? 'bg-[#CCA860]' : 'bg-gray-200'}`} />
                                )}
                            </div>
                            <div className="pt-1">
                                <p className={`text-sm font-bold ${isCompleted || isCurrent ? 'text-gray-900' : 'text-gray-400'}`}>{step.label}</p>
                                <p className="text-[11px] font-semibold text-gray-400 mt-0.5">{step.sub}</p>
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    // ── Detail View ─────────────────────────────────────────────────────────────
    if (selectedProject) {
        const isActive = selectedProject.status === 'hired' || selectedProject.status === 'active';
        const isRequest = selectedProject.status === 'invited';
        const isCompleted = selectedProject.status === 'completed' || selectedProject.status === 'review_pending' || selectedProject.status === 'reviewed';
        const statusLabel = isRequest ? 'NEW REQUEST' : (isActive ? 'IN PROGRESS' : isCompleted ? 'COMPLETED' : 'QUOTE SENT');
        const statusStyle = isRequest
            ? 'bg-purple-50 text-purple-700 border border-purple-200'
            : isActive
            ? 'bg-amber-50 text-amber-700 border border-amber-200'
            : isCompleted
            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
            : 'bg-blue-50 text-blue-600 border border-blue-200';

        return (
            <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto pb-20 fade-in">
                <button
                    onClick={() => { setSelectedProject(null); setReviewFeedback(null); }}
                    className="flex items-center text-sm font-semibold text-gray-700 hover:text-gray-900 mb-6 transition-colors"
                >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Back
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-[2.5fr_1fr] gap-8">

                    {/* Main content */}
                    <div className="bg-[#fdfbfa] rounded-3xl border border-[#f5ede3] shadow-sm flex flex-col overflow-hidden">
                        <div className="p-8 flex flex-col md:flex-row gap-8">
                            <div className="w-full md:w-[280px] h-[180px] rounded-2xl overflow-hidden flex-shrink-0">
                                <img
                                    src={selectedProject.image || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=600'}
                                    alt="Project"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h1 className="text-xl font-bold text-gray-900 tracking-tight mb-1">{selectedProject.projectTitle}</h1>
                                        <p className="text-xs font-semibold text-gray-500">{selectedProject.submitted}</p>
                                    </div>
                                    <span className={`text-[11px] font-bold px-3 py-1 rounded-full ${statusStyle}`}>
                                        {statusLabel}
                                    </span>
                                </div>
                                <div className="space-y-3 mt-6">
                                    <div className="flex items-center text-sm font-semibold text-gray-700">
                                        <MapPin className="h-4 w-4 mr-3 text-[#CCA860]" /> {selectedProject.location}
                                    </div>
                                    <div className="flex items-center text-sm font-semibold text-gray-700">
                                        <Building2 className="h-4 w-4 mr-3 text-[#CCA860]" /> {selectedProject.size}
                                    </div>
                                    <div className="flex items-center text-sm font-semibold text-gray-700">
                                        <Calendar className="h-4 w-4 mr-3 text-[#CCA860]" /> {selectedProject.timeline}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="border-t border-[#f5ede3] px-8 py-3 flex items-center bg-[#fdfbfa]">
                            <span className="text-xs font-bold text-gray-600 w-20">Status:</span>
                            <span className="text-xs font-semibold text-gray-800">
                                {isRequest
                                    ? 'Homeowner requested your quote'
                                    : isActive
                                        ? 'Currently working on this project'
                                        : isCompleted
                                            ? 'Project marked as completed'
                                            : 'Quote sent - awaiting homeowner response'}
                            </span>
                        </div>

                        <div className="px-8 py-6 bg-[#fdfbfa]">
                            <p className="text-sm text-gray-700 leading-relaxed font-medium">
                                {selectedProject.description || 'No description provided.'}
                            </p>

                            {reviewFeedback && (
                                <div className={`mt-4 px-4 py-3 rounded-xl text-sm font-bold ${
                                    reviewFeedback.type === 'success'
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                        : 'bg-red-50 text-red-600 border border-red-200'
                                }`}>
                                    {reviewFeedback.msg}
                                </div>
                            )}
                            {requestFeedback && (
                                <div className={`mt-4 px-4 py-3 rounded-xl text-sm font-bold ${
                                    requestFeedback.type === 'success'
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                        : 'bg-red-50 text-red-600 border border-red-200'
                                }`}>
                                    {requestFeedback.msg}
                                </div>
                            )}

                            <div className="flex items-center gap-4 mt-8">
                                {isRequest && (
                                    <>
                                        <button
                                            onClick={() => handleInviteDecision(selectedProject.invite_id, 'rejected')}
                                            disabled={requestActionLoading}
                                            className="flex-1 border border-gray-200 text-gray-700 hover:bg-gray-50 h-[52px] rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                                        >
                                            Pass
                                        </button>
                                        <button
                                            onClick={() => handleInviteDecision(selectedProject.invite_id, 'accepted')}
                                            disabled={requestActionLoading}
                                            className="flex-1 bg-[#CCA860] hover:bg-[#b89445] text-white h-[52px] rounded-xl font-bold text-sm shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                                        >
                                            {requestActionLoading ? 'Processing...' : 'Accept Request'}
                                        </button>
                                    </>
                                )}
                                {isActive && (
                                    <button
                                        onClick={() => handleMarkCompleted(selectedProject.id)}
                                        disabled={reviewLoading}
                                        className="flex-1 border border-emerald-600 text-emerald-700 hover:bg-emerald-50 h-[52px] rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                                    >
                                        {reviewLoading ? 'Updating...' : 'Mark as Completed'}
                                    </button>
                                )}
                                {isCompleted && !selectedProject.review_requested && !selectedProject.review_submitted && (
                                    <button
                                        onClick={() => handleRequestReview(selectedProject.id)}
                                        disabled={reviewLoading}
                                        className="flex-1 border border-[#CCA860] text-[#CCA860] hover:bg-[#CCA860]/5 h-[52px] rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                                    >
                                        <Star className="h-4 w-4" />
                                        {reviewLoading ? 'Sending...' : 'Ask for Review'}
                                    </button>
                                )}
                                {selectedProject.review_requested && !selectedProject.review_submitted && (
                                    <div className="flex-1 h-[52px] rounded-xl bg-[#fff8e8] border border-[#f0e3c4] text-[#8a6a2a] font-bold text-sm flex items-center justify-center px-3 text-center">
                                        Review requested from homeowner
                                    </div>
                                )}
                                {selectedProject.review_submitted && (
                                    <div className="flex-1 h-[52px] rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold text-sm flex items-center justify-center px-3 text-center">
                                        Homeowner submitted review
                                    </div>
                                )}
                                {!isRequest && (
                                    <a
                                        href={`mailto:${selectedProject.owner?.email || ''}`}
                                        className="flex-1 bg-[#CCA860] hover:bg-[#b89445] text-white h-[52px] rounded-xl font-bold text-sm shadow-sm transition-colors flex items-center justify-center"
                                    >
                                        Contact
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right sidebar */}
                    <div className="space-y-6">
                        {/* Owner card */}
                        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8 flex flex-col items-center text-center">
                            {selectedProject.owner?.avatar ? (
                                <img src={selectedProject.owner.avatar} alt="Owner" className="h-20 w-20 rounded-full object-cover border-2 border-white shadow mb-4" />
                            ) : (
                                <div className="h-20 w-20 rounded-full bg-[#CCA860]/10 flex items-center justify-center text-[#CCA860] font-bold text-2xl mb-4">
                                    {(selectedProject.owner?.name || 'H').charAt(0)}
                                </div>
                            )}
                            <h3 className="text-base font-bold text-gray-900 mb-6">{selectedProject.owner?.name || 'Homeowner'}</h3>
                            <div className="w-full space-y-3 text-left">
                                <div className="flex items-center text-xs font-semibold text-gray-700">
                                    <Mail className="h-4 w-4 mr-3 text-gray-500 flex-shrink-0" />
                                    <a href={`mailto:${selectedProject.owner?.email}`} className="truncate hover:text-[#CCA860]">{selectedProject.owner?.email}</a>
                                </div>
                                <div className="flex items-center text-xs font-semibold text-gray-700">
                                    <Phone className="h-4 w-4 mr-3 text-gray-500 flex-shrink-0" />
                                    <a href={`tel:${selectedProject.owner?.phone}`} className="hover:text-[#CCA860]">{selectedProject.owner?.phone}</a>
                                </div>
                                <div className="flex items-center text-xs font-semibold text-gray-700">
                                    <MapPin className="h-4 w-4 mr-3 text-gray-500 flex-shrink-0" />
                                    {selectedProject.owner?.zip}
                                </div>
                            </div>
                        </div>

                        {/* Progress card */}
                        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8">
                            {renderProgress(selectedProject.status)}
                        </div>
                    </div>

                </div>
            </div>
        );
    }

    // ── List View ────────────────────────────────────────────────────────────────
    return (
        <div className="p-8 max-w-7xl mx-auto space-y-8 pb-20 fade-in">

            <div>
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight mb-6">Projects</h1>

                {/* Pill-style sub-tabs */}
                <div className="flex items-center gap-2 bg-gray-100 p-1.5 rounded-xl w-fit">
                    <button
                        onClick={() => setActiveSubTab('requests')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                            activeSubTab === 'requests'
                                ? 'bg-white text-[#CCA860] shadow-sm'
                                : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        New Requests
                        {quoteRequests.length > 0 && (
                            <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded-full ${
                                activeSubTab === 'requests' ? 'bg-[#CCA860]/10 text-[#CCA860]' : 'bg-gray-200 text-gray-500'
                            }`}>{quoteRequests.length}</span>
                        )}
                    </button>
                    <button
                        onClick={() => setActiveSubTab('quotes')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                            activeSubTab === 'quotes'
                                ? 'bg-white text-[#CCA860] shadow-sm'
                                : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        Quotes Sent
                        {sentQuotes.length > 0 && (
                            <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded-full ${
                                activeSubTab === 'quotes' ? 'bg-[#CCA860]/10 text-[#CCA860]' : 'bg-gray-200 text-gray-500'
                            }`}>{sentQuotes.length}</span>
                        )}
                    </button>
                    <button
                        onClick={() => setActiveSubTab('projects')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                            activeSubTab === 'projects'
                                ? 'bg-white text-[#CCA860] shadow-sm'
                                : 'text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        Projects
                        {activeProjects.length > 0 && (
                            <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded-full ${
                                activeSubTab === 'projects' ? 'bg-[#CCA860]/10 text-[#CCA860]' : 'bg-gray-200 text-gray-500'
                            }`}>{activeProjects.length}</span>
                        )}
                    </button>
                </div>
            </div>

            <div className="space-y-6">
                {loading ? (
                    <div className="text-center text-gray-400 font-semibold text-sm py-10">Loading...</div>
                ) : currentList.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-12 text-center">
                        <p className="text-sm text-gray-400 font-semibold">
                            No {activeSubTab === 'requests' ? 'new requests' : activeSubTab === 'quotes' ? 'quotes sent' : 'active projects'} yet.
                        </p>
                    </div>
                ) : currentList.map((item, idx) => (
                    <div
                        key={idx}
                        onClick={() => setSelectedProject(item)}
                        className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col xl:flex-row gap-8 hover:shadow-md transition-shadow cursor-pointer"
                    >
                        {/* Image + Info */}
                        <div className="flex-1 flex flex-col sm:flex-row gap-6">
                            <div className="w-full sm:w-[200px] h-[150px] rounded-xl overflow-hidden flex-shrink-0">
                                <img
                                    src={item.image || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=600'}
                                    alt="Project"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <div className="flex flex-col justify-between flex-1">
                                <div>
                                    <h3 className="font-bold text-gray-900 text-lg tracking-tight mb-1">{item.projectTitle}</h3>
                                    <p className="text-xs font-semibold text-gray-500 mb-5">{item.submitted}</p>
                                    <div className="space-y-2">
                                        <div className="flex items-center text-xs font-semibold text-gray-600">
                                            <MapPin className="h-3.5 w-3.5 mr-2.5 text-[#CCA860]" /> {item.location}
                                        </div>
                                        <div className="flex items-center text-xs font-semibold text-gray-600">
                                            <Building2 className="h-3.5 w-3.5 mr-2.5 text-[#CCA860]" /> {item.size}
                                        </div>
                                        <div className="flex items-center text-xs font-semibold text-gray-600">
                                            <Calendar className="h-3.5 w-3.5 mr-2.5 text-[#CCA860]" /> {item.timeline}
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-5">
                                    {activeSubTab === 'quotes' ? (
                                        <span className="bg-blue-50 text-blue-600 border border-blue-200 px-3 py-1 rounded-full text-[11px] font-bold">
                                            Pending Response
                                        </span>
                                    ) : activeSubTab === 'requests' ? (
                                        <span className="bg-purple-50 text-purple-600 border border-purple-200 px-3 py-1 rounded-full text-[11px] font-bold">
                                            Action Required
                                        </span>
                                    ) : (
                                        <span className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                                            item.status === 'review_pending'
                                                ? 'bg-[#fff8e8] text-[#8a6a2a] border-[#f0e3c4]'
                                                : item.status === 'reviewed'
                                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                    : 'bg-amber-50 text-amber-600 border-amber-200'
                                        }`}>
                                            {item.status === 'review_pending' ? 'Review Pending' : item.status === 'reviewed' ? 'Reviewed' : 'In Progress'}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Owner box */}
                        <div className="w-full xl:w-[280px] bg-[#f8f9fa] rounded-2xl p-5 flex flex-col justify-center flex-shrink-0">
                            <h4 className="text-sm font-bold text-gray-900 mb-4">{item.owner?.name || 'Home Owner'}</h4>
                            <div className="space-y-2.5">
                                <div className="flex items-center text-xs font-semibold text-gray-600">
                                    <Mail className="h-3.5 w-3.5 mr-2.5 text-gray-500 flex-shrink-0" /> <span className="truncate">{item.owner?.email}</span>
                                </div>
                                <div className="flex items-center text-xs font-semibold text-gray-600">
                                    <Phone className="h-3.5 w-3.5 mr-2.5 text-gray-500 flex-shrink-0" /> {item.owner?.phone}
                                </div>
                                <div className="flex items-center text-xs font-semibold text-gray-600">
                                    <MapPin className="h-3.5 w-3.5 mr-2.5 text-gray-500 flex-shrink-0" /> {item.owner?.zip}
                                </div>
                            </div>
                        </div>

                        {/* Progress */}
                        <div className="w-full xl:w-[180px] flex items-center xl:justify-center flex-shrink-0 xl:border-l border-gray-100 xl:pl-6">
                            {renderProgress(item.status)}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
