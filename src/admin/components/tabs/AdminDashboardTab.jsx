import React, { useState, useEffect } from 'react';
import {
    Building2,
    Users,
    ThumbsUp,
    Star,
    TrendingUp,
    ArrowUpRight,
    MoreVertical,
    ChevronDown
} from 'lucide-react';

export default function AdminDashboardTab({ onNavigate }) {
    const [stats, setStats] = useState(null);
    const [monthlyStats, setMonthlyStats] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsRes, monthlyRes] = await Promise.all([
                    fetch('/wp-json/buildsyn/v1/admin/stats'),
                    fetch('/wp-json/buildsyn/v1/admin/monthly-stats')
                ]);
                if (statsRes.ok) setStats(await statsRes.json());
                if (monthlyRes.ok) setMonthlyStats(await monthlyRes.json());
            } catch (e) {
                console.error(e);
            }
            setLoading(false);
        };
        fetchData();
    }, []);

    const topCards = [
        { title: "New Contractors", value: stats?.metrics?.newContractors ?? '-', icon: Building2, color: "bg-blue-50 text-blue-600" },
        { title: "New Home Owners", value: stats?.metrics?.newHomeowners ?? '-', icon: Users, color: "bg-emerald-50 text-emerald-600" },
        { title: "Leads Generated", value: stats?.metrics?.leadsGenerated ?? '-', icon: ThumbsUp, color: "bg-amber-50 text-amber-600" },
        { title: "Total Reviews", value: stats?.metrics?.reviewsAdded ?? '-', icon: Star, color: "bg-violet-50 text-violet-600" },
    ];

    // Calculate progress bar widths from real data
    const projectTotal = (stats?.projects?.active || 0) + (stats?.projects?.pending || 0) + (stats?.projects?.cancelled || 0);
    const activeWidth   = projectTotal > 0 ? Math.round((stats.projects.active   / projectTotal) * 100) : 0;
    const pendingWidth  = projectTotal > 0 ? Math.round((stats.projects.pending  / projectTotal) * 100) : 0;
    const cancelWidth   = projectTotal > 0 ? Math.round((stats.projects.cancelled / projectTotal) * 100) : 0;

    // Chart: derive bar heights from monthly stats
    const maxVal = Math.max(...monthlyStats.map(m => Math.max(m.contractors, m.homeowners)), 1);

    if (loading) return <div className="p-8 pb-20 fade-in text-center text-gray-500 font-bold mt-10">Loading Dashboard Data...</div>;

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto space-y-6 lg:space-y-8 pb-20 fade-in">

            {/* Header */}
            <div className="flex justify-between items-end mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Dashboards</h1>
                </div>
            </div>

            {/* Top Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {topCards.map((card, index) => {
                    const Icon = card.icon;
                    return (
                        <div key={index} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col relative group hover:border-[#CCA860]/30 transition-colors">
                            <div className="flex justify-between items-start mb-4">
                                <div className={`p-3 rounded-xl ${card.color}`}>
                                    <Icon className="h-6 w-6" />
                                </div>
                                <button className="text-gray-400 hover:text-gray-900 p-1">
                                    <MoreVertical className="h-5 w-5" />
                                </button>
                            </div>
                            <div>
                                <h3 className="text-[13px] font-bold text-gray-400 mb-1">{card.title}</h3>
                                <div className="flex items-end justify-between">
                                    <div className="text-3xl font-bold text-gray-900 tracking-tight">{card.value}</div>
                                    <div className="flex items-center text-[12px] font-bold px-2 rounded-md bg-emerald-50 text-emerald-600">
                                        <TrendingUp className="h-3 w-3 mr-1" /> Live
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Charts / Insights Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6 lg:gap-8 mt-6 lg:mt-8">

                {/* Bar Chart — real monthly data */}
                <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm relative overflow-hidden flex flex-col min-h-[450px]">
                    <div className="flex justify-between items-start mb-8 relative z-10">
                        <div>
                            <h2 className="text-lg font-bold text-gray-900 mb-1">New Registrations</h2>
                            <p className="text-sm font-semibold text-gray-500">Contractors (blue) vs Homeowners (green) — last 12 months.</p>
                        </div>
                        <div className="flex items-center gap-4 text-[11px] font-bold text-gray-500">
                            <span className="flex items-center gap-1.5"><span className="inline-block w-3 h-3 rounded-sm bg-[#3366FF]"></span> Contractors</span>
                            <span className="flex items-center gap-1.5"><span className="inline-block w-3 h-3 rounded-sm bg-[#00D084]"></span> Homeowners</span>
                        </div>
                    </div>

                    <div className="flex-1 flex flex-col justify-end relative z-10 mt-8 pb-10 border-b border-gray-100/50">
                        <div className="absolute inset-0 flex flex-col justify-between pt-4 pb-14 opacity-30 pointer-events-none">
                            {[0, 1, 2, 3].map(i => (
                                <div key={i} className="border-b border-dashed border-gray-300 w-full h-[1px]"></div>
                            ))}
                            <div className="border-b border-solid border-gray-300 w-full h-[1px]"></div>
                        </div>

                        <div className="flex justify-between items-end h-[280px] px-4 relative">
                            {monthlyStats.length > 0 ? monthlyStats.map((m, i) => (
                                <div key={i} className="flex gap-1.5 items-end justify-center w-full px-1 group">
                                    <div
                                        className="w-1/2 bg-[#3366FF] rounded-t-sm transition-all duration-300 group-hover:bg-[#254bbf] min-h-[4px]"
                                        style={{ height: `${Math.max((m.contractors / maxVal) * 100, 2)}%` }}
                                    ></div>
                                    <div
                                        className="w-1/2 bg-[#00D084] rounded-t-sm transition-all duration-300 group-hover:bg-[#009c63] min-h-[4px]"
                                        style={{ height: `${Math.max((m.homeowners / maxVal) * 100, 2)}%` }}
                                    ></div>
                                    <div className="absolute -bottom-8 text-[11px] font-bold text-gray-400">{m.label}</div>
                                </div>
                            )) : (
                                <div className="w-full flex items-center justify-center text-gray-400 text-sm font-semibold">No data yet</div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Quick Insights Column */}
                <div className="space-y-6">
                    <div className="bg-[#1c212d] rounded-3xl p-8 shadow-sm text-white overflow-hidden relative">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[#cca550] rounded-full blur-[80px] opacity-30 -mr-10 -mt-10"></div>

                        <h2 className="text-lg font-bold text-white mb-6 relative z-10">Platform Activity</h2>

                        <div className="space-y-6 relative z-10">
                            <div>
                                <div className="flex justify-between text-sm font-semibold mb-2">
                                    <span className="text-gray-300">Active Projects</span>
                                    <span className="text-white font-bold">{stats?.projects?.active || 0}</span>
                                </div>
                                <div className="w-full bg-white/10 rounded-full h-2">
                                    <div className="bg-[#00D084] h-2 rounded-full transition-all duration-500" style={{ width: `${activeWidth}%` }}></div>
                                </div>
                            </div>

                            <div>
                                <div className="flex justify-between text-sm font-semibold mb-2">
                                    <span className="text-gray-300">Projects Under Review</span>
                                    <span className="text-white font-bold">{stats?.projects?.pending || 0}</span>
                                </div>
                                <div className="w-full bg-white/10 rounded-full h-2">
                                    <div className="bg-[#CCA860] h-2 rounded-full transition-all duration-500" style={{ width: `${pendingWidth}%` }}></div>
                                </div>
                            </div>

                            <div>
                                <div className="flex justify-between text-sm font-semibold mb-2">
                                    <span className="text-gray-300">Cancelled Leads</span>
                                    <span className="text-white font-bold">{stats?.projects?.cancelled || 0}</span>
                                </div>
                                <div className="w-full bg-white/10 rounded-full h-2">
                                    <div className="bg-[#FF4D4F] h-2 rounded-full transition-all duration-500" style={{ width: `${cancelWidth}%` }}></div>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={() => onNavigate('leads')}
                            className="w-full mt-10 py-3 bg-white/10 hover:bg-white/20 text-white font-bold text-sm rounded-xl transition-colors flex items-center justify-center relative z-10"
                        >
                            View Leads <ArrowUpRight className="ml-2 h-4 w-4" />
                        </button>
                    </div>

                    {/* Action shortcuts */}
                    <div className="grid grid-cols-2 gap-4">
                        <button onClick={() => onNavigate('contractors')} className="bg-[#fcfaf9] border border-gray-200 hover:border-[#CCA860] hover:bg-white rounded-2xl p-6 text-left transition-all group flex flex-col justify-between h-32">
                            <Building2 className="h-6 w-6 text-gray-500 group-hover:text-[#CCA860] mb-2" />
                            <span className="font-bold text-sm text-gray-900">Manage<br />Contractors</span>
                        </button>
                        <button onClick={() => onNavigate('payments')} className="bg-[#fcfaf9] border border-gray-200 hover:border-[#CCA860] hover:bg-white rounded-2xl p-6 text-left transition-all group flex flex-col justify-between h-32">
                            <Star className="h-6 w-6 text-gray-500 group-hover:text-[#CCA860] mb-2" />
                            <span className="font-bold text-sm text-gray-900">Subscription<br />Revenue</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
