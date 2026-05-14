import React, { useState, useEffect } from 'react';
import {
    Building2,
    MapPin,
    Calendar,
    TrendingUp,
    FileText,
    Users,
    Clock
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

function getMilestoneState(status) {
    // Returns [proposalAccepted, workInProgress, workCompleted, reviewSubmitted]
    switch (status) {
        case 'hired': return [true, false, false, false];
        case 'active': return [true, true, false, false];
        case 'completed': return [true, true, true, false];
        case 'review_pending': return [true, true, true, false];
        case 'reviewed': return [true, true, true, true];
        default: return [false, false, false, false];
    }
}

export default function OwnerDashboardTab({ onNavigate, homeowner }) {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const userId = window.buildsynData?.userId || '';
        if (!userId) { setLoading(false); return undefined; }
        const fetchProjects = () => {
            fetch(`/wp-json/buildsyn/v1/homeowners?user_id=${userId}`)
                .then(r => r.ok ? r.json() : [])
                .then(data => { setProjects(Array.isArray(data) ? data : []); })
                .catch(() => {})
                .finally(() => setLoading(false));
        };
        fetchProjects();
        const timer = setInterval(fetchProjects, 15000);
        return () => clearInterval(timer);
    }, []);

    const activeProject = projects.find(p => p.status !== 'cancelled') || null;
    const hiredContractor = activeProject?.contractors?.find(c => c.invite_status === 'hired') || activeProject?.contractors?.[0] || null;

    const totalProjects = projects.length;
    const activeCount = projects.filter(p => ['reviewing', 'active', 'hired', 'review_pending'].includes(p.status)).length;
    const completedCount = projects.filter(p => ['completed', 'reviewed'].includes(p.status)).length;

    const milestoneSteps = getMilestoneState(activeProject?.status);

    if (loading) return <div className="p-8 pb-20 fade-in text-center text-gray-500 font-bold mt-10">Loading Dashboard...</div>;

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 lg:space-y-8 pb-20 fade-in">

            {/* Header */}
            <div>
                <h1 className="text-3xl font-semibold text-gray-900 tracking-tight mb-2">Dashboard</h1>
                <p className="text-gray-800 font-medium">Welcome back, {homeowner?.first_name || window.buildsynData?.firstName || 'Home Owner'}. Here's an overview of your projects.</p>
            </div>

            {/* Quick Insights */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex items-center gap-4">
                    <div className="h-12 w-12 bg-[#fcfaf5] rounded-xl flex items-center justify-center flex-shrink-0">
                        <FileText className="h-6 w-6 text-[#CCA860]" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-gray-900">{totalProjects}</p>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Total Requests</p>
                    </div>
                </div>
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex items-center gap-4">
                    <div className="h-12 w-12 bg-[#fcfaf5] rounded-xl flex items-center justify-center flex-shrink-0">
                        <Clock className="h-6 w-6 text-[#CCA860]" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-gray-900">{activeCount}</p>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Active Projects</p>
                    </div>
                </div>
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex items-center gap-4">
                    <div className="h-12 w-12 bg-[#fcfaf5] rounded-xl flex items-center justify-center flex-shrink-0">
                        <TrendingUp className="h-6 w-6 text-[#CCA860]" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold text-gray-900">{completedCount}</p>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Completed</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">

                {/* Left Content Area */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Active Request Project Card */}
                    <div className="bg-[#fcfaf5] rounded-[32px] border border-[#f5ede3] shadow-sm overflow-hidden p-8">
                        {activeProject ? (
                            <>
                                <div className="flex flex-col md:flex-row gap-8 mb-8">
                                    <div className="w-full md:w-[320px] h-[220px] rounded-2xl overflow-hidden flex-shrink-0">
                                        <img
                                            src={activeProject.image || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800"}
                                            alt="Project"
                                            className="w-full h-full object-cover"
                                        />
                                    </div>

                                    <div className="flex-1 flex flex-col pt-2">
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="font-bold text-gray-900 text-[22px] tracking-tight">{activeProject.projectTitle}</h3>
                                            <span className="bg-[#e9ecef] text-gray-800 px-4 py-1.5 rounded-full text-[13px] font-bold">
                                                {activeProject.status === 'reviewing'
                                                    ? 'In Review'
                                                    : activeProject.status === 'active' || activeProject.status === 'hired'
                                                        ? 'In Progress'
                                                        : activeProject.status === 'review_pending'
                                                            ? 'Review Pending'
                                                            : activeProject.status === 'reviewed'
                                                                ? 'Reviewed'
                                                                : activeProject.status}
                                            </span>
                                        </div>
                                        <p className="text-[13px] font-semibold text-gray-500 mb-6">{activeProject.submitted}</p>

                                        <div className="space-y-4">
                                            <div className="flex items-center text-[15px] font-bold text-gray-800">
                                                <MapPin className="h-[18px] w-[18px] mr-3 text-[#CCA860] flex-shrink-0" /> {activeProject.location || 'Location not set'}
                                            </div>
                                            <div className="flex items-center text-[15px] font-bold text-gray-800">
                                                <Building2 className="h-[18px] w-[18px] mr-3 text-[#CCA860] flex-shrink-0" /> {activeProject.size || 'Size not specified'}
                                            </div>
                                            <div className="flex items-center text-[15px] font-bold text-gray-800">
                                                <Calendar className="h-[18px] w-[18px] mr-3 text-[#CCA860] flex-shrink-0" /> {activeProject.timeline || 'Timeline not set'}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-t border-b border-[#f0e6da] py-6 flex items-center mb-8">
                                    <span className="text-[15px] font-semibold text-gray-800 w-24">Status:</span>
                                    <span className="text-[15px] font-bold text-gray-900">
                                        {activeProject.status === 'reviewing'
                                            ? 'Our team is reviewing and matching contractors'
                                            : activeProject.status === 'hired' || activeProject.status === 'active'
                                                ? 'Project is active and progressing'
                                                : activeProject.status === 'review_pending'
                                                    ? 'Project completed. Waiting for your review submission.'
                                                    : activeProject.status === 'reviewed'
                                                        ? 'Project completed and review submitted.'
                                                : 'Project is being processed'}
                                    </span>
                                </div>

                                {activeProject.description && (
                                    <div className="text-[15px] text-gray-600 font-medium leading-relaxed">
                                        <p>{activeProject.description}</p>
                                    </div>
                                )}

                                <div className="mt-6 flex gap-3">
                                    <button
                                        onClick={() => onNavigate('projects')}
                                        className="bg-[#CCA860] hover:bg-[#b89445] text-[#1c212d] px-6 h-[44px] rounded-xl font-bold text-sm shadow-sm transition-colors cursor-pointer"
                                    >
                                        View All Projects
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="p-10 text-center">
                                <div className="h-16 w-16 bg-[#CCA860]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <FileText className="h-8 w-8 text-[#CCA860]" />
                                </div>
                                <h3 className="text-lg font-bold text-gray-900 mb-2">No Active Projects</h3>
                                <p className="text-gray-500 font-semibold text-sm mb-6">Submit a project request to get matched with verified contractors.</p>
                                <button
                                    onClick={() => onNavigate('projects')}
                                    className="bg-[#CCA860] hover:bg-[#b89445] text-[#1c212d] px-6 h-[44px] rounded-xl font-bold text-sm shadow-sm transition-colors cursor-pointer"
                                >
                                    Submit a Request
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Sidebar Area */}
                <div className="space-y-6">

                    {/* Contractor Match Card */}
                    <div className="bg-white rounded-[32px] border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] p-10 flex flex-col items-center">
                        {hiredContractor ? (
                            <>
                                <div className="h-28 w-28 rounded-full overflow-hidden mb-6 border-4 border-white shadow-md">
                                    {hiredContractor.avatar_url ? (
                                        <img src={hiredContractor.avatar_url} alt="Contractor" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full bg-[#CCA860] flex items-center justify-center text-white font-bold text-2xl">
                                            {(hiredContractor.name || 'C').charAt(0)}
                                        </div>
                                    )}
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 tracking-tight mb-2">{hiredContractor.name}</h3>
                                <div className="flex items-center justify-center mb-6 w-full">
                                    <span className="text-[#CCA860] font-bold text-sm mr-1">★ {hiredContractor.rating || '—'}</span>
                                    <span className="text-xs font-semibold text-gray-800">({hiredContractor.reviews || 0} reviews)</span>
                                </div>

                                <div className="flex flex-wrap justify-center gap-2 mb-10 w-full">
                                    <span className="border border-gray-200 rounded-full px-4 py-1.5 text-xs font-bold text-gray-800 flex items-center shadow-sm">
                                        <GoldCheckIcon /> Verified Pro
                                    </span>
                                    {hiredContractor.license && (
                                        <span className="border border-gray-200 rounded-full px-4 py-1.5 text-xs font-bold text-gray-800 flex items-center shadow-sm">
                                            <GoldCheckIcon /> Licensed
                                        </span>
                                    )}
                                    {hiredContractor.insurance && (
                                        <span className="border border-gray-200 rounded-full px-4 py-1.5 text-xs font-bold text-gray-800 flex items-center shadow-sm mt-1">
                                            <GoldCheckIcon /> Insured
                                        </span>
                                    )}
                                </div>

                                <div className="w-full space-y-5">
                                    <div className="flex justify-between items-center text-[13px]">
                                        <span className="font-bold text-gray-600">Rate:</span>
                                        <span className="font-bold text-gray-900">{hiredContractor.rate || '—'}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-[13px]">
                                        <span className="font-bold text-gray-600">Availability:</span>
                                        <span className="font-bold text-gray-900">{hiredContractor.availability || 'Full time'}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-[13px]">
                                        <span className="font-bold text-gray-600">Location:</span>
                                        <span className="font-bold text-gray-900">{hiredContractor.address || hiredContractor.location || '—'}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-[13px]">
                                        <span className="font-bold text-gray-600">Experience:</span>
                                        <span className="font-bold text-gray-900">{hiredContractor.experience ? `${hiredContractor.experience} years` : '—'}</span>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="text-center py-4">
                                <div className="h-20 w-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                                    <Users className="h-10 w-10 text-gray-300" />
                                </div>
                                <h3 className="text-base font-bold text-gray-700 mb-1">No Contractor Yet</h3>
                                <p className="text-xs font-medium text-gray-500">A contractor will appear here once your project is accepted.</p>
                            </div>
                        )}
                    </div>

                    {/* Milestone Tracker Card */}
                    {activeProject && (
                        <div className="bg-white rounded-[32px] border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] p-10 pt-12 pl-12 flex flex-col">
                            <TrackerStep title="Proposal accepted" completed={milestoneSteps[0]} active={!milestoneSteps[0]} />
                            <TrackerStep title="Work in progress" completed={milestoneSteps[1]} active={milestoneSteps[0] && !milestoneSteps[1]} />
                            <TrackerStep title="Work completed" completed={milestoneSteps[2]} active={milestoneSteps[1] && !milestoneSteps[2]} />
                            <TrackerStep title="Submit a review" completed={milestoneSteps[3]} active={milestoneSteps[2] && !milestoneSteps[3]} isLast={true} />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
