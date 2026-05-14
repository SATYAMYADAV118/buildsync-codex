import React from 'react';
import { ChevronLeft, X, Mail, Phone, MapPin as MapPinIcon, Briefcase, DollarSign, FileText, ExternalLink } from 'lucide-react';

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

export default function ContractorProfile({ contractor, isRequest, onBack, onApprove, onReject, onRecommend }) {
    const [showRejectModal, setShowRejectModal] = React.useState(false);
    const [rejectReason, setRejectReason] = React.useState('');
    const [activeTab, setActiveTab] = React.useState('profile');
    const [showContactModal, setShowContactModal] = React.useState(false);

    if (!contractor) return null;

    const services = Array.isArray(contractor.services) ? contractor.services : [];
    const gallery = Array.isArray(contractor.gallery) ? contractor.gallery : [];
    const documents = Array.isArray(contractor.documents) ? contractor.documents : [];
    const badges = Array.isArray(contractor.badges) ? contractor.badges : [];

    const confirmReject = () => {
        if (!rejectReason.trim()) {
            return;
        }
        onReject(rejectReason);
        setShowRejectModal(false);
        setRejectReason('');
    };

    return (
        <div className="p-8 max-w-[1400px] mx-auto pb-20 fade-in w-full">

            {/* Reject Modal */}
            {showRejectModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
                        <div className="p-6">
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Reject Contractor</h3>
                            <p className="text-sm font-semibold text-gray-500 mb-6">Please provide a reason. This will be sent to the contractor.</p>
                            <textarea
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                                placeholder="State what was wrong or missing..."
                                className="w-full bg-gray-50 border border-gray-200 text-gray-700 min-h-[120px] p-4 rounded-xl outline-none text-[13px] font-semibold focus:border-[#cca550] mb-2 resize-none"
                            ></textarea>
                            {!rejectReason.trim() && (
                                <p className="text-xs text-red-500 font-semibold mb-4">Reason is required.</p>
                            )}
                            <div className="flex justify-end gap-3 mt-2">
                                <button onClick={() => setShowRejectModal(false)} className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-bold text-[13px] transition-colors">Cancel</button>
                                <button onClick={confirmReject} className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold text-[13px] transition-colors shadow-sm">Confirm Rejection</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Contact Modal */}
            {showContactModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-3xl w-full max-w-sm shadow-2xl p-8">
                        <div className="flex justify-between items-start mb-6">
                            <h3 className="text-xl font-bold text-gray-900">Contact Details</h3>
                            <button onClick={() => setShowContactModal(false)} className="text-gray-400 hover:text-gray-700 transition-colors">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="flex justify-center mb-5">
                            <img
                                src={contractor.avatar_url || contractor.avatar || ''}
                                alt={contractor.name}
                                className="h-20 w-20 rounded-full object-cover border-2 border-[#CCA860]/20 bg-gray-100"
                            />
                        </div>
                        <h4 className="font-bold text-[18px] text-gray-900 text-center mb-1">{contractor.name}</h4>
                        <p className="text-sm font-semibold text-gray-500 text-center mb-6">{contractor.company} · {contractor.trade}</p>
                        <div className="space-y-3">
                            {contractor.email && (
                                <div className="flex items-center text-[13px] font-semibold text-gray-700 bg-gray-50 rounded-xl p-3">
                                    <Mail className="h-4 w-4 mr-3 text-[#CCA860] flex-shrink-0" />
                                    <a href={`mailto:${contractor.email}`} className="hover:text-[#CCA860] transition-colors truncate">{contractor.email}</a>
                                </div>
                            )}
                            {contractor.location && (
                                <div className="flex items-center text-[13px] font-semibold text-gray-700 bg-gray-50 rounded-xl p-3">
                                    <MapPinIcon className="h-4 w-4 mr-3 text-[#CCA860] flex-shrink-0" />
                                    <span>{contractor.location}</span>
                                </div>
                            )}
                            {contractor.rate && (
                                <div className="flex items-center text-[13px] font-semibold text-gray-700 bg-gray-50 rounded-xl p-3">
                                    <DollarSign className="h-4 w-4 mr-3 text-[#CCA860] flex-shrink-0" />
                                    <span>{contractor.rate}</span>
                                </div>
                            )}
                            {contractor.experience && (
                                <div className="flex items-center text-[13px] font-semibold text-gray-700 bg-gray-50 rounded-xl p-3">
                                    <Briefcase className="h-4 w-4 mr-3 text-[#CCA860] flex-shrink-0" />
                                    <span>{contractor.experience} experience</span>
                                </div>
                            )}
                        </div>
                        {contractor.email && (
                            <a
                                href={`mailto:${contractor.email}`}
                                className="mt-6 w-full h-[48px] bg-[#CCA860] hover:bg-[#b89445] text-white rounded-xl font-bold text-[14px] shadow-sm transition-colors flex items-center justify-center"
                            >
                                Send Email
                            </a>
                        )}
                    </div>
                </div>
            )}

            <button onClick={onBack} className="flex items-center text-sm font-semibold text-gray-800 hover:text-gray-900 mb-6 transition-colors cursor-pointer">
                <ChevronLeft className="h-4 w-4 mr-1" />
                Back
            </button>

            {/* Banner Area */}
            <div className="bg-[#fcfaf5] p-10 py-12 rounded-t-[32px] rounded-b-[12px] relative mb-2">
                <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr_300px] gap-10 items-center">

                    {/* Avatar */}
                    <div className="flex justify-center w-full">
                        <div className="w-52 h-52 bg-[#e2e8f0] rounded-full overflow-hidden flex-shrink-0">
                            <img
                                src={contractor.avatar_url || contractor.avatar || ''}
                                className="w-full h-full object-cover"
                                alt={contractor.name}
                                onError={(e) => { e.target.style.display = 'none'; }}
                            />
                        </div>
                    </div>

                    {/* Info Middle */}
                    <div className="flex flex-col justify-center border-l lg:border-l-0 lg:border-r border-[#f0e6da] lg:pr-10">
                        <div className="flex items-center mb-1">
                            <h2 className="text-[26px] font-bold text-[#1c212d] tracking-tight">{contractor.name}</h2>
                            {contractor.rating && (
                                <>
                                    <span className="ml-4 text-[#CCA860] font-bold text-[15px]">★ {contractor.rating}</span>
                                    <span className="ml-1 text-[13px] font-semibold text-gray-600">({contractor.reviews || 0} reviews)</span>
                                </>
                            )}
                        </div>
                        <p className="text-[14px] font-bold text-gray-500 mb-5">{contractor.trade}</p>

                        {/* Badges */}
                        {badges.length > 0 && (
                            <div className="flex flex-wrap items-center gap-3 mb-8 w-full">
                                {badges.map((badge, i) => (
                                    <span key={i} className="bg-white border border-[#f0e6da] rounded-full px-4 py-1.5 text-xs font-bold text-[#cca550] flex items-center shadow-sm">
                                        <GoldMapPin /> <span className="ml-1 capitalize">{badge}</span>
                                    </span>
                                ))}
                            </div>
                        )}

                        <div className="flex flex-wrap gap-3">
                            <button
                                onClick={() => setShowContactModal(true)}
                                className="bg-[#CCA860] hover:bg-[#b89445] text-white h-[46px] px-8 rounded-xl font-bold text-[14px] shadow-sm transition-colors cursor-pointer"
                            >
                                Contact
                            </button>
                            {isRequest ? (
                                <>
                                    <button onClick={onApprove} className="bg-green-600 hover:bg-green-700 text-white h-[46px] px-8 rounded-xl font-bold text-[14px] shadow-sm transition-colors cursor-pointer">Approve</button>
                                    <button onClick={() => setShowRejectModal(true)} className="bg-red-600 hover:bg-red-700 text-white h-[46px] px-8 rounded-xl font-bold text-[14px] shadow-sm transition-colors cursor-pointer">Reject</button>
                                </>
                            ) : onRecommend && (
                                <button onClick={onRecommend} className="bg-[#2d3748] hover:bg-[#1a202c] text-white h-[46px] px-8 rounded-xl font-bold text-[14px] shadow-sm transition-colors cursor-pointer">
                                    Recommend a Project
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Info Right */}
                    <div className="w-full h-full flex flex-col justify-center px-6">
                        <div className="space-y-4 mb-10 w-full">
                            {contractor.rate && (
                                <div className="flex justify-between items-center">
                                    <span className="text-[13px] font-bold text-gray-600 w-28">Rate:</span>
                                    <span className="text-[13px] font-bold text-[#1c212d] flex-1">{contractor.rate}</span>
                                </div>
                            )}
                            {contractor.availability && (
                                <div className="flex justify-between items-center">
                                    <span className="text-[13px] font-bold text-gray-600 w-28">Availability:</span>
                                    <span className="text-[13px] font-bold text-[#1c212d] flex-1">{contractor.availability}</span>
                                </div>
                            )}
                            {contractor.location && (
                                <div className="flex justify-between items-center">
                                    <span className="text-[13px] font-bold text-gray-600 w-28">Location:</span>
                                    <span className="text-[13px] font-bold text-[#1c212d] flex-1">{contractor.location}</span>
                                </div>
                            )}
                            {contractor.experience && (
                                <div className="flex justify-between items-center">
                                    <span className="text-[13px] font-bold text-gray-600 w-28">Experience:</span>
                                    <span className="text-[13px] font-bold text-[#1c212d] flex-1">{contractor.experience}</span>
                                </div>
                            )}
                        </div>
                        {(contractor.logo_text || contractor.trade) && (
                            <div className="text-right">
                                <span className="block text-[#e69b24] font-black text-[15px] tracking-[0.05em] uppercase leading-none">{contractor.logo_text || contractor.trade}</span>
                                <span className="block text-gray-500 font-bold text-[9px] tracking-[0.2em] uppercase leading-tight mt-1">{contractor.logo_sub || contractor.company}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Nav Tabs */}
            <div className="border-b border-[#f0e6da] mb-10">
                <nav className="flex space-x-12 px-6">
                    {['profile', 'gallery', 'documents'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`py-4 text-[14px] font-bold transition-colors border-b-2 ${activeTab === tab ? 'border-[#cca550] text-[#1c212d]' : 'border-transparent text-gray-500 hover:text-gray-900'}`}
                        >
                            {tab === 'profile' ? 'Profile' : tab === 'gallery' ? `Gallery${gallery.length > 0 ? ` (${gallery.length})` : ''}` : `Documents${documents.length > 0 ? ` (${documents.length})` : ''}`}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Profile Tab */}
            {activeTab === 'profile' && (
                <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr_300px] gap-8 items-start">
                    {/* Left Sidebar */}
                    <div className="space-y-6">
                        {/* Service Area */}
                        {contractor.location && (
                            <div className="bg-[#fcfaf5] rounded-[24px] p-8 pb-10">
                                <h3 className="font-bold text-[#1c212d] text-[15px] mb-6 tracking-tight">Service Area</h3>
                                <div className="flex items-center text-[13px] font-bold text-gray-600">
                                    <GoldMapPin /> <span className="ml-4">{contractor.location}</span>
                                </div>
                            </div>
                        )}

                        {/* Ready to get started */}
                        <div className="bg-[#fcfaf5] rounded-[24px] p-8 pb-10 flex flex-col items-center border border-[#cca550]/20">
                            <svg className="h-10 w-10 text-[#2d3748] mb-4" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M2 12l20-10L12 22 9.5 14.5z" />
                            </svg>
                            <h3 className="font-bold text-[#1c212d] text-[16px] mb-6">Ready to Get Started?</h3>
                            <button
                                onClick={() => setShowContactModal(true)}
                                className="w-full bg-[#CCA860] hover:bg-[#b89445] text-white h-[48px] rounded-xl font-bold text-[14px] shadow-sm transition-colors cursor-pointer mb-3"
                            >
                                Contact
                            </button>
                            {!isRequest && onRecommend && (
                                <button onClick={onRecommend} className="w-full bg-[#2d3748] hover:bg-[#1a202c] text-white h-[48px] rounded-xl font-bold text-[14px] shadow-sm transition-colors cursor-pointer">
                                    Recommend a Project
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Main — About + Services */}
                    <div className="space-y-6">
                        {contractor.about && (
                            <div className="bg-[#fcfaf5] rounded-[24px] p-10 px-12">
                                <h3 className="font-bold text-[#1c212d] text-[15px] mb-5 tracking-tight">About</h3>
                                <p className="text-[13px] font-medium text-gray-600 leading-relaxed text-justify">{contractor.about}</p>
                            </div>
                        )}

                        {/* Gallery preview */}
                        {gallery.length > 0 && (
                            <div className="bg-[#fcfaf5] rounded-[24px] p-10 px-12">
                                <h3 className="font-bold text-[#1c212d] text-[15px] mb-6 tracking-tight">Portfolio</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    {gallery.slice(0, 4).map((img, idx) => (
                                        <div key={idx} className="rounded-xl overflow-hidden h-40 group cursor-pointer relative shadow-sm">
                                            <img src={img} alt={`Portfolio ${idx + 1}`} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                            <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors"></div>
                                        </div>
                                    ))}
                                </div>
                                {gallery.length > 4 && (
                                    <button onClick={() => setActiveTab('gallery')} className="mt-4 text-sm font-bold text-[#CCA860] hover:underline">
                                        View all {gallery.length} photos →
                                    </button>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Right Sidebar — Services */}
                    <div className="space-y-6">
                        {services.length > 0 && (
                            <div className="bg-[#fcfaf5] rounded-[24px] p-8 pb-10">
                                <h3 className="font-bold text-[#1c212d] text-[15px] mb-6 tracking-tight">Services Offered</h3>
                                <ul className="space-y-4">
                                    {services.map((service, idx) => (
                                        <li key={idx} className="flex items-center text-[13px] font-semibold text-gray-600">
                                            <BlackCheck /> {service}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Gallery Tab */}
            {activeTab === 'gallery' && (
                <div className="bg-[#fcfaf5] rounded-[24px] p-10 px-12">
                    <h3 className="font-bold text-[#1c212d] text-[18px] mb-8 tracking-tight">Project Gallery</h3>
                    {gallery.length === 0 ? (
                        <p className="text-gray-400 font-semibold text-sm text-center py-10">No gallery photos uploaded yet.</p>
                    ) : (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                            {gallery.map((img, idx) => (
                                <div key={idx} className="rounded-xl overflow-hidden h-40 group cursor-pointer relative shadow-sm">
                                    <img src={img} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors"></div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Documents Tab */}
            {activeTab === 'documents' && (
                <div className="bg-[#fcfaf5] rounded-[24px] p-10 px-12">
                    <h3 className="font-bold text-[#1c212d] text-[18px] mb-8 tracking-tight">Licence &amp; Insurance Documents</h3>
                    {documents.length === 0 ? (
                        <p className="text-gray-400 font-semibold text-sm text-center py-10">No documents uploaded yet.</p>
                    ) : (
                        <div className="space-y-4">
                            {documents.map((doc, idx) => (
                                <div key={idx} className="flex items-center justify-between bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 rounded-xl bg-[#2d3748]/10 flex items-center justify-center">
                                            <BlackShieldIcon />
                                        </div>
                                        <div>
                                            <p className="font-bold text-[#1c212d] text-[13px]">Document {idx + 1}</p>
                                            <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wide">Uploaded</p>
                                        </div>
                                    </div>
                                    <a
                                        href={doc}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-1.5 text-[13px] font-bold text-[#CCA860] hover:text-[#b89445] transition-colors"
                                    >
                                        View <ExternalLink className="h-3.5 w-3.5" />
                                    </a>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
