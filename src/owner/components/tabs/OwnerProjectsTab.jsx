import React, { useState, useEffect, useCallback } from 'react';
import {
    ShieldCheck,
    MapPin,
    Calendar,
    Building2,
    ChevronLeft,
    Check,
    Plus,
    X,
    Upload
} from 'lucide-react';

const GoldCheckIcon = () => (
    <svg className="h-4 w-4 mr-1 text-[#CCA860]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
);

const TrackerStep = ({ title, active, completed, isLast }) => (
    <div className="flex items-start">
        <div className="flex flex-col items-center mr-4">
            <div className={`h-6 w-6 rounded-full flex items-center justify-center border-2 ${completed ? 'bg-[#CCA860] border-[#CCA860]' : active ? 'border-gray-900 bg-gray-900' : 'border-gray-300 bg-gray-100'}`}>
                {completed && <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                {active && !completed && <div className="h-2 w-2 bg-white rounded-full"></div>}
            </div>
            {!isLast && <div className={`w-0.5 h-10 ${completed ? 'bg-[#CCA860]' : 'bg-gray-200 border-l-2 border-dashed border-gray-300'}`}></div>}
        </div>
        <div className="pt-0.5">
            <h4 className={`text-sm font-bold ${active || completed ? 'text-gray-900' : 'text-gray-400'}`}>{title}</h4>
        </div>
    </div>
);

export default function OwnerProjectsTab() {
    const [activeSubTab, setActiveSubTab] = useState('quotes');
    const [selectedProject, setSelectedProject] = useState(null);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [actionError, setActionError] = useState('');
    const [createOpen, setCreateOpen] = useState(false);
    const [createLoading, setCreateLoading] = useState(false);
    const [createFeedback, setCreateFeedback] = useState(null);
    const [ownerStatusLoading, setOwnerStatusLoading] = useState(false);
    const [ownerFeedback, setOwnerFeedback] = useState(null);
    const [reviewForm, setReviewForm] = useState({ rating: 5, review: '' });
    const [createForm, setCreateForm] = useState({
        projectTitle: '',
        size: '',
        timeline: '',
        location: '',
        description: '',
        projectImage: ''
    });

    const userId = window.buildsynData?.userId;
    const nonce = window.buildsynData?.nonce;

    const fetchProjects = useCallback(async () => {
        if (!userId) { setLoading(false); return; }
        try {
            const res = await fetch(`/wp-json/buildsyn/v1/homeowners?user_id=${userId}`);
            if (res.ok) {
                const data = await res.json();
                const list = Array.isArray(data) ? data : [];
                setProjects(list);
                setSelectedProject((prev) => {
                    if (!prev?.id) return prev;
                    return list.find((p) => p.id === prev.id) || prev;
                });
            }
        } catch (e) {
            console.error(e);
        }
        setLoading(false);
    }, [userId]);

    useEffect(() => {
        fetchProjects();
    }, [fetchProjects]);

    useEffect(() => {
        if (!userId) return undefined;
        const timer = setInterval(fetchProjects, 15000);
        return () => clearInterval(timer);
    }, [fetchProjects, userId]);

    const handleMarkCompleted = async (projectId) => {
        setOwnerStatusLoading(true);
        setOwnerFeedback(null);
        try {
            const res = await fetch(`/wp-json/buildsyn/v1/projects/${projectId}/complete`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': nonce },
                body: JSON.stringify({ actor: 'homeowner' })
            });
            const data = await res.json();
            if (res.ok && data?.success) {
                setOwnerFeedback({ type: 'success', msg: 'Project marked as completed.' });
                await fetchProjects();
                setSelectedProject((prev) => prev ? { ...prev, status: 'completed' } : prev);
            } else {
                setOwnerFeedback({ type: 'error', msg: data?.message || 'Failed to mark project complete.' });
            }
        } catch (e) {
            setOwnerFeedback({ type: 'error', msg: 'An error occurred while updating project.' });
        }
        setOwnerStatusLoading(false);
    };

    const handleSubmitReview = async (project) => {
        const hiredC = project?.contractors?.find((c) => c.invite_status === 'hired');
        if (!hiredC?.id) {
            setOwnerFeedback({ type: 'error', msg: 'No hired contractor found for this project.' });
            return;
        }
        setOwnerStatusLoading(true);
        setOwnerFeedback(null);
        try {
            const res = await fetch(`/wp-json/buildsyn/v1/projects/${project.id}/review`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': nonce },
                body: JSON.stringify({
                    user_id: userId,
                    contractor_id: hiredC.id,
                    rating: reviewForm.rating,
                    review: reviewForm.review
                })
            });
            const data = await res.json();
            if (res.ok && data?.success) {
                setOwnerFeedback({ type: 'success', msg: 'Review submitted successfully.' });
                await fetchProjects();
                setSelectedProject((prev) => prev ? { ...prev, status: 'reviewed', review_submitted: true } : prev);
            } else {
                setOwnerFeedback({ type: 'error', msg: data?.message || 'Failed to submit review.' });
            }
        } catch (e) {
            setOwnerFeedback({ type: 'error', msg: 'An error occurred while submitting review.' });
        }
        setOwnerStatusLoading(false);
    };

    const handleUpdateStatus = async (inviteId, newStatus) => {
        setActionLoading(true);
        setActionError('');
        try {
            const res = await fetch(`/wp-json/buildsyn/v1/invites/${inviteId}/status`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': nonce
                },
                body: JSON.stringify({ status: newStatus })
            });
            if (res.ok) {
                // Refresh projects from API without page reload
                await fetchProjects();
                // Update selectedProject with fresh data
                setSelectedProject(prev => {
                    if (!prev) return null;
                    return {
                        ...prev,
                        contractors: prev.contractors?.map(c =>
                            c.invite_id === inviteId ? { ...c, invite_status: newStatus } : c
                        )
                    };
                });
            } else {
                setActionError('Failed to update status. Please try again.');
            }
        } catch (e) {
            console.error(e);
            setActionError('An error occurred. Please try again.');
        }
        setActionLoading(false);
    };

    const toBase64 = (file) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });

    const handleProjectImageChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            const base64 = await toBase64(file);
            setCreateForm((prev) => ({ ...prev, projectImage: base64 }));
        } catch (err) {
            setCreateFeedback({ type: 'error', msg: 'Failed to process image.' });
        }
    };

    const handleCreateProject = async () => {
        if (!createForm.projectTitle || !createForm.location) {
            setCreateFeedback({ type: 'error', msg: 'Project title and location are required.' });
            return;
        }
        setCreateLoading(true);
        setCreateFeedback(null);
        try {
            const res = await fetch('/wp-json/buildsyn/v1/projects', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': nonce
                },
                body: JSON.stringify({
                    user_id: userId,
                    projectTitle: createForm.projectTitle,
                    size: createForm.size,
                    timeline: createForm.timeline,
                    location: createForm.location,
                    description: createForm.description,
                    projectImage: createForm.projectImage
                })
            });
            const data = await res.json();
            if (res.ok && data?.success) {
                setCreateFeedback({ type: 'success', msg: 'Project created successfully.' });
                await fetchProjects();
                setActiveSubTab('quotes');
                setTimeout(() => {
                    setCreateOpen(false);
                    setCreateFeedback(null);
                    setCreateForm({
                        projectTitle: '',
                        size: '',
                        timeline: '',
                        location: '',
                        description: '',
                        projectImage: ''
                    });
                }, 800);
            } else {
                setCreateFeedback({ type: 'error', msg: data?.message || 'Failed to create project.' });
            }
        } catch (e) {
            setCreateFeedback({ type: 'error', msg: 'An error occurred while creating project.' });
        }
        setCreateLoading(false);
    };

    // "Quotes" = projects not yet in active state (reviewing, recommended)
    // "Projects" = projects in active/hired/completed states
    const quotesReceived = projects.filter(p => !['active', 'hired', 'completed', 'review_pending', 'reviewed'].includes(p.status));
    const activeProjects = projects.filter(p => ['active', 'hired', 'completed', 'review_pending', 'reviewed'].includes(p.status));
    const reviewProjects = projects.filter(p => (p.review_requested && !p.review_submitted) || p.status === 'review_pending' || p.status === 'reviewed');
    const currentList = activeSubTab === 'quotes'
        ? quotesReceived
        : activeSubTab === 'reviews'
            ? reviewProjects
            : activeProjects;

    const renderProgress = (status, type) => {
        if (type === 'quotes') {
            const steps = ['Request sent', 'Under review', 'Proposal accepted'];
            let currentStep = 0;
            if (status === 'reviewing') currentStep = 1;
            if (status === 'accepted') currentStep = 2;

            return (
                <div className="flex flex-col space-y-6">
                    {steps.map((label, idx) => {
                        const isCompleted = idx < currentStep;
                        const isCurrent = idx === currentStep;
                        return (
                            <div key={idx} className="flex items-center">
                                <div className="relative flex flex-col items-center">
                                    <div className={`h-8 w-8 rounded-full flex items-center justify-center font-semibold z-10 ${isCompleted ? 'bg-[#CCA860] text-white' : isCurrent ? 'bg-[#2d3748] text-white' : 'bg-gray-200 text-transparent'}`}>
                                        {isCompleted ? <Check className="h-4 w-4 stroke-[3px]" /> : <div className="h-2 w-2 bg-white rounded-full"></div>}
                                    </div>
                                    {idx < steps.length - 1 && (
                                        <div className={`absolute top-8 bottom-[-24px] w-[2px] ${isCompleted ? 'bg-[#CCA860]' : 'bg-gray-200 border-dashed border-l-2'}`}></div>
                                    )}
                                </div>
                                <div className="ml-5 flex flex-col pt-1">
                                    <span className={`text-[15px] font-semibold ${isCompleted || isCurrent ? 'text-gray-900' : 'text-gray-800'}`}>{label}</span>
                                    {idx === 0 && <span className="text-xs font-semibold text-gray-700 mt-1">Request sent to admin</span>}
                                    {idx === 1 && <span className="text-xs font-semibold text-gray-700 mt-1">Matching contractors</span>}
                                    {idx === 2 && <span className="text-xs font-semibold text-gray-800 mt-1">Contractor accepted</span>}
                                </div>
                            </div>
                        );
                    })}
                </div>
            );
        } else {
            const steps = ['Proposal accepted', 'Work in progress', 'Work completed', 'Submit a review'];
            let currentStep = 1;
            if (status === 'completed') currentStep = 2;
            if (status === 'review_pending') currentStep = 3;
            if (status === 'reviewed') currentStep = 4;

            return (
                <div className="flex flex-col space-y-6">
                    {steps.map((label, idx) => {
                        const isCompleted = idx < currentStep;
                        const isCurrent = idx === currentStep;
                        return (
                            <div key={idx} className="flex items-center">
                                <div className="relative flex flex-col items-center">
                                    <div className={`h-8 w-8 rounded-full flex items-center justify-center font-semibold z-10 ${isCompleted ? 'bg-[#CCA860] text-white' : isCurrent ? 'bg-[#2d3748] text-white' : 'bg-gray-200 text-transparent'}`}>
                                        {isCompleted ? <Check className="h-4 w-4 stroke-[3px]" /> : <div className="h-2 w-2 bg-white rounded-full"></div>}
                                    </div>
                                    {idx < steps.length - 1 && (
                                        <div className={`absolute top-8 bottom-[-24px] w-[2px] ${isCompleted ? 'bg-[#CCA860]' : 'bg-gray-200 border-dashed border-l-2'}`}></div>
                                    )}
                                </div>
                                <div className="ml-5 flex flex-col pt-0.5">
                                    <span className={`text-[15px] font-semibold ${isCompleted || isCurrent ? 'text-gray-900' : 'text-gray-800'}`}>{label}</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            );
        }
    };

    const getProjectBadgeLabel = (project, tab) => {
        if (tab === 'quotes') return 'Under review';
        if (tab === 'reviews') return project?.review_submitted ? 'Reviewed' : 'Review pending';
        switch ((project?.status || '').toLowerCase()) {
            case 'reviewed':
                return 'Reviewed';
            case 'review_pending':
                return 'Review pending';
            case 'completed':
                return 'Completed';
            case 'active':
            case 'hired':
                return 'In progress';
            default:
                return 'Under review';
        }
    };

    // Detail View
    if (selectedProject) {
        const isQuotesView = activeSubTab === 'quotes';
        const hiredContractor = selectedProject.contractors?.find(c => c.invite_status === 'hired') || null;

        return (
            <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto pb-20 fade-in">
                <button
                    onClick={() => { setSelectedProject(null); setActionError(''); }}
                    className="flex items-center text-sm font-semibold text-gray-800 hover:text-gray-900 mb-6 transition-colors cursor-pointer"
                >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Back
                </button>

                {actionError && (
                    <div className="mb-4 bg-red-50 border border-red-200 rounded-xl p-4 text-sm font-semibold text-red-700">{actionError}</div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-[2.5fr_1fr] gap-8 items-start">

                    {/* Main Content Box */}
                    <div className="bg-[#fdfbfa] rounded-3xl border border-[#f5ede3] shadow-sm flex flex-col overflow-hidden max-w-3xl">
                        <div className="p-8 flex flex-col md:flex-row gap-8">
                            <div className="w-full md:w-[280px] h-[180px] rounded-2xl overflow-hidden flex-shrink-0">
                                <img src={selectedProject.image || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=600"} alt="Project" className="w-full h-full object-cover" />
                            </div>

                            <div className="flex-1">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h1 className="text-2xl font-semibold text-gray-900 tracking-tight mt-1 mb-1">{selectedProject.projectTitle}</h1>
                                        <p className="text-sm font-medium text-gray-800">{selectedProject.submitted}</p>
                                    </div>
                                    <span className="bg-[#e9ecef] text-gray-800 px-4 py-1 rounded-full text-xs font-semibold tracking-wide capitalize">
                                        {isQuotesView ? 'Under review' : (selectedProject.status || 'in progress')}
                                    </span>
                                </div>

                                <div className="space-y-3 mt-8">
                                    <div className="flex items-center text-sm font-semibold text-gray-800">
                                        <MapPin className="h-5 w-5 mr-3 text-[#cca550]" /> {selectedProject.location || '—'}
                                    </div>
                                    <div className="flex items-center text-sm font-semibold text-gray-800">
                                        <Building2 className="h-5 w-5 mr-3 text-[#cca550]" /> {selectedProject.size || '—'}
                                    </div>
                                    <div className="flex items-center text-sm font-semibold text-gray-800">
                                        <Calendar className="h-5 w-5 mr-3 text-[#cca550]" /> {selectedProject.timeline || '—'}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="border-t border-[#f5ede3] px-8 py-4 flex items-center mx-4">
                            <span className="text-sm font-semibold text-gray-700 w-24">Status:</span>
                            <span className="text-sm font-semibold text-gray-900">
                                {isQuotesView
                                    ? 'Our team is reviewing and matching contractors'
                                    : selectedProject.status === 'reviewed'
                                        ? 'Project completed and reviewed'
                                        : selectedProject.status === 'completed' || selectedProject.status === 'review_pending'
                                            ? 'Project marked complete'
                                            : 'Currently working on this project'}
                            </span>
                        </div>

                        {selectedProject.description && (
                            <div className="border-t border-[#f5ede3] px-10 py-6 bg-[#fdfbfa]">
                                <p className="text-sm text-gray-800 leading-relaxed font-normal">{selectedProject.description}</p>
                            </div>
                        )}

                        <div className="px-10 pb-10">
                            {isQuotesView ? (
                                <div className="mt-4">
                                    {selectedProject.contractors && selectedProject.contractors.length > 0 ? (
                                        <div className="font-bold text-gray-700 text-sm">{selectedProject.contractors.length} contractor(s) reviewing this project.</div>
                                    ) : (
                                        <div className="font-bold text-gray-500 text-sm">No contractors have responded yet.</div>
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-4 max-w-2xl mt-4">
                                    {ownerFeedback && (
                                        <div className={`text-sm font-bold rounded-lg p-3 border ${ownerFeedback.type === 'success'
                                            ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                                            : 'text-red-700 bg-red-50 border-red-200'
                                            }`}>
                                            {ownerFeedback.msg}
                                        </div>
                                    )}

                                    {(selectedProject.status === 'active' || selectedProject.status === 'hired') && (
                                        <button
                                            onClick={() => handleMarkCompleted(selectedProject.id)}
                                            disabled={ownerStatusLoading}
                                            className="bg-[#CCA860] hover:bg-[#b89445] text-[#1c212d] h-[48px] px-5 rounded-xl font-bold text-sm shadow-sm transition-colors text-center cursor-pointer disabled:opacity-60"
                                        >
                                            {ownerStatusLoading ? 'Updating...' : 'Mark as Completed'}
                                        </button>
                                    )}

                                    {(selectedProject.review_requested && !selectedProject.review_submitted) && (
                                        <div className="border border-[#f0e3cb] bg-[#fffaf1] rounded-xl p-4">
                                            <p className="text-sm font-bold text-gray-900 mb-3">Contractor requested a review. Please leave your rating.</p>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                <div>
                                                    <label className="block text-xs font-bold text-gray-700 mb-1.5">Rating</label>
                                                    <select
                                                        value={reviewForm.rating}
                                                        onChange={(e) => setReviewForm((prev) => ({ ...prev, rating: Number(e.target.value) }))}
                                                        className="w-full h-11 px-3 rounded-xl border border-gray-200 text-sm font-semibold focus:border-[#CCA860] outline-none"
                                                    >
                                                        <option value={5}>5 - Excellent</option>
                                                        <option value={4}>4 - Very Good</option>
                                                        <option value={3}>3 - Good</option>
                                                        <option value={2}>2 - Fair</option>
                                                        <option value={1}>1 - Poor</option>
                                                    </select>
                                                </div>
                                                <div className="md:col-span-2">
                                                    <label className="block text-xs font-bold text-gray-700 mb-1.5">Review</label>
                                                    <textarea
                                                        value={reviewForm.review}
                                                        onChange={(e) => setReviewForm((prev) => ({ ...prev, review: e.target.value }))}
                                                        rows={3}
                                                        placeholder="Share your experience..."
                                                        className="w-full p-3 rounded-xl border border-gray-200 text-sm font-medium focus:border-[#CCA860] outline-none resize-none"
                                                    />
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => handleSubmitReview(selectedProject)}
                                                disabled={ownerStatusLoading}
                                                className="mt-3 bg-[#1c212d] hover:bg-[#111827] text-white h-[42px] px-5 rounded-lg font-bold text-sm transition-colors cursor-pointer disabled:opacity-60"
                                            >
                                                {ownerStatusLoading ? 'Submitting...' : 'Submit Review'}
                                            </button>
                                        </div>
                                    )}

                                    {(() => {
                                        const hiredC = selectedProject.contractors?.find(c => c.invite_status === 'hired');
                                        const email = hiredC?.email || hiredC?.user_email;
                                        return email ? (
                                            <a href={`mailto:${email}`} className="inline-flex bg-[#2d3748] hover:bg-[#1a202c] text-white h-[44px] px-5 rounded-xl font-bold text-sm shadow-sm transition-colors text-center cursor-pointer items-center justify-center">
                                                Contact
                                            </a>
                                        ) : (
                                            <button className="inline-flex bg-[#2d3748] hover:bg-[#1a202c] text-white h-[44px] px-5 rounded-xl font-bold text-sm shadow-sm transition-colors text-center cursor-pointer items-center justify-center">
                                                Contact
                                            </button>
                                        );
                                    })()}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-8 w-full xl:max-w-sm">
                        {(selectedProject.contractors && selectedProject.contractors.length > 0) ? selectedProject.contractors.map((contractor) => (
                            <div key={contractor.id} className="bg-white rounded-3xl border border-gray-100 shadow-sm p-10 text-center flex flex-col items-center">
                                {contractor.avatar_url ? (
                                    <img src={contractor.avatar_url} alt="Contractor" className="h-24 w-24 rounded-full object-cover mb-4" />
                                ) : (
                                    <div className="h-24 w-24 rounded-full bg-[#CCA860] flex items-center justify-center text-white font-bold text-3xl mb-4">
                                        {(contractor.name || 'C').charAt(0)}
                                    </div>
                                )}
                                <h3 className="text-2xl font-semibold text-gray-900 mb-1">{contractor.name || "Contractor Name"}</h3>
                                {contractor.rating && (
                                    <div className="flex items-center mt-1 mb-6">
                                        <span className="text-[#cca550] font-semibold text-sm mr-1">★ {contractor.rating}</span>
                                        <span className="text-xs font-semibold text-gray-800">({contractor.reviews || 0} reviews)</span>
                                    </div>
                                )}

                                <div className="flex flex-wrap justify-center gap-3 mb-6">
                                    <span className="bg-white border border-gray-200 px-4 py-1.5 rounded-full text-xs font-semibold text-gray-900 flex items-center">
                                        <ShieldCheck className="h-4 w-4 text-[#cca550] mr-1.5" /> Verified Pro
                                    </span>
                                </div>

                                    <div className="w-full space-y-4 mb-6">
                                        {contractor.rate && (
                                            <div className="flex justify-between items-center border-b border-gray-50 pb-3">
                                                <span className="text-sm font-semibold text-gray-700">Rate:</span>
                                                <span className="text-sm font-semibold text-gray-900">{contractor.rate}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between items-center border-b border-gray-50 pb-3">
                                            <span className="text-sm font-semibold text-gray-700">Status:</span>
                                            <span className="text-sm font-bold text-[#cca550] capitalize">
                                                {isQuotesView ? contractor.invite_status : (selectedProject.status || contractor.invite_status)}
                                            </span>
                                        </div>
                                        {contractor.experience && (
                                            <div className="flex justify-between items-center pt-1">
                                                <span className="text-sm font-semibold text-gray-700">Experience:</span>
                                            <span className="text-sm font-semibold text-gray-900">{contractor.experience} years</span>
                                        </div>
                                    )}
                                </div>

                                {isQuotesView && contractor.invite_status === 'accepted' && (
                                    <div className="flex w-full space-x-3">
                                        <button
                                            disabled={actionLoading}
                                            onClick={() => handleUpdateStatus(contractor.invite_id, 'hired')}
                                            className="flex-1 bg-[#CCA860] hover:bg-[#b89445] text-white py-2.5 rounded-lg font-bold text-sm shadow-sm transition-colors cursor-pointer disabled:opacity-60"
                                        >
                                            {actionLoading ? '...' : 'Hire'}
                                        </button>
                                        <button
                                            disabled={actionLoading}
                                            onClick={() => handleUpdateStatus(contractor.invite_id, 'rejected')}
                                            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2.5 rounded-lg font-bold text-sm shadow-sm transition-colors cursor-pointer disabled:opacity-60"
                                        >
                                            Decline
                                        </button>
                                    </div>
                                )}
                            </div>
                        )) : (
                            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-10 text-center flex flex-col items-center">
                                <h3 className="text-xl font-semibold text-gray-900 mb-1">No contractors yet</h3>
                                <p className="text-sm text-gray-500">Wait for admins to recommend contractors.</p>
                            </div>
                        )}

                        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8 pb-10">
                            {renderProgress(selectedProject.status, activeSubTab)}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // List View
    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 lg:space-y-8 pb-20 fade-in">
            <div>
                <div className="flex items-center justify-between mb-6 lg:mb-8">
                    <h1 className="text-2xl lg:text-3xl font-semibold text-gray-900 tracking-tight">Projects</h1>
                    <button
                        onClick={() => {
                            setCreateFeedback(null);
                            setCreateOpen(true);
                        }}
                        className="bg-[#CCA860] hover:bg-[#b89445] text-[#1c212d] px-4 h-[42px] rounded-lg font-bold text-sm shadow-sm transition-colors cursor-pointer flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        Create Project
                    </button>
                </div>

                <div className="border-b border-gray-200">
                    <nav className="flex space-x-10 px-2">
                        <button
                            onClick={() => setActiveSubTab('quotes')}
                            className={`px-2 py-3 text-sm font-semibold capitalize transition-colors border-b-2 hover:bg-transparent focus:outline-none ${activeSubTab === 'quotes'
                                ? 'border-[#cca550] text-[#1c212d] bg-transparent'
                                : 'border-transparent text-gray-700 hover:text-gray-900 bg-transparent'
                                }`}
                        >
                            Quotes Received
                        </button>
                        <button
                            onClick={() => setActiveSubTab('projects')}
                            className={`px-2 py-3 text-sm font-semibold capitalize transition-colors border-b-2 hover:bg-transparent focus:outline-none ${activeSubTab === 'projects'
                                ? 'border-[#cca550] text-[#1c212d] bg-transparent'
                                : 'border-transparent text-gray-700 hover:text-gray-900 bg-transparent'
                                }`}
                        >
                            Projects
                        </button>
                        <button
                            onClick={() => setActiveSubTab('reviews')}
                            className={`px-2 py-3 text-sm font-semibold capitalize transition-colors border-b-2 hover:bg-transparent focus:outline-none ${activeSubTab === 'reviews'
                                ? 'border-[#cca550] text-[#1c212d] bg-transparent'
                                : 'border-transparent text-gray-700 hover:text-gray-900 bg-transparent'
                                }`}
                        >
                            Reviews
                        </button>
                    </nav>
                </div>
            </div>

            <div className="space-y-6">
                {loading ? (
                    <div className="text-center text-gray-400 font-semibold text-sm">Loading projects...</div>
                ) : currentList.length === 0 ? (
                    <div className="text-center py-16 text-gray-500 font-semibold">
                        No {activeSubTab === 'quotes' ? 'quotes received' : activeSubTab === 'reviews' ? 'review items' : 'active projects'} found.
                    </div>
                ) : currentList.map((item, idx) => {
                    const primaryContractor = item.contractors?.find(c => c.invite_status === 'hired') || item.contractors?.[0] || null;
                    return (
                        <div
                            key={idx}
                            className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col xl:flex-row gap-8 hover:shadow-md transition-shadow cursor-pointer group"
                            onClick={() => setSelectedProject(item)}
                        >
                            {/* Left Image */}
                            <div className="w-[200px] h-[180px] rounded-xl overflow-hidden flex-shrink-0">
                                <img src={item.image || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=600"} alt="Request" className="w-full h-full object-cover" />
                            </div>

                            {/* Center Info */}
                            <div className="flex-1 flex flex-col justify-between py-1">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="font-semibold text-gray-900 text-lg tracking-tight mb-1 leading-tight">{item.projectTitle}</h3>
                                        <p className="text-xs font-medium text-gray-700">{item.submitted}</p>
                                    </div>
                                    <span className="bg-[#e9ecef] text-gray-800 px-4 py-1 rounded-full text-xs font-semibold tracking-wide">
                                        {getProjectBadgeLabel(item, activeSubTab)}
                                    </span>
                                </div>

                                <div className="bg-[#f8f9fa] rounded-2xl p-6 flex flex-col justify-center flex-1 mt-4">
                                    {primaryContractor ? (
                                        <>
                                            <div className="flex justify-between items-center mb-6">
                                                <h4 className="text-[15px] font-semibold text-gray-900">{primaryContractor.name}</h4>
                                                {primaryContractor.rating && (
                                                    <div className="flex items-center">
                                                        <span className="text-[#cca550] font-semibold text-sm mr-1">★ {primaryContractor.rating}</span>
                                                        <span className="text-xs font-semibold text-gray-800">({primaryContractor.reviews || 0} reviews)</span>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex justify-between items-end">
                                                <ul className="space-y-2 list-disc pl-5 text-sm font-semibold text-gray-700">
                                                    {primaryContractor.experience && <li>{primaryContractor.experience} years experience</li>}
                                                    <li>{primaryContractor.address || primaryContractor.location || item.location || '—'}</li>
                                                </ul>
                                                {primaryContractor.rate && (
                                                    <span className="text-xl font-semibold text-gray-900">{primaryContractor.rate}</span>
                                                )}
                                            </div>
                                        </>
                                    ) : (
                                        <div className="text-sm font-semibold text-gray-500">No contractor assigned yet — waiting for admin.</div>
                                    )}
                                </div>
                            </div>

                            {/* Right Progress */}
                            <div className="w-[240px] flex items-center xl:border-l border-gray-100 xl:pl-8 flex-shrink-0 pt-4 xl:pt-0">
                                {renderProgress(item.status, activeSubTab)}
                            </div>
                        </div>
                    );
                })}
            </div>

            {createOpen && (
                <div className="fixed inset-0 bg-black/45 z-[100000] flex items-center justify-center p-4">
                    <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl border border-gray-100 p-6 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-5">
                            <h3 className="text-lg font-bold text-gray-900">Create New Project</h3>
                            <button onClick={() => setCreateOpen(false)} className="text-gray-500 hover:text-gray-800 cursor-pointer">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold text-gray-700 mb-1.5">Project Title</label>
                                <input
                                    value={createForm.projectTitle}
                                    onChange={(e) => setCreateForm((prev) => ({ ...prev, projectTitle: e.target.value }))}
                                    className="w-full h-11 px-4 rounded-xl border border-gray-200 text-sm font-semibold focus:border-[#CCA860] outline-none"
                                    placeholder="Example: Roof Repair for Front Section"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1.5">Property Size</label>
                                <input
                                    value={createForm.size}
                                    onChange={(e) => setCreateForm((prev) => ({ ...prev, size: e.target.value }))}
                                    className="w-full h-11 px-4 rounded-xl border border-gray-200 text-sm font-semibold focus:border-[#CCA860] outline-none"
                                    placeholder="Example: 1800 sq ft"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1.5">Timeline</label>
                                <input
                                    value={createForm.timeline}
                                    onChange={(e) => setCreateForm((prev) => ({ ...prev, timeline: e.target.value }))}
                                    className="w-full h-11 px-4 rounded-xl border border-gray-200 text-sm font-semibold focus:border-[#CCA860] outline-none"
                                    placeholder="Example: Within 2 weeks"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold text-gray-700 mb-1.5">Location / ZIP</label>
                                <input
                                    value={createForm.location}
                                    onChange={(e) => setCreateForm((prev) => ({ ...prev, location: e.target.value }))}
                                    className="w-full h-11 px-4 rounded-xl border border-gray-200 text-sm font-semibold focus:border-[#CCA860] outline-none"
                                    placeholder="City or ZIP"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold text-gray-700 mb-1.5">Project Description</label>
                                <textarea
                                    value={createForm.description}
                                    onChange={(e) => setCreateForm((prev) => ({ ...prev, description: e.target.value }))}
                                    rows={4}
                                    className="w-full p-4 rounded-xl border border-gray-200 text-sm font-medium focus:border-[#CCA860] outline-none resize-none"
                                    placeholder="Describe the work needed..."
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-xs font-bold text-gray-700 mb-1.5">Project Image (optional)</label>
                                <label className="w-full h-11 px-4 rounded-xl border border-dashed border-gray-300 text-sm font-semibold text-gray-600 hover:border-[#CCA860] cursor-pointer flex items-center gap-2">
                                    <Upload className="h-4 w-4 text-[#CCA860]" />
                                    Upload Image
                                    <input type="file" accept="image/*" className="hidden" onChange={handleProjectImageChange} />
                                </label>
                            </div>
                        </div>

                        {createFeedback && (
                            <p className={`mt-4 text-sm font-bold rounded-lg p-3 border ${createFeedback.type === 'success'
                                ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                                : 'text-red-700 bg-red-50 border-red-200'
                                }`}>
                                {createFeedback.msg}
                            </p>
                        )}

                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={() => setCreateOpen(false)}
                                className="flex-1 h-[44px] border border-gray-200 rounded-lg font-bold text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleCreateProject}
                                disabled={createLoading}
                                className="flex-1 h-[44px] bg-[#CCA860] hover:bg-[#b89445] text-white rounded-lg font-bold text-sm transition-colors cursor-pointer disabled:opacity-60"
                            >
                                {createLoading ? 'Creating...' : 'Create Project'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
