import React, { useState, useEffect } from 'react';
import {
    Building2,
    MapPin,
    Calendar,
    TrendingUp
} from 'lucide-react';

export default function DashboardTab({ onNavigate, contractor }) {
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchLeads = React.useCallback(async () => {
        if (!contractor?.id) {
            setLeads([]);
            setLoading(false);
            return;
        }
        try {
            const res = await fetch(`/wp-json/buildsyn/v1/homeowners?contractor_id=${contractor.id}`);
            if (res.ok) setLeads(await res.json());
        } catch (e) {
            console.error(e);
        }
        setLoading(false);
    }, [contractor?.id]);

    useEffect(() => {
        fetchLeads();
    }, [fetchLeads]);

    useEffect(() => {
        if (!contractor?.id) return undefined;
        const timer = setInterval(fetchLeads, 15000);
        return () => clearInterval(timer);
    }, [fetchLeads, contractor?.id]);

    if (!contractor) {
        return (
            <div className="p-8 pb-20 fade-in text-center text-gray-500 font-bold mt-10">
                Contractor profile not found yet. Complete onboarding first.
            </div>
        );
    }

    // Derive sections from real data
    const activeProjects = leads.filter(l => ['hired', 'active', 'review_pending'].includes(l.status)).slice(0, 2);
    const acceptedLeads  = leads.filter(l => l.status === 'accepted');

    if (loading) return (
        <div className="p-8 pb-20 fade-in text-center text-gray-500 font-bold mt-10">Loading Dashboard...</div>
    );

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 lg:space-y-8 pb-20 fade-in">

            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight mb-1">Dashboard</h1>
                <p className="text-sm text-gray-500 font-medium">Welcome back, {contractor?.name?.split(' ')[0] || 'there'}.</p>
            </div>

            {/* Status banners */}
            {contractor?.status === 'rejected' && (
                <div className="bg-red-50 border border-red-200 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h3 className="text-red-800 font-bold text-base mb-1">Application Rejected</h3>
                        <p className="text-red-700 font-medium text-sm">Your application was rejected. View your profile for details and to reapply.</p>
                    </div>
                    <button onClick={() => onNavigate && onNavigate('profile')} className="bg-red-600 hover:bg-red-700 text-white font-bold text-sm px-6 py-2.5 rounded-xl transition-colors shadow-sm whitespace-nowrap">
                        View Profile
                    </button>
                </div>
            )}
            {contractor?.status === 'pending' && (
                <div className="bg-amber-50 border border-amber-200 p-6 rounded-2xl">
                    <h3 className="text-amber-800 font-bold text-base mb-1">Application Under Review</h3>
                    <p className="text-amber-700 font-medium text-sm">Your application is being reviewed. We'll notify you once approved.</p>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6 lg:gap-8">

                {/* Left column */}
                <div className="space-y-10">

                    {/* Active Projects */}
                    <section>
                        <h2 className="text-base font-bold text-gray-900 mb-4 tracking-tight">Active Projects</h2>
                        {activeProjects.length === 0 ? (
                            <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-8 text-center">
                                <p className="text-sm text-gray-400 font-semibold">No active projects yet.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {activeProjects.map((project, idx) => (
                                    <div
                                        key={idx}
                                        onClick={() => onNavigate && onNavigate('projects')}
                                        className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col transition-shadow hover:shadow-md cursor-pointer"
                                    >
                                        <div className="relative h-44 overflow-hidden">
                                            <img
                                                src={project.image || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=600'}
                                                alt="Project"
                                                className="w-full h-full object-cover"
                                            />
                                            <span className="absolute top-3 right-3 bg-white text-gray-800 text-[11px] font-bold px-3 py-1 rounded-full shadow-sm">
                                                Working
                                            </span>
                                        </div>
                                        <div className="p-5 flex-1 flex flex-col justify-between">
                                            <div>
                                                <h3 className="font-bold text-gray-900 text-base mb-1">{project.projectTitle}</h3>
                                                <p className="text-xs font-medium text-gray-500">{project.submitted}</p>
                                            </div>
                                            <div className="mt-5 text-right">
                                                <button className="bg-[#CCA860] hover:bg-[#b89445] text-white px-5 py-2 rounded-lg font-bold text-sm shadow-sm transition-colors">
                                                    View Details
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                </div>

                {/* Right sidebar — Quick Insights */}
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                        <h3 className="text-base font-bold text-gray-900 flex items-center mb-6">
                            <TrendingUp className="h-5 w-5 mr-2 text-gray-500" />
                            Quick Insights
                        </h3>
                        <ul className="space-y-6">
                            <li className="flex items-center">
                                <div className="h-10 w-10 border-2 border-[#CCA860] rounded-full flex items-center justify-center font-bold text-gray-900 mr-4 flex-shrink-0 text-sm">
                                    {activeProjects.length}
                                </div>
                                <span className="font-semibold text-sm text-gray-900">Active Projects</span>
                            </li>
                            <li className="flex items-center">
                                <div className="h-10 w-10 border-2 border-[#CCA860] rounded-full flex items-center justify-center font-bold text-gray-900 mr-4 flex-shrink-0 text-sm">
                                    {acceptedLeads.length}
                                </div>
                                <span className="font-semibold text-sm text-gray-900">Pending proposals</span>
                            </li>
                            <li className="flex items-center">
                                <div className="h-10 w-10 border-2 border-[#CCA860] rounded-full flex items-center justify-center font-bold text-gray-900 mr-4 flex-shrink-0 text-sm">
                                    {acceptedLeads.length}
                                </div>
                                <span className="font-semibold text-sm text-gray-900">Received quotes</span>
                            </li>
                        </ul>
                    </div>
                </div>

            </div>
        </div>
    );
}
