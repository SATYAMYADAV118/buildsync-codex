import React, { useState, useEffect } from 'react';
import { ChevronDown, Trash2 } from 'lucide-react';
import ContractorCard from '../../../components/ContractorCard';
import ContractorProfile from '../../../components/ContractorProfile';

export default function AdminContractorsTab({ onNavigate }) {
    const [subTab, setSubTab] = useState('contractors'); // 'contractors' | 'requests'
    const [selectedProfile, setSelectedProfile] = useState(null);

    const [contractors, setContractors] = useState([]);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    const [rejectingId, setRejectingId] = useState(null);
    const [rejectReason, setRejectReason] = useState('');

    const [filterTrade, setFilterTrade] = useState('All');
    const [filterZip, setFilterZip] = useState('');
    const [filterRating, setFilterRating] = useState('All Ratings');
    const [filterVerified, setFilterVerified] = useState(false);

    const [trades, setTrades] = useState(['All']);

    const filteredContractors = contractors.filter(c => {
        if (filterTrade !== 'All' && c.trade !== filterTrade) return false;
        if (filterZip && !c.location?.toLowerCase().includes(filterZip.toLowerCase()) && !c.zip?.toLowerCase().includes(filterZip.toLowerCase())) return false;
        if (filterVerified && (!c.badges || !c.badges.includes('verified'))) return false;
        if (filterRating !== 'All Ratings') {
            const minRating = parseFloat(filterRating.charAt(0));
            if (parseFloat(c.rating || 0) < minRating) return false;
        }
        return true;
    });

    const fetchContractors = async () => {
        setLoading(true);
        try {
            // Fetch approved for "Contractors"
            let res1 = await fetch('/wp-json/buildsyn/v1/contractors?status=approved');
            if (res1.ok) {
                let data1 = await res1.json();
                setContractors(data1);
            }

            // Fetch pending for "Requests"
            let res2 = await fetch('/wp-json/buildsyn/v1/contractors?status=pending');
            if (res2.ok) {
                let data2 = await res2.json();
                setRequests(data2);
            }

            let settingsRes = await fetch('/wp-json/buildsyn/v1/settings');
            if (settingsRes.ok) {
                let settingsData = await settingsRes.json();
                const projectTypes = Array.isArray(settingsData?.projectTypes) ? settingsData.projectTypes : [];
                const activeTrades = projectTypes
                    .filter((pt) => (pt?.status || 'active') === 'active')
                    .map((pt) => pt?.name)
                    .filter(Boolean);
                setTrades(['All', ...activeTrades]);
            }
        } catch (e) {
            console.error("Failed to fetch contractors", e);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchContractors();
    }, []);

    const handleUpdateStatus = async (id, newStatus, reason = '') => {
        try {
            const res = await fetch(`/wp-json/buildsyn/v1/contractors/${id}/status`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus, reason: reason })
            });
            if (res.ok) {
                setSelectedProfile(null);
                setRejectingId(null);
                setRejectReason('');
                fetchContractors();
            }
        } catch (e) {
            console.error("Failed to update status", e);
        }
    };

    const confirmRejectList = () => {
        if (!rejectReason.trim()) {
            alert('Please provide a reason for rejection.');
            return;
        }
        handleUpdateStatus(rejectingId, 'rejected', rejectReason);
    };

    if (selectedProfile) {
        return (
            <ContractorProfile
                contractor={selectedProfile.data}
                isRequest={selectedProfile.isRequest}
                onBack={() => setSelectedProfile(null)}
                onApprove={() => handleUpdateStatus(selectedProfile.data.id, 'approved')}
                onReject={(reason) => handleUpdateStatus(selectedProfile.data.id, 'rejected', reason)}
                onRecommend={onNavigate ? () => { setSelectedProfile(null); onNavigate('leads'); } : null}
            />
        )
    }

    return (
        <div className="p-4 md:p-8 max-w-[1400px] w-full mx-auto space-y-8 pb-20 fade-in">
            {rejectingId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-6">
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Reject Contractor</h3>
                            <p className="text-sm font-semibold text-gray-500 mb-6">Please provide a reason for rejecting this request. This will be sent to the contractor.</p>
                            <textarea
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                                placeholder="State what was wrong or missing..."
                                className="w-full bg-gray-50 border border-gray-200 text-gray-700 min-h-[120px] p-4 rounded-xl outline-none text-[13px] font-semibold focus:border-[#cca550] mb-6 resize-none"
                            ></textarea>
                            <div className="flex justify-end gap-3">
                                <button onClick={() => setRejectingId(null)} className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-bold text-[13px] transition-colors cursor-pointer">Cancel</button>
                                <button onClick={confirmRejectList} className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold text-[13px] transition-colors shadow-sm cursor-pointer">Confirm Rejection</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div>
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight mb-8">Contractor</h1>

                <div className="border-b border-[#f0e6da] mb-8">
                    <nav className="flex space-x-12 px-6">
                        <button
                            onClick={() => setSubTab('contractors')}
                            className={`py-4 text-[14px] font-bold transition-colors border-b-2 ${subTab === 'contractors'
                                ? 'border-[#cca550] text-[#1c212d]'
                                : 'border-transparent text-gray-400 hover:text-gray-900'
                                }`}
                        >
                            Contractors
                        </button>
                        <button
                            onClick={() => setSubTab('requests')}
                            className={`py-4 text-[14px] font-bold transition-colors border-b-2 ${subTab === 'requests'
                                ? 'border-[#cca550] text-[#1c212d]'
                                : 'border-transparent text-gray-400 hover:text-gray-900'
                                }`}
                        >
                            Contractor Requests
                        </button>
                    </nav>
                </div>
            </div>

            <div className="pt-2">
                {loading ? (
                    <div className="text-center text-gray-400 font-semibold text-sm">Loading contractors...</div>
                ) : subTab === 'contractors' ? (
                    <>
                        <div className="bg-[#fcfaf9] p-6 rounded-2xl border border-gray-100 shadow-sm mb-8">
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Trade</label>
                                    <div className="relative">
                                        <select
                                            className="w-full appearance-none bg-white border border-gray-200 text-gray-700 h-[52px] px-4 pr-8 rounded-lg outline-none text-sm font-semibold focus:border-[#CCA860]"
                                            value={filterTrade}
                                            onChange={(e) => setFilterTrade(e.target.value)}
                                        >
                                            {trades.map(t => <option key={t}>{t}</option>)}
                                        </select>
                                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Zip Code</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            placeholder="Enter Zip"
                                            className="w-full bg-white border border-gray-200 text-gray-700 h-[52px] px-4 rounded-lg outline-none text-sm font-semibold focus:border-[#CCA860]"
                                            value={filterZip}
                                            onChange={(e) => setFilterZip(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Radius</label>
                                    <div className="relative">
                                        <select className="w-full appearance-none bg-white border border-gray-200 text-gray-700 h-[52px] px-4 pr-8 rounded-lg outline-none text-sm font-semibold focus:border-[#CCA860]">
                                            <option>10 miles</option>
                                        </select>
                                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Ratings</label>
                                    <div className="relative">
                                        <select
                                            className="w-full appearance-none bg-white border border-gray-200 text-gray-700 h-[52px] px-4 pr-8 rounded-lg outline-none text-sm font-semibold focus:border-[#CCA860]"
                                            value={filterRating}
                                            onChange={(e) => setFilterRating(e.target.value)}
                                        >
                                            <option>All Ratings</option>
                                            <option>4+ Stars</option>
                                            <option>3+ Stars</option>
                                            <option>2+ Stars</option>
                                            <option>1+ Stars</option>
                                        </select>
                                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="verified"
                                    className="h-4 w-4 text-[#CCA860] focus:ring-[#CCA860] border-gray-300 rounded mr-2"
                                    checked={filterVerified}
                                    onChange={(e) => setFilterVerified(e.target.checked)}
                                />
                                <label htmlFor="verified" className="text-xs font-bold text-gray-900 cursor-pointer">Verified only</label>
                            </div>
                        </div>

                        {filteredContractors.length === 0 ? (
                            <div className="text-center text-gray-500 font-semibold">No approved contractors found matching your filters.</div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {filteredContractors.map(c => (
                                    <ContractorCard key={c.id} contractor={c} isRequest={false} onViewProfile={(con) => setSelectedProfile({ data: con, isRequest: false })} />
                                ))}
                            </div>
                        )}
                    </>
                ) : (
                    <div>
                        {requests.length === 0 ? (
                            <div className="text-center text-gray-500 font-semibold">No pending contractor requests found.</div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                {requests.map(req => (
                                    <ContractorCard
                                        key={req.id}
                                        contractor={req}
                                        isRequest={true}
                                        onViewProfile={(con) => setSelectedProfile({ data: con, isRequest: true })}
                                        onSecondaryAction={() => setRejectingId(req.id)}
                                        secondaryActionIcon={Trash2}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
