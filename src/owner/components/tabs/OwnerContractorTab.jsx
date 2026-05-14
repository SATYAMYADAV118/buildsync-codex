import React, { useState, useEffect, useCallback } from 'react';
import {
    MapPin,
    Bookmark,
    Send,
    CheckCircle2,
    ChevronLeft,
    ShieldCheck,
    Search,
    X,
    Mail,
    Phone
} from 'lucide-react';

const GoldCheckIcon = () => (
    <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="10" fill="#CCA860" />
        <path d="M8 12L11 15L16 9" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const BlackShieldIcon = () => (
    <svg className="h-4 w-4 text-[#2d3748]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2L3 6V11.1C3 16.1 6.8 20.8 12 22C17.2 20.8 21 16.1 21 11.1V6L12 2Z" />
    </svg>
);

const GoldMapPin = () => (
    <svg className="h-4 w-4 text-[#CCA860]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
        <circle cx="12" cy="10" r="3"></circle>
    </svg>
);

const BlackCheck = () => (
    <svg className="h-4 w-4 mr-2 text-[#2d3748]" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="10" fill="currentColor" />
        <path d="M8 12L11 15L16 9" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

export default function OwnerContractorTab({ homeowner }) {
    const [activeTab, setActiveTab] = useState('recommended');
    const [selectedContractor, setSelectedContractor] = useState(null);
    const [recommended, setRecommended] = useState([]);
    const [allContractors, setAllContractors] = useState([]);
    const [saved, setSaved] = useState([]);
    const [savedIds, setSavedIds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [savingId, setSavingId] = useState(null);
    const [search, setSearch] = useState('');
    const [homeownerProjects, setHomeownerProjects] = useState([]);
    const [contactOpen, setContactOpen] = useState(false);
    const [quoteOpen, setQuoteOpen] = useState(false);
    const [selectedProjectId, setSelectedProjectId] = useState('');
    const [quoteLoading, setQuoteLoading] = useState(false);
    const [quoteFeedback, setQuoteFeedback] = useState(null);
    const [detailTab, setDetailTab] = useState('profile');

    const userId = window.buildsynData?.userId;
    const nonce = window.buildsynData?.nonce;

    const fetchRecommended = useCallback(async () => {
        try {
            // Fetch all projects for this homeowner to find recommended contractors
            const res = await fetch(`/wp-json/buildsyn/v1/homeowners?user_id=${userId}`);
            if (!res.ok) return;
            const projects = await res.json();
            setHomeownerProjects(Array.isArray(projects) ? projects : []);
            // Collect all unique contractors from all projects
            const contractorMap = {};
            (projects || []).forEach(project => {
                (project.contractors || []).forEach(c => {
                    if (!contractorMap[c.id]) contractorMap[c.id] = c;
                });
            });
            const unique = Object.values(contractorMap);
            // If no project contractors, fall back to approved contractors
            if (unique.length > 0) {
                setRecommended(unique);
            } else {
                const fallback = await fetch('/wp-json/buildsyn/v1/contractors?status=approved');
                if (fallback.ok) {
                    const data = await fallback.json();
                    setRecommended(data);
                }
            }
        } catch (e) {
            console.error(e);
        }
    }, [userId]);

    const fetchSaved = useCallback(async () => {
        if (!userId) return;
        try {
            const res = await fetch(`/wp-json/buildsyn/v1/homeowners/saved-contractors?user_id=${userId}`, {
                headers: { 'X-WP-Nonce': nonce }
            });
            if (res.ok) {
                const data = await res.json();
                if (Array.isArray(data)) {
                    setSaved(data);
                    setSavedIds(data.map((c) => parseInt(c.id, 10)).filter(Boolean));
                } else {
                    setSaved(data.contractors || []);
                    setSavedIds(data.ids || []);
                }
            }
        } catch (e) {
            console.error(e);
        }
    }, [userId, nonce]);

    const fetchAllContractors = useCallback(async () => {
        try {
            const res = await fetch('/wp-json/buildsyn/v1/contractors?status=approved');
            if (!res.ok) return;
            const data = await res.json();
            setAllContractors(Array.isArray(data) ? data : []);
        } catch (e) {
            console.error(e);
        }
    }, []);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            await Promise.all([fetchRecommended(), fetchSaved(), fetchAllContractors()]);
            setLoading(false);
        };
        if (userId) load();
        else setLoading(false);
    }, [userId, fetchRecommended, fetchSaved, fetchAllContractors]);

    useEffect(() => {
        if (!userId) return undefined;
        const timer = setInterval(() => {
            fetchRecommended();
            fetchSaved();
            fetchAllContractors();
        }, 15000);
        return () => clearInterval(timer);
    }, [userId, fetchRecommended, fetchSaved, fetchAllContractors]);

    useEffect(() => {
        const loadSelectedContractorDetails = async () => {
            if (!selectedContractor?.id) return;
            try {
                const [detailRes, reviewsRes] = await Promise.all([
                    fetch(`/wp-json/buildsyn/v1/contractors/${selectedContractor.id}`),
                    fetch(`/wp-json/buildsyn/v1/contractors/${selectedContractor.id}/reviews`)
                ]);
                const detail = detailRes.ok ? await detailRes.json() : null;
                const reviews = reviewsRes.ok ? await reviewsRes.json() : [];
                if (detail) {
                    setSelectedContractor((prev) => prev ? ({
                        ...prev,
                        ...detail,
                        reviews_list: Array.isArray(reviews) ? reviews : [],
                        reviews_data: Array.isArray(reviews) ? reviews : []
                    }) : prev);
                }
            } catch (e) {
                console.error(e);
            }
        };
        loadSelectedContractorDetails();
    }, [selectedContractor?.id]);

    const handleSaveToggle = async (contractorId, e) => {
        if (e) e.stopPropagation();
        if (!userId) return;
        setSavingId(contractorId);
        try {
            const res = await fetch('/wp-json/buildsyn/v1/homeowners/saved-contractors', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': nonce
                },
                body: JSON.stringify({ user_id: userId, contractor_id: contractorId })
            });
            if (res.ok) {
                const data = await res.json();
                setSavedIds(data.ids || []);
                await fetchSaved();
            }
        } catch (e) {
            console.error(e);
        }
        setSavingId(null);
    };

    const isSaved = (id) => savedIds.includes(parseInt(id)) || savedIds.includes(String(id));

    const currentList = activeTab === 'saved' ? saved : activeTab === 'all' ? allContractors : recommended;
    const filteredList = search.trim()
        ? currentList.filter(c =>
            (c.name || '').toLowerCase().includes(search.toLowerCase()) ||
            (c.company || '').toLowerCase().includes(search.toLowerCase()) ||
            (c.type || '').toLowerCase().includes(search.toLowerCase()) ||
            (c.location || c.address || '').toLowerCase().includes(search.toLowerCase())
        )
        : currentList;

    const handleOpenQuoteModal = () => {
        setQuoteFeedback(null);
        setSelectedProjectId('');
        setQuoteOpen(true);
    };

    const handleSubmitQuoteRequest = async () => {
        if (!selectedContractor?.id || !selectedProjectId) {
            setQuoteFeedback({ type: 'error', msg: 'Please select a project first.' });
            return;
        }

        setQuoteLoading(true);
        setQuoteFeedback(null);
        try {
            const res = await fetch(`/wp-json/buildsyn/v1/projects/${selectedProjectId}/invite`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-WP-Nonce': nonce
                },
                body: JSON.stringify({
                    contractorId: selectedContractor.id,
                    status: 'invited'
                })
            });
            const data = await res.json();
            if (res.ok && data?.success) {
                setQuoteFeedback({ type: 'success', msg: 'Quote request sent to contractor successfully.' });
                await fetchRecommended();
            } else {
                setQuoteFeedback({ type: 'error', msg: data?.message || 'Failed to send quote request.' });
            }
        } catch (e) {
            setQuoteFeedback({ type: 'error', msg: 'Something went wrong while sending the request.' });
        }
        setQuoteLoading(false);
    };

    if (selectedContractor) {
        const serviceAreas = (() => {
            try {
                const sa = selectedContractor.service_areas;
                if (Array.isArray(sa)) return sa;
                if (typeof sa === 'string' && sa) return JSON.parse(sa);
            } catch {}
            return selectedContractor.location ? [selectedContractor.location] : [];
        })();

        const services = (() => {
            try {
                const sv = selectedContractor.services;
                if (Array.isArray(sv)) return sv;
                if (typeof sv === 'string' && sv) return JSON.parse(sv);
            } catch {}
            return selectedContractor.type ? [selectedContractor.type] : [];
        })();

        const gallery = (() => {
            try {
                const g = selectedContractor.gallery;
                if (Array.isArray(g)) return g;
                if (typeof g === 'string' && g) return JSON.parse(g);
            } catch {}
            return [];
        })();

        const reviewsList = (() => {
            try {
                const r = selectedContractor.reviews_data || selectedContractor.reviews_list;
                if (Array.isArray(r)) return r;
                if (typeof r === 'string' && r) return JSON.parse(r);
            } catch {}
            return [];
        })();

        const contractorSaved = isSaved(selectedContractor.id);
        // Only open projects should be available for requesting new contractor quotes.
        const quoteProjects = homeownerProjects.filter((p) => {
            const status = (p.status || '').toLowerCase();
            return !['completed', 'review_pending', 'reviewed', 'cancelled'].includes(status);
        });

        return (
            <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto pb-20 fade-in">
                <button
                    onClick={() => {
                        setSelectedContractor(null);
                        setDetailTab('profile');
                    }}
                    className="flex items-center text-sm font-semibold text-gray-800 hover:text-gray-900 mb-6 transition-colors cursor-pointer"
                >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Back
                </button>

                {/* Banner */}
                <div className="bg-[#fdfaf5] px-10 py-8 rounded-3xl border border-[#CCA860]/20 mb-8 relative">
                    <div className="flex flex-col xl:flex-row gap-8 items-start">
                        {/* Avatar */}
                        <div className="w-32 h-32 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
                            {selectedContractor.image_url ? (
                                <img src={selectedContractor.image_url} className="w-full h-full object-cover" alt="Profile" />
                            ) : (
                                <div className="w-full h-full bg-[#CCA860] flex items-center justify-center text-white font-bold text-4xl">
                                    {(selectedContractor.name || 'C').charAt(0)}
                                </div>
                            )}
                        </div>

                        {/* Info Middle */}
                        <div className="flex-1 flex flex-col justify-center pt-2">
                            <div className="flex items-center mb-1">
                                <h2 className="text-2xl font-bold text-gray-900 mr-4">{selectedContractor.name}</h2>
                                {selectedContractor.rating && (
                                    <>
                                        <span className="text-[#cca550] font-bold text-sm mr-1">★ {selectedContractor.rating}</span>
                                        <span className="text-xs font-semibold text-gray-600">({selectedContractor.reviews || 0} reviews)</span>
                                    </>
                                )}
                            </div>
                            <p className="text-sm font-semibold text-gray-600 mb-4">{selectedContractor.type || selectedContractor.company || "General Contractor"}</p>

                            <div className="flex flex-wrap gap-3 mb-8">
                                <span className="bg-white border border-gray-100 px-4 py-1.5 rounded-full text-xs font-bold text-gray-900 flex items-center shadow-sm">
                                    <GoldCheckIcon /> Verified Pro
                                </span>
                                {selectedContractor.license && (
                                    <span className="bg-white border border-gray-100 px-4 py-1.5 rounded-full text-xs font-bold text-gray-900 flex items-center shadow-sm">
                                        <GoldCheckIcon /> Licensed
                                    </span>
                                )}
                                {selectedContractor.insurance && (
                                    <span className="bg-white border border-gray-100 px-4 py-1.5 rounded-full text-xs font-bold text-gray-900 flex items-center shadow-sm">
                                        <GoldCheckIcon /> Insured
                                    </span>
                                )}
                            </div>

                            <div className="flex gap-4">
                                <button
                                    onClick={() => setContactOpen(true)}
                                    className="bg-[#cca550] hover:bg-[#b89445] text-[#1c212d] px-8 h-[52px] rounded-lg font-bold text-sm shadow-sm transition-colors cursor-pointer"
                                >
                                    Contact
                                </button>
                                <button
                                    onClick={handleOpenQuoteModal}
                                    className="bg-[#2d3748] hover:bg-[#1a202c] text-white px-8 h-[52px] rounded-lg font-bold text-sm shadow-sm transition-colors cursor-pointer"
                                >
                                    Request a Quote
                                </button>
                            </div>
                        </div>

                        {/* Info Right */}
                        <div className="w-full xl:w-[350px] border-l border-[#CCA860]/20 xl:pl-10 flex flex-col justify-center relative pt-2">
                            <button
                                onClick={(e) => handleSaveToggle(selectedContractor.id, e)}
                                disabled={savingId === selectedContractor.id}
                                className={`absolute -top-4 right-0 px-4 py-1.5 bg-white border rounded-lg text-xs font-bold flex items-center shadow-sm hover:bg-gray-50 transition-colors cursor-pointer ${contractorSaved ? 'border-[#CCA860] text-[#CCA860]' : 'border-gray-100 text-gray-800'}`}
                            >
                                <Bookmark className={`h-3.5 w-3.5 mr-2 ${contractorSaved ? 'fill-[#CCA860] text-[#CCA860]' : 'text-[#cca550]'}`} />
                                {contractorSaved ? 'Saved' : 'Save'}
                            </button>

                            <div className="space-y-3.5 mt-2 w-full max-w-[280px]">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-semibold text-gray-600">Rate:</span>
                                    <span className="text-sm font-bold text-gray-900">{selectedContractor.rate || '—'}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-semibold text-gray-600">Availability:</span>
                                    <span className="text-sm font-bold text-gray-900">{selectedContractor.availability || '—'}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-semibold text-gray-600">Location:</span>
                                    <span className="text-sm font-bold text-gray-900">{selectedContractor.location || selectedContractor.address || '—'}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-semibold text-gray-600">Experience:</span>
                                    <span className="text-sm font-bold text-gray-900">{selectedContractor.experience ? `${selectedContractor.experience} yrs` : '—'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Nav Tabs */}
                <div className="border-b border-gray-200 mb-8">
                    <nav className="flex space-x-8 px-2">
                        <button
                            onClick={() => setDetailTab('profile')}
                            className={`px-1 py-3 text-[15px] font-bold capitalize transition-colors border-b-2 cursor-pointer ${detailTab === 'profile' ? 'border-[#CCA860] text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-900'}`}
                        >
                            Profile
                        </button>
                        <button
                            onClick={() => setDetailTab('reviews')}
                            className={`px-1 py-3 text-[15px] font-bold capitalize transition-colors border-b-2 cursor-pointer ${detailTab === 'reviews' ? 'border-[#CCA860] text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-900'}`}
                        >
                            Reviews ({selectedContractor.reviews || 0})
                        </button>
                        <button
                            onClick={() => setDetailTab('gallery')}
                            className={`px-1 py-3 text-[15px] font-bold capitalize transition-colors border-b-2 cursor-pointer ${detailTab === 'gallery' ? 'border-[#CCA860] text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-900'}`}
                        >
                            Gallery
                        </button>
                    </nav>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)_300px] gap-8 items-start">
                    {/* Left Sidebar */}
                    <div className="space-y-6">
                        <div className="bg-[#fcfaf9] border border-gray-100/50 shadow-sm rounded-2xl p-6">
                            <h3 className="font-bold text-gray-900 text-[15px] mb-5">Service Areas</h3>
                            {serviceAreas.length > 0 ? (
                                <ul className="space-y-4">
                                    {serviceAreas.map((area, i) => (
                                        <li key={i} className="flex items-center text-sm font-semibold text-gray-600">
                                            <GoldMapPin /> <span className="ml-3">{area}</span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-gray-500 font-medium">No service areas listed.</p>
                            )}
                        </div>

                        <div className="bg-[#fcfaf9] border border-gray-100/50 shadow-sm rounded-2xl p-6">
                            <h3 className="font-bold text-gray-900 text-[15px] mb-5">Licence & Insurance</h3>
                            <ul className="space-y-6">
                                {[
                                    selectedContractor.license ? `${selectedContractor.company || ''} License` : null,
                                    "General Liability",
                                    selectedContractor.insurance ? "Worker's Comp" : null
                                ].filter(Boolean).map((lic, i) => (
                                    <li key={i} className="flex items-start">
                                        <div className="mt-0.5"><BlackShieldIcon /></div>
                                        <div className="ml-3">
                                            <p className="font-bold text-gray-900 text-sm mb-0.5">{lic}</p>
                                            <p className="text-[11px] font-semibold text-gray-500 uppercase">Verified & Active</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="bg-[#fdfaf5] border border-[#CCA860]/10 shadow-sm rounded-2xl p-8 text-center flex flex-col items-center">
                            <Send className="h-8 w-8 text-[#2d3748] mb-4" />
                            <h4 className="font-bold text-gray-900 text-[15px] mb-6">Ready to Get Started?</h4>
                            <div className="w-full space-y-3">
                                <button
                                    onClick={() => setContactOpen(true)}
                                    className="w-full bg-[#cca550] hover:bg-[#b89445] text-[#1c212d] h-[44px] rounded-lg font-bold text-sm shadow-sm transition-colors cursor-pointer"
                                >
                                    Contact
                                </button>
                                <button
                                    onClick={handleOpenQuoteModal}
                                    className="w-full bg-[#2d3748] hover:bg-[#1a202c] text-white h-[44px] rounded-lg font-bold text-sm shadow-sm transition-colors cursor-pointer"
                                >
                                    Request a Quote
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Main Content — Portfolio */}
                    <div className="bg-[#fcfaf9] border border-gray-100/50 shadow-sm rounded-2xl p-8">
                        {detailTab === 'profile' && (
                            <>
                                <h3 className="font-bold text-gray-900 text-[15px] mb-6">About Contractor</h3>
                                <p className="text-sm text-gray-700 leading-relaxed font-medium mb-8">
                                    {selectedContractor.biography || selectedContractor.about || 'No biography provided.'}
                                </p>
                                <h4 className="font-bold text-gray-900 text-[14px] mb-4">Services</h4>
                                {services.length > 0 ? (
                                    <ul className="space-y-3">
                                        {services.map((service, idx) => (
                                            <li key={idx} className="flex items-center text-sm font-semibold text-gray-600">
                                                <BlackCheck /> {service}
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <div className="text-sm text-gray-500 font-medium">No services listed.</div>
                                )}
                            </>
                        )}

                        {detailTab === 'reviews' && (
                            <>
                                <h3 className="font-bold text-gray-900 text-[15px] mb-6">Customer Reviews</h3>
                                {reviewsList.length > 0 ? (
                                    <div className="space-y-4">
                                        {reviewsList.map((review, i) => (
                                            <div key={i} className="bg-white border border-gray-100/80 shadow-sm rounded-2xl p-5">
                                                <p className="text-sm text-gray-700 font-medium leading-relaxed">
                                                    {review.body || review.comment || review.text || 'No review text.'}
                                                </p>
                                                <p className="text-xs text-gray-500 font-semibold mt-3">
                                                    {review.author || review.name || 'Homeowner'}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-10 text-gray-400 font-semibold text-sm">No detailed reviews available yet.</div>
                                )}
                            </>
                        )}

                        {detailTab === 'gallery' && (
                            <>
                                <h3 className="font-bold text-gray-900 text-[15px] mb-6">Portfolio</h3>
                                {gallery.length > 0 ? (
                                    <div className="space-y-4">
                                        {gallery.map((img, i) => (
                                            <div key={i} className="bg-white border border-gray-100/80 shadow-sm rounded-2xl p-4">
                                                <div className="h-[280px] rounded-xl overflow-hidden">
                                                    <img src={img} alt={`Portfolio ${i + 1}`} className="w-full h-full object-cover" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-10 text-gray-400 font-semibold text-sm">No portfolio items uploaded yet.</div>
                                )}
                            </>
                        )}
                    </div>

                    {/* Right Sidebar */}
                    <div className="space-y-6">
                        {detailTab === 'profile' && (
                            <div className="bg-[#fcfaf9] border border-gray-100/50 shadow-sm rounded-2xl p-6">
                                <h3 className="font-bold text-gray-900 text-[15px] mb-4">Profile Summary</h3>
                                <div className="space-y-3 text-sm">
                                    <div className="flex items-center justify-between">
                                        <span className="font-semibold text-gray-600">Company</span>
                                        <span className="font-bold text-gray-900">{selectedContractor.company || '-'}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="font-semibold text-gray-600">Trade</span>
                                        <span className="font-bold text-gray-900">{selectedContractor.trade || selectedContractor.type || '-'}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="font-semibold text-gray-600">Experience</span>
                                        <span className="font-bold text-gray-900">{selectedContractor.experience ? `${selectedContractor.experience} yrs` : '-'}</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {detailTab === 'reviews' && (
                            <div className="bg-[#fcfaf9] border border-gray-100/50 shadow-sm rounded-2xl p-6">
                                <h3 className="font-bold text-gray-900 text-[15px] mb-4">Rating Snapshot</h3>
                                <p className="text-sm font-semibold text-gray-700">
                                    Average Rating: <span className="text-gray-900 font-bold">{selectedContractor.rating || 'N/A'}</span>
                                </p>
                                <p className="text-sm font-semibold text-gray-700 mt-2">
                                    Total Reviews: <span className="text-gray-900 font-bold">{selectedContractor.reviews || 0}</span>
                                </p>
                            </div>
                        )}

                        {detailTab === 'gallery' && (
                            <div className="bg-[#fcfaf9] border border-gray-100/50 shadow-sm rounded-2xl p-6">
                                <h3 className="font-bold text-gray-900 text-[15px] mb-4">Gallery Summary</h3>
                                <p className="text-sm font-semibold text-gray-700">
                                    Total uploaded photos: <span className="text-gray-900 font-bold">{gallery.length}</span>
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {contactOpen && (
                    <div className="fixed inset-0 bg-black/45 z-[100000] flex items-center justify-center p-4">
                        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
                            <div className="flex items-center justify-between mb-5">
                                <h3 className="text-lg font-bold text-gray-900">Contractor Contact Details</h3>
                                <button onClick={() => setContactOpen(false)} className="text-gray-500 hover:text-gray-800 cursor-pointer">
                                    <X className="h-5 w-5" />
                                </button>
                            </div>
                            <div className="space-y-3 text-sm">
                                <div className="flex items-center gap-2 text-gray-700">
                                    <Mail className="h-4 w-4 text-gray-500" />
                                    <span className="font-semibold">{selectedContractor.email || 'Email not available'}</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-700">
                                    <Phone className="h-4 w-4 text-gray-500" />
                                    <span className="font-semibold">{selectedContractor.phone || 'Phone not available'}</span>
                                </div>
                                <div className="flex items-center gap-2 text-gray-700">
                                    <MapPin className="h-4 w-4 text-gray-500" />
                                    <span className="font-semibold">{selectedContractor.location || selectedContractor.address || 'Location not available'}</span>
                                </div>
                            </div>
                            <button
                                onClick={() => setContactOpen(false)}
                                className="mt-6 w-full bg-[#2d3748] hover:bg-[#1a202c] text-white h-[44px] rounded-lg font-bold text-sm transition-colors cursor-pointer"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                )}

                {quoteOpen && (
                    <div className="fixed inset-0 bg-black/45 z-[100000] flex items-center justify-center p-4">
                        <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
                            <div className="flex items-center justify-between mb-5">
                                <h3 className="text-lg font-bold text-gray-900">Request a Quote</h3>
                                <button onClick={() => setQuoteOpen(false)} className="text-gray-500 hover:text-gray-800 cursor-pointer">
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            <p className="text-sm text-gray-600 font-medium mb-4">
                                Select which homeowner project should be sent to <span className="font-bold text-gray-900">{selectedContractor.name}</span>.
                            </p>

                            <label className="block text-xs font-bold text-gray-700 mb-2">Select Project</label>
                            <select
                                value={selectedProjectId}
                                onChange={(e) => setSelectedProjectId(e.target.value)}
                                className="w-full h-[44px] border border-gray-200 rounded-lg px-3 text-sm font-semibold text-gray-900 focus:outline-none focus:border-[#CCA860]"
                            >
                                <option value="">Choose project...</option>
                                {quoteProjects.map((project) => (
                                    <option key={project.id} value={project.id}>
                                        {project.projectTitle} - {project.location || 'No location'}
                                    </option>
                                ))}
                            </select>

                            {quoteProjects.length === 0 && (
                                <p className="mt-3 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
                                    You need at least one active project before requesting a quote from a contractor.
                                </p>
                            )}

                            {quoteFeedback && (
                                <p className={`mt-4 text-sm font-bold rounded-lg p-3 border ${quoteFeedback.type === 'success'
                                    ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                                    : 'text-red-700 bg-red-50 border-red-200'
                                    }`}>
                                    {quoteFeedback.msg}
                                </p>
                            )}

                            <div className="mt-6 flex gap-3">
                                <button
                                    onClick={() => setQuoteOpen(false)}
                                    className="flex-1 h-[44px] border border-gray-200 rounded-lg font-bold text-sm text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSubmitQuoteRequest}
                                    disabled={quoteLoading || quoteProjects.length === 0}
                                    className="flex-1 h-[44px] bg-[#CCA860] hover:bg-[#b89445] text-white rounded-lg font-bold text-sm transition-colors cursor-pointer disabled:opacity-60"
                                >
                                    {quoteLoading ? 'Sending...' : 'Send Quote Request'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="p-8 max-w-[1400px] mx-auto space-y-8 pb-20 fade-in">

            {/* Header & Tabs */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight mb-8">Contractors</h1>

                <div className="border-b border-gray-200">
                    <nav className="flex space-x-8 px-2">
                        <button
                            onClick={() => setActiveTab('recommended')}
                            className={`px-1 py-3 text-[15px] font-bold capitalize transition-colors border-b-2 cursor-pointer focus:outline-none ${activeTab === 'recommended'
                                ? 'border-[#CCA860] text-gray-900'
                                : 'border-transparent text-gray-500 hover:text-gray-900'
                                }`}
                        >
                            Recommended contractors
                        </button>
                        <button
                            onClick={() => setActiveTab('saved')}
                            className={`px-1 py-3 text-[15px] font-bold capitalize transition-colors border-b-2 cursor-pointer focus:outline-none ${activeTab === 'saved'
                                ? 'border-[#CCA860] text-gray-900'
                                : 'border-transparent text-gray-500 hover:text-gray-900'
                                }`}
                        >
                            Saved Contractors {savedIds.length > 0 && <span className="ml-1 text-xs bg-[#CCA860] text-white rounded-full px-1.5 py-0.5">{savedIds.length}</span>}
                        </button>
                        <button
                            onClick={() => setActiveTab('all')}
                            className={`px-1 py-3 text-[15px] font-bold capitalize transition-colors border-b-2 cursor-pointer focus:outline-none ${activeTab === 'all'
                                ? 'border-[#CCA860] text-gray-900'
                                : 'border-transparent text-gray-500 hover:text-gray-900'
                                }`}
                        >
                            All Contractors
                        </button>
                    </nav>
                </div>
            </div>

            {/* Search */}
            <div className="flex items-center gap-4">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search contractors by name, trade, location..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full pl-11 pr-10 h-[46px] rounded-xl border border-gray-200 bg-white text-sm font-semibold text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#CCA860] transition-colors"
                    />
                    {search && (
                        <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer">
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>

                {activeTab === 'recommended' && (
                    <div className="inline-flex bg-[#fdfaf5] border border-[#CCA860]/20 px-4 h-[46px] rounded-xl items-center shadow-sm">
                        <ShieldCheck className="h-4 w-4 text-[#CCA860] mr-2" />
                        <span className="text-sm font-bold text-gray-900">Verified Pros</span>
                    </div>
                )}
            </div>

            <div className="pt-2">
                {loading ? (
                    <div className="text-center text-gray-400 font-semibold text-sm">Loading contractors...</div>
                ) : filteredList.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <ShieldCheck className="h-8 w-8 text-gray-300" />
                        </div>
                        <p className="text-gray-500 font-semibold">
                            {search
                                ? 'No contractors match your search.'
                                : activeTab === 'saved'
                                    ? 'No saved contractors yet. Bookmark contractors to save them here.'
                                    : activeTab === 'recommended'
                                        ? 'No recommended contractors available right now.'
                                        : 'No approved contractors available right now.'}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {filteredList.map((contractor) => {
                            const saved = isSaved(contractor.id);
                            return (
                                <div key={contractor.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-2 flex flex-col group transition-shadow hover:shadow-md">
                                    <div className="relative h-[220px] w-full rounded-[16px] overflow-hidden mb-4">
                                        {contractor.image_url ? (
                                            <img src={contractor.image_url} alt={contractor.name} className="w-full h-full object-cover transition-transform duration-700" />
                                        ) : (
                                            <div className="w-full h-full bg-gradient-to-br from-[#CCA860]/20 to-[#CCA860]/40 flex items-center justify-center">
                                                <span className="text-5xl font-bold text-[#CCA860]">{(contractor.name || 'C').charAt(0)}</span>
                                            </div>
                                        )}

                                        <div className="absolute inset-x-0 bottom-4 px-2 flex flex-wrap justify-center gap-2">
                                            <span className="bg-white/95 backdrop-blur px-3 py-1.5 rounded-full text-[11px] font-bold text-gray-900 flex items-center shadow-md">
                                                <div className="bg-[#CCA860] h-3.5 w-3.5 rounded-full flex items-center justify-center mr-1.5">
                                                    <CheckCircle2 className="h-2.5 w-2.5 text-white" />
                                                </div>
                                                Verified Pro
                                            </span>
                                            {contractor.license && (
                                                <span className="bg-white/95 backdrop-blur px-3 py-1.5 rounded-full text-[11px] font-bold text-gray-900 flex items-center shadow-md">
                                                    <div className="bg-[#CCA860] h-3.5 w-3.5 rounded-full flex items-center justify-center mr-1.5">
                                                        <CheckCircle2 className="h-2.5 w-2.5 text-white" />
                                                    </div>
                                                    Licensed
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="px-4 pb-4 flex-1 flex flex-col">
                                        <div className="flex justify-between items-start mb-1">
                                            <div>
                                                <h3 className="font-bold text-[16px] text-[#1c212d] mb-1">{contractor.name}</h3>
                                                <p className="text-[13px] font-semibold text-gray-500">{contractor.company || contractor.type || '—'}</p>
                                            </div>
                                            {contractor.rating && (
                                                <div className="flex items-center">
                                                    <span className="text-[#CCA860] font-bold text-[13px] mr-1">★ {contractor.rating}</span>
                                                    <span className="text-[11px] font-semibold text-gray-500">({contractor.reviews || 0})</span>
                                                </div>
                                            )}
                                        </div>

                                        {(contractor.location || contractor.address) && (
                                            <div className="flex items-center text-[12px] font-semibold text-gray-500 mb-2">
                                                <MapPin className="h-3 w-3 mr-1 text-[#CCA860]" />
                                                {contractor.location || contractor.address}
                                            </div>
                                        )}

                                        <div className="border-t border-gray-100 my-3"></div>

                                        <div className="mt-auto flex gap-3">
                                            <button
                                                onClick={() => {
                                                    setSelectedContractor(contractor);
                                                    setDetailTab('profile');
                                                }}
                                                className="flex-1 bg-[#cca550] hover:bg-[#b89445] text-white flex items-center justify-center px-4 h-[44px] rounded-xl font-bold text-[13px] shadow-sm transition-colors cursor-pointer"
                                            >
                                                View Details
                                            </button>
                                            <button
                                                onClick={(e) => handleSaveToggle(contractor.id, e)}
                                                disabled={savingId === contractor.id}
                                                className={`h-[44px] w-[44px] rounded-[10px] flex items-center justify-center flex-shrink-0 border transition-colors cursor-pointer ${saved ? 'bg-[#CCA860]/10 border-[#CCA860] text-[#CCA860]' : 'bg-gray-50 border-gray-200 text-gray-400 hover:text-[#CCA860] hover:border-[#CCA860]'}`}
                                                title={saved ? 'Remove from saved' : 'Save contractor'}
                                            >
                                                <Bookmark className={`h-5 w-5 ${saved ? 'fill-[#CCA860]' : ''}`} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
