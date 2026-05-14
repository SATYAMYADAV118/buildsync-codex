import React, { useState, useEffect } from 'react';
import { ChevronDown, CheckCircle2, MapPin, Search, ChevronLeft, X, Send, LogIn, Mail, Phone } from 'lucide-react';

const GoldBadge = ({ label }) => (
    <span className="bg-white/95 backdrop-blur px-3 py-1.5 rounded-full text-[11px] font-bold text-gray-900 flex items-center shadow-md">
        <div className="bg-[#CCA860] h-3.5 w-3.5 rounded-full flex items-center justify-center mr-1.5 flex-shrink-0">
            <CheckCircle2 className="h-2.5 w-2.5 text-white" />
        </div>
        {label}
    </span>
);

const GoldCheckIcon = () => (
    <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="10" fill="#CCA860" />
        <path d="M8 12L11 15L16 9" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const ShieldIcon = () => (
    <svg className="h-4 w-4 text-[#2d3748]" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2L3 6V11.1C3 16.1 6.8 20.8 12 22C17.2 20.8 21 16.1 21 11.1V6L12 2Z" />
    </svg>
);

const BlackCheck = () => (
    <svg className="h-4 w-4 mr-2" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="10" fill="#2d3748" />
        <path d="M8 12L11 15L16 9" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

function LoginGateModal({ onClose }) {
    const loginUrl = window.buildsynData?.homeownerRegistrationUrl || '/wp-login.php';
    return (
        <div className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm p-8 relative">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                    <X className="h-5 w-5" />
                </button>

                <div className="flex flex-col items-center text-center">
                    <div className="h-16 w-16 bg-[#fcfaf5] rounded-full flex items-center justify-center mb-6">
                        <LogIn className="h-8 w-8 text-[#CCA860]" />
                    </div>

                    <h2 className="text-xl font-bold text-gray-900 mb-3">Sign in to Continue</h2>
                    <p className="text-sm font-medium text-gray-600 mb-8 leading-relaxed">
                        Create a free account or sign in to contact this contractor and request a quote.
                    </p>

                    <div className="w-full space-y-3">
                        <a
                            href={loginUrl}
                            className="block w-full bg-[#CCA860] hover:bg-[#b89445] text-[#1c212d] h-[52px] rounded-xl font-bold text-sm shadow-sm transition-colors text-center leading-[52px]"
                        >
                            Sign In / Create Account
                        </a>
                        <button
                            onClick={onClose}
                            className="block w-full bg-gray-100 hover:bg-gray-200 text-gray-700 h-[52px] rounded-xl font-bold text-sm transition-colors cursor-pointer"
                        >
                            Continue Browsing
                        </button>
                    </div>

                    <p className="text-xs font-medium text-gray-400 mt-6">
                        Free to join. No credit card required.
                    </p>
                </div>
            </div>
        </div>
    );
}

function ContractorDetail({ contractor, onBack }) {
    const [showLoginGate, setShowLoginGate] = useState(false);
    const [contactOpen, setContactOpen] = useState(false);
    const [quoteOpen, setQuoteOpen] = useState(false);
    const [homeownerProjects, setHomeownerProjects] = useState([]);
    const [selectedProjectId, setSelectedProjectId] = useState('');
    const [quoteLoading, setQuoteLoading] = useState(false);
    const [quoteFeedback, setQuoteFeedback] = useState(null);
    const isLoggedIn = window.buildsynData?.isLoggedIn;
    const userId = window.buildsynData?.userId;
    const nonce = window.buildsynData?.nonce;

    useEffect(() => {
        if (!isLoggedIn || !userId) return;
        fetch(`/wp-json/buildsyn/v1/homeowners?user_id=${userId}`)
            .then(r => r.ok ? r.json() : [])
            .then(data => setHomeownerProjects(Array.isArray(data) ? data : []))
            .catch(() => setHomeownerProjects([]));
    }, [isLoggedIn, userId]);

    const handleContactClick = () => {
        if (!isLoggedIn) {
            setShowLoginGate(true);
            return;
        }
        setContactOpen(true);
    };

    const handleQuoteClick = () => {
        if (!isLoggedIn) {
            setShowLoginGate(true);
            return;
        }
        setSelectedProjectId('');
        setQuoteFeedback(null);
        setQuoteOpen(true);
    };

    const handleSubmitQuoteRequest = async () => {
        if (!selectedProjectId) {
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
                    contractorId: contractor.id,
                    status: 'invited'
                })
            });
            const data = await res.json();
            if (res.ok && data?.success) {
                setQuoteFeedback({ type: 'success', msg: 'Quote request sent successfully.' });
            } else {
                setQuoteFeedback({ type: 'error', msg: data?.message || 'Failed to send quote request.' });
            }
        } catch (e) {
            setQuoteFeedback({ type: 'error', msg: 'Something went wrong while sending request.' });
        }
        setQuoteLoading(false);
    };

    const badges = Array.isArray(contractor.badges) ? contractor.badges : [];
    const services = Array.isArray(contractor.services) ? contractor.services : [];
    const gallery = Array.isArray(contractor.gallery) ? contractor.gallery : [];

    const serviceAreas = (() => {
        try {
            const sa = contractor.service_areas;
            if (Array.isArray(sa)) return sa;
            if (typeof sa === 'string' && sa) return JSON.parse(sa);
        } catch {}
        return contractor.location ? [contractor.location] : [];
    })();

    return (
        <div className="fade-in">
            {showLoginGate && <LoginGateModal onClose={() => setShowLoginGate(false)} />}

            <button
                onClick={onBack}
                className="flex items-center text-sm font-semibold text-gray-700 hover:text-gray-900 mb-8 transition-colors cursor-pointer"
            >
                <ChevronLeft className="h-4 w-4 mr-1" /> Back to results
            </button>

            {/* Profile Banner */}
            <div className="bg-[#fdfaf5] px-10 py-8 rounded-3xl border border-[#CCA860]/20 mb-8">
                <div className="flex flex-col xl:flex-row gap-8 items-start">
                    {/* Avatar */}
                    <div className="w-32 h-32 rounded-full overflow-hidden flex-shrink-0 border-4 border-white shadow-md">
                        {contractor.image_url ? (
                            <img src={contractor.image_url} className="w-full h-full object-cover" alt={contractor.name} />
                        ) : (
                            <div className="w-full h-full bg-[#CCA860] flex items-center justify-center text-white font-bold text-4xl">
                                {(contractor.name || contractor.company || 'C').charAt(0)}
                            </div>
                        )}
                    </div>

                    {/* Info Middle */}
                    <div className="flex-1">
                        <div className="flex items-center flex-wrap gap-3 mb-1">
                            <h1 className="text-2xl font-bold text-gray-900">{contractor.name || contractor.company}</h1>
                            {contractor.rating && (
                                <>
                                    <span className="text-[#cca550] font-bold text-sm">★ {contractor.rating}</span>
                                    <span className="text-xs font-semibold text-gray-600">({contractor.reviews || 0} reviews)</span>
                                </>
                            )}
                        </div>
                        <p className="text-sm font-semibold text-gray-600 mb-5">{contractor.trade || contractor.type || contractor.company || 'General Contractor'}</p>

                        <div className="flex flex-wrap gap-2 mb-8">
                            {badges.length > 0 ? badges.map((b, i) => (
                                <span key={i} className="bg-white border border-gray-100 px-4 py-1.5 rounded-full text-xs font-bold text-gray-900 flex items-center shadow-sm">
                                    <GoldCheckIcon /> {b}
                                </span>
                            )) : (
                                <span className="bg-white border border-gray-100 px-4 py-1.5 rounded-full text-xs font-bold text-gray-900 flex items-center shadow-sm">
                                    <GoldCheckIcon /> Verified Pro
                                </span>
                            )}
                        </div>

                        <div className="flex gap-4">
                            <button
                                onClick={handleContactClick}
                                className="bg-[#cca550] hover:bg-[#b89445] text-[#1c212d] px-8 h-[52px] rounded-lg font-bold text-sm shadow-sm transition-colors cursor-pointer"
                            >
                                Contact
                            </button>
                            <button
                                onClick={handleQuoteClick}
                                className="bg-[#2d3748] hover:bg-[#1a202c] text-white px-8 h-[52px] rounded-lg font-bold text-sm shadow-sm transition-colors cursor-pointer"
                            >
                                Request a Quote
                            </button>
                        </div>
                    </div>

                    {/* Info Right */}
                    <div className="w-full xl:w-[320px] xl:border-l border-[#CCA860]/20 xl:pl-10 pt-2">
                        <div className="space-y-3.5">
                            <div className="flex justify-between items-center">
                                <span className="text-sm font-semibold text-gray-600">Rate:</span>
                                <span className="text-sm font-bold text-gray-900">{contractor.rate || '—'}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm font-semibold text-gray-600">Availability:</span>
                                <span className="text-sm font-bold text-gray-900">{contractor.availability || '—'}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm font-semibold text-gray-600">Location:</span>
                                <span className="text-sm font-bold text-gray-900">{contractor.location || contractor.address || '—'}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm font-semibold text-gray-600">Experience:</span>
                                <span className="text-sm font-bold text-gray-900">{contractor.experience ? `${contractor.experience} years` : '—'}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tab nav (static — Profile tab active) */}
            <div className="border-b border-gray-200 mb-8">
                <nav className="flex space-x-8 px-2">
                    <button className="px-1 py-3 text-[15px] font-bold border-b-2 border-[#CCA860] text-gray-900 cursor-pointer">Profile</button>
                    <button className="px-1 py-3 text-[15px] font-bold border-b-2 border-transparent text-gray-500 hover:text-gray-900 cursor-pointer">
                        Reviews ({contractor.reviews || 0})
                    </button>
                    <button className="px-1 py-3 text-[15px] font-bold border-b-2 border-transparent text-gray-500 hover:text-gray-900 cursor-pointer">
                        Gallery
                    </button>
                </nav>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)_300px] gap-8 items-start">
                {/* Left sidebar */}
                <div className="space-y-6">
                    {serviceAreas.length > 0 && (
                        <div className="bg-[#fcfaf9] border border-gray-100/50 shadow-sm rounded-2xl p-6">
                            <h3 className="font-bold text-gray-900 text-[15px] mb-5">Service Areas</h3>
                            <ul className="space-y-4">
                                {serviceAreas.map((area, i) => (
                                    <li key={i} className="flex items-center text-sm font-semibold text-gray-600">
                                        <MapPin className="h-4 w-4 text-[#CCA860] mr-3 flex-shrink-0" />
                                        {area}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div className="bg-[#fcfaf9] border border-gray-100/50 shadow-sm rounded-2xl p-6">
                        <h3 className="font-bold text-gray-900 text-[15px] mb-5">Licence & Insurance</h3>
                        <ul className="space-y-6">
                            {[
                                contractor.license ? `${contractor.company || 'Contractor'} License` : 'General Liability',
                                contractor.insurance ? "Worker's Comp" : null
                            ].filter(Boolean).map((item, i) => (
                                <li key={i} className="flex items-start">
                                    <div className="mt-0.5"><ShieldIcon /></div>
                                    <div className="ml-3">
                                        <p className="font-bold text-gray-900 text-sm">{item}</p>
                                        <p className="text-[11px] font-semibold text-gray-500 uppercase mt-0.5">Verified & Active</p>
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
                                onClick={handleContactClick}
                                className="w-full bg-[#cca550] hover:bg-[#b89445] text-[#1c212d] h-[44px] rounded-lg font-bold text-sm shadow-sm transition-colors cursor-pointer"
                            >
                                Contact
                            </button>
                            <button
                                onClick={handleQuoteClick}
                                className="w-full bg-[#2d3748] hover:bg-[#1a202c] text-white h-[44px] rounded-lg font-bold text-sm shadow-sm transition-colors cursor-pointer"
                            >
                                Request a Quote
                            </button>
                        </div>
                        {!isLoggedIn && (
                            <p className="text-xs font-medium text-gray-400 mt-4">Sign in required to contact</p>
                        )}
                    </div>
                </div>

                {/* Portfolio / Main */}
                <div className="bg-[#fcfaf9] border border-gray-100/50 shadow-sm rounded-2xl p-8">
                    <h3 className="font-bold text-gray-900 text-[15px] mb-6">Portfolio</h3>
                    {gallery.length > 0 ? (
                        <div className="space-y-4">
                            {gallery.map((img, i) => (
                                <div key={i} className="bg-white border border-gray-100 shadow-sm rounded-2xl overflow-hidden">
                                    <img src={img} alt={`Portfolio ${i + 1}`} className="w-full h-[280px] object-cover" />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16 text-gray-400 font-semibold text-sm">
                            No portfolio items uploaded yet.
                        </div>
                    )}
                </div>

                {/* Right sidebar */}
                <div className="space-y-6">
                    {contractor.biography && (
                        <div className="bg-[#fcfaf9] border border-gray-100/50 shadow-sm rounded-2xl p-6">
                            <h3 className="font-bold text-gray-900 text-[15px] mb-4">About</h3>
                            <p className="text-[13px] font-medium text-gray-600 leading-relaxed">
                                {contractor.biography}
                            </p>
                        </div>
                    )}

                    {services.length > 0 && (
                        <div className="bg-[#fcfaf9] border border-gray-100/50 shadow-sm rounded-2xl p-6">
                            <h3 className="font-bold text-gray-900 text-[15px] mb-5">Services Offered</h3>
                            <ul className="space-y-4">
                                {services.map((svc, i) => (
                                    <li key={i} className="flex items-center text-[13px] font-semibold text-gray-600">
                                        <BlackCheck /> {svc}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* CTA for non-logged-in users */}
                    {!isLoggedIn && (
                        <div className="bg-[#1c212d] rounded-2xl p-6 text-center">
                            <LogIn className="h-8 w-8 text-[#CCA860] mx-auto mb-4" />
                            <h4 className="font-bold text-white text-[15px] mb-2">Create a Free Account</h4>
                            <p className="text-xs font-medium text-gray-400 mb-5 leading-relaxed">
                                Sign up to contact contractors, request quotes, and manage your projects.
                            </p>
                            <a
                                href={window.buildsynData?.homeownerRegistrationUrl || '/wp-login.php'}
                                className="block w-full bg-[#CCA860] hover:bg-[#b89445] text-[#1c212d] h-[44px] rounded-xl font-bold text-sm transition-colors leading-[44px] text-center"
                            >
                                Get Started Free
                            </a>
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
                                <span className="font-semibold">{contractor.email || 'Email not available'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-700">
                                <Phone className="h-4 w-4 text-gray-500" />
                                <span className="font-semibold">{contractor.phone || 'Phone not available'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-700">
                                <MapPin className="h-4 w-4 text-gray-500" />
                                <span className="font-semibold">{contractor.location || contractor.address || 'Location not available'}</span>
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
                            Select which homeowner project should be sent to <span className="font-bold text-gray-900">{contractor.name || contractor.company}</span>.
                        </p>

                        <label className="block text-xs font-bold text-gray-700 mb-2">Select Project</label>
                        <select
                            value={selectedProjectId}
                            onChange={(e) => setSelectedProjectId(e.target.value)}
                            className="w-full h-[44px] border border-gray-200 rounded-lg px-3 text-sm font-semibold text-gray-900 focus:outline-none focus:border-[#CCA860]"
                        >
                            <option value="">Choose project...</option>
                            {homeownerProjects
                                .filter((p) => !['completed', 'review_pending', 'reviewed', 'cancelled'].includes((p.status || '').toLowerCase()))
                                .map((project) => (
                                    <option key={project.id} value={project.id}>
                                        {project.projectTitle} - {project.location || 'No location'}
                                    </option>
                                ))}
                        </select>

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
                                disabled={quoteLoading}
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

export default function ContractorBrowser() {
    const [contractors, setContractors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState(null);

    const [tradesList, setTradesList] = useState([]);
    const [trade, setTrade] = useState('All');
    const [zip, setZip] = useState('');
    const [radius, setRadius] = useState('10 miles');
    const [ratings, setRatings] = useState('All Ratings');
    const [verifiedOnly, setVerifiedOnly] = useState(false);

    useEffect(() => {
        fetch('/wp-json/buildsyn/v1/contractors?status=approved')
            .then(r => r.ok ? r.json() : [])
            .then(data => {
                setContractors(Array.isArray(data) ? data : []);
                setLoading(false);
            })
            .catch(() => setLoading(false));

        fetch('/wp-json/buildsyn/v1/settings')
            .then(r => r.ok ? r.json() : {})
            .then(data => {
                if (data.settings?.projectTypes) {
                    setTradesList(data.settings.projectTypes);
                } else {
                    setTradesList([
                        { id: 1, name: 'Roofing' },
                        { id: 2, name: 'Plumbing' },
                        { id: 3, name: 'Electrical' },
                        { id: 4, name: 'Remodeling' },
                        { id: 5, name: 'HVAC' },
                        { id: 6, name: 'Carpentry' },
                        { id: 7, name: 'General Contracting' },
                    ]);
                }
            })
            .catch(() => {});
    }, []);

    const filteredContractors = contractors.filter(c => {
        const contractorTrade = c.trade || c.type || '';
        if (trade !== 'All' && !contractorTrade.toLowerCase().includes(trade.toLowerCase())) return false;
        if (verifiedOnly) {
            const badges = Array.isArray(c.badges) ? c.badges : [];
            if (!badges.some(b => b.toLowerCase().includes('verified'))) return false;
        }
        if (zip) {
            const loc = (c.location || c.address || c.zip || '').toLowerCase();
            if (!loc.includes(zip.toLowerCase())) return false;
        }
        if (ratings !== 'All Ratings') {
            const minRating = parseFloat(ratings);
            if (parseFloat(c.rating || 0) < minRating) return false;
        }
        return true;
    });

    if (selected) {
        return (
            <div className="min-h-screen bg-[#fafafa] font-sans text-gray-900 py-10 px-4 md:px-8">
                <div className="max-w-[1440px] mx-auto">
                    <ContractorDetail contractor={selected} onBack={() => setSelected(null)} />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#fafafa] font-sans text-gray-900 py-10 px-4 md:px-8 fade-in">
            <div className="max-w-[1440px] mx-auto space-y-8">

                {/* Filter Bar */}
                <div className="bg-[#fcf8f0] rounded-2xl p-6 md:p-8 border border-amber-50">
                    <div className="flex flex-col md:flex-row gap-6 md:items-end flex-wrap">

                        <div className="flex-1 min-w-[160px] space-y-2">
                            <label className="text-xs font-bold text-gray-600 block">Trade</label>
                            <div className="relative">
                                <select
                                    value={trade}
                                    onChange={e => setTrade(e.target.value)}
                                    className="w-full appearance-none bg-white border border-gray-200 text-gray-700 h-12 px-4 pr-10 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550] cursor-pointer"
                                >
                                    <option value="All">All Trade</option>
                                    {tradesList.map(t => (
                                        <option key={t.id} value={t.name}>{t.name}</option>
                                    ))}
                                </select>
                                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                            </div>
                        </div>

                        <div className="flex-1 min-w-[160px] space-y-2">
                            <label className="text-xs font-bold text-gray-600 block">Zip Code</label>
                            <input
                                type="text"
                                placeholder="Enter Zip"
                                value={zip}
                                onChange={e => setZip(e.target.value)}
                                className="w-full bg-white border border-gray-200 text-gray-700 h-12 px-4 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550]"
                            />
                        </div>

                        <div className="flex-1 min-w-[140px] space-y-2">
                            <label className="text-xs font-bold text-gray-600 block">Radius</label>
                            <div className="relative">
                                <select
                                    value={radius}
                                    onChange={e => setRadius(e.target.value)}
                                    className="w-full appearance-none bg-white border border-gray-200 text-gray-700 h-12 px-4 pr-10 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550] cursor-pointer"
                                >
                                    <option>10 miles</option>
                                    <option>25 miles</option>
                                    <option>50 miles</option>
                                    <option>100 miles</option>
                                </select>
                                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                            </div>
                        </div>

                        <div className="flex-1 min-w-[140px] space-y-2">
                            <label className="text-xs font-bold text-gray-600 block">Ratings</label>
                            <div className="relative">
                                <select
                                    value={ratings}
                                    onChange={e => setRatings(e.target.value)}
                                    className="w-full appearance-none bg-white border border-gray-200 text-gray-700 h-12 px-4 pr-10 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550] cursor-pointer"
                                >
                                    <option>All Ratings</option>
                                    <option value="4.5">4.5 & up</option>
                                    <option value="4.0">4.0 & up</option>
                                    <option value="3.0">3.0 & up</option>
                                </select>
                                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                            </div>
                        </div>

                        <div className="flex items-center h-12 mt-6 md:mt-0">
                            <label className="flex items-center space-x-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={verifiedOnly}
                                    onChange={e => setVerifiedOnly(e.target.checked)}
                                    className="h-4 w-4 accent-[#cca550] border-gray-300 rounded"
                                />
                                <span className="text-sm font-semibold text-gray-700">Verified only</span>
                            </label>
                        </div>
                    </div>
                </div>

                {/* Results */}
                {loading ? (
                    <div className="flex justify-center items-center py-20 text-gray-400">
                        <Search className="h-8 w-8 animate-pulse" />
                    </div>
                ) : filteredContractors.length === 0 ? (
                    <div className="text-center py-20 bg-white border border-gray-100 rounded-2xl">
                        <h3 className="text-lg font-bold text-gray-800">No contractors found</h3>
                        <p className="text-gray-500 text-sm mt-2">Try adjusting your filters.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredContractors.map((contractor) => {
                            const badges = Array.isArray(contractor.badges) ? contractor.badges : [];
                            const showVerified = badges.some(b => b.toLowerCase().includes('verified')) || true; // always show for approved
                            const showLicensed = badges.some(b => b.toLowerCase().includes('licens')) || !!contractor.license;
                            const showInsured = badges.some(b => b.toLowerCase().includes('insur')) || !!contractor.insurance;

                            return (
                                <div
                                    key={contractor.id}
                                    className="bg-white rounded-[24px] border border-gray-100 shadow-sm overflow-hidden hover:shadow-lg transition-shadow duration-300 flex flex-col p-4"
                                >
                                    <div className="relative h-[220px] w-full rounded-[16px] overflow-hidden mb-4">
                                        {contractor.image_url ? (
                                            <img
                                                src={contractor.image_url}
                                                alt={contractor.name || contractor.company}
                                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-gradient-to-br from-[#CCA860]/20 to-[#CCA860]/40 flex items-center justify-center">
                                                <span className="text-5xl font-bold text-[#CCA860]">
                                                    {(contractor.name || contractor.company || 'C').charAt(0)}
                                                </span>
                                            </div>
                                        )}

                                        {/* Badge overlay */}
                                        <div className="absolute inset-x-0 bottom-3 px-2 flex flex-wrap justify-center gap-1.5">
                                            {showVerified && <GoldBadge label="Verified Pro" />}
                                            {showLicensed && <GoldBadge label="Licensed" />}
                                            {showInsured && <GoldBadge label="Insured" />}
                                        </div>
                                    </div>

                                    <div className="px-2 pb-2 flex-1 flex flex-col">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <h3 className="font-bold text-[16px] text-[#1c212d] mb-0.5">
                                                    {contractor.name || contractor.company}
                                                </h3>
                                                <p className="text-[13px] font-semibold text-gray-500">
                                                    {contractor.trade || contractor.type || contractor.company}
                                                </p>
                                            </div>
                                            {contractor.rating && (
                                                <div className="flex items-center flex-shrink-0 ml-2">
                                                    <span className="text-[#CCA860] font-bold text-[13px] mr-1">★ {contractor.rating}</span>
                                                    <span className="text-[11px] font-semibold text-gray-500">({contractor.reviews || 0} reviews)</span>
                                                </div>
                                            )}
                                        </div>

                                        <div className="border-t border-gray-100 my-3"></div>

                                        <div className="mt-auto">
                                            <button
                                                onClick={() => setSelected(contractor)}
                                                className="w-full bg-[#cca550] hover:bg-[#b89445] text-white flex items-center justify-center h-[44px] rounded-xl font-bold text-[13px] shadow-sm transition-colors cursor-pointer"
                                            >
                                                View Details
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
