import React, { useState } from 'react';
import {
    Star,
    CheckCircle2,
    Pencil,
    MapPin,
    ShieldCheck,
    Check,
    ImageIcon,
    X
} from 'lucide-react';

const ReviewsSubTab = ({ contractor }) => (
    <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm">
        <h2 className="text-lg font-bold mb-2 text-gray-900">Reviews</h2>
        {contractor?.reviews > 0 ? (
            <p className="text-sm text-gray-500 font-semibold">{contractor.reviews} reviews on your profile. Detailed reviews coming soon.</p>
        ) : (
            <p className="text-sm text-gray-500 font-semibold">No reviews yet. Complete projects and ask homeowners for reviews from the Projects tab.</p>
        )}
    </div>
);

const GallerySubTab = ({ contractor, onUpdate }) => {
    const [images, setImages] = useState(contractor?.gallery || []);
    const [uploading, setUploading] = useState(false);
    const [feedback, setFeedback] = useState(null);

    const handleUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (!files.length) return;
        setUploading(true);
        const newImages = [...images];
        for (const file of files) {
            const reader = new FileReader();
            await new Promise(resolve => {
                reader.onloadend = () => { newImages.push(reader.result); resolve(); };
                reader.readAsDataURL(file);
            });
        }
        try {
            const res = await fetch(`/wp-json/buildsyn/v1/contractors/${contractor.id}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ gallery: newImages })
            });
            if (res.ok) {
                setImages(newImages);
                if (onUpdate) onUpdate({ ...contractor, gallery: newImages });
                setFeedback({ type: 'success', msg: 'Gallery updated.' });
            } else {
                setFeedback({ type: 'error', msg: 'Failed to save gallery.' });
            }
        } catch (e) { setFeedback({ type: 'error', msg: 'Upload failed.' }); }
        setUploading(false);
        setTimeout(() => setFeedback(null), 3000);
    };

    return (
        <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm mb-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold text-gray-900">Project Gallery</h2>
                <label className="bg-[#CCA860] hover:bg-[#b89445] text-white px-4 py-2 rounded-lg font-bold text-sm shadow-sm transition-colors cursor-pointer">
                    {uploading ? 'Uploading...' : 'Upload Photos'}
                    <input type="file" multiple accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
                </label>
            </div>
            {feedback && (
                <div className={`mb-4 px-4 py-2.5 rounded-xl text-sm font-bold ${feedback.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
                    {feedback.msg}
                </div>
            )}
            {images.length === 0 ? (
                <div className="p-12 text-center text-gray-500 font-medium border-2 border-dashed border-gray-200 rounded-xl">
                    No photos yet. Upload your best work!
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {images.map((img, i) => (
                        <div key={i} className="aspect-square rounded-xl overflow-hidden border border-gray-200 shadow-sm">
                            <img src={img} alt={`Gallery ${i + 1}`} className="w-full h-full object-cover" />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const DocumentsSubTab = ({ contractor, onUpdate }) => {
    const [docs, setDocs] = useState(contractor?.documents || []);
    const [uploading, setUploading] = useState(false);
    const [feedback, setFeedback] = useState(null);
    const isImageDoc = (doc) => {
        const val = String(doc || '').toLowerCase();
        return val.startsWith('data:image/') || /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(val);
    };
    const isPdfDoc = (doc) => {
        const val = String(doc || '').toLowerCase();
        return val.startsWith('data:application/pdf') || val.endsWith('.pdf');
    };
    const getDocKindLabel = (doc) => {
        const val = String(doc || '').toLowerCase();
        if (isPdfDoc(val)) return 'PDF';
        if (val.includes('wordprocessingml.document') || val.endsWith('.docx')) return 'DOCX';
        if (val.includes('application/msword') || val.endsWith('.doc')) return 'DOC';
        if (val.includes('application/rtf') || val.endsWith('.rtf')) return 'RTF';
        if (val.includes('text/plain') || val.endsWith('.txt')) return 'TXT';
        if (isImageDoc(val)) return 'IMAGE';
        return 'FILE';
    };

    const handleUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (!files.length) return;
        setUploading(true);
        const newDocs = [...docs];
        for (const file of files) {
            const reader = new FileReader();
            await new Promise(resolve => {
                reader.onloadend = () => { newDocs.push(reader.result); resolve(); };
                reader.readAsDataURL(file);
            });
        }
        try {
            const res = await fetch(`/wp-json/buildsyn/v1/contractors/${contractor.id}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ documents: newDocs })
            });
            if (res.ok) {
                setDocs(newDocs);
                if (onUpdate) onUpdate({ ...contractor, documents: newDocs });
                setFeedback({ type: 'success', msg: 'Documents updated.' });
            } else {
                setFeedback({ type: 'error', msg: 'Failed to save documents.' });
            }
        } catch (e) { setFeedback({ type: 'error', msg: 'Upload failed.' }); }
        setUploading(false);
        setTimeout(() => setFeedback(null), 3000);
    };

    return (
        <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-sm mb-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold text-gray-900">Verification Documents & Licenses</h2>
                <label className="bg-gray-900 hover:bg-black text-white px-4 py-2 rounded-lg font-bold text-sm shadow-sm transition-colors cursor-pointer">
                    {uploading ? 'Uploading...' : 'Upload File'}
                    <input type="file" multiple accept="image/*,application/pdf,.doc,.docx,.rtf,.txt,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/rtf,text/plain" className="hidden" onChange={handleUpload} disabled={uploading} />
                </label>
            </div>
            {feedback && (
                <div className={`mb-4 px-4 py-2.5 rounded-xl text-sm font-bold ${feedback.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
                    {feedback.msg}
                </div>
            )}
            {docs.length === 0 ? (
                <div className="p-12 text-center text-gray-500 font-medium border-2 border-dashed border-gray-200 rounded-xl">
                    No documents uploaded yet. Add PDFs, Word docs, text files, or images.
                </div>
            ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {docs.map((doc, i) => (
                        <a
                            key={i}
                            href={doc}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="aspect-[3/4] rounded-xl overflow-hidden border border-gray-200 shadow-sm bg-gray-50 flex flex-col items-center justify-center p-4 hover:border-[#CCA860]/60 transition-colors"
                        >
                            {isImageDoc(doc) ? (
                                <img src={doc} alt={`Doc ${i + 1}`} className="w-full h-full object-cover rounded-md" />
                            ) : (
                                <div className="text-red-500 flex flex-col items-center">
                                    <ShieldCheck className="h-12 w-12 text-red-400 mb-2" />
                                    <span className="text-sm font-bold">{getDocKindLabel(doc)}</span>
                                </div>
                            )}
                            <div className="text-xs font-semibold text-gray-600 truncate w-full text-center mt-2">Document {i + 1}</div>
                            <div className="text-[11px] font-semibold text-[#CCA860] mt-1">Open file</div>
                        </a>
                    ))}
                </div>
            )}
        </div>
    );
};

export default function ProfileTab({ contractor, onUpdateContractor }) {
    const [activeSubTab, setActiveSubTab] = useState('profile');
    const [isReapplying, setIsReapplying] = useState(false);
    const [reapplyFeedback, setReapplyFeedback] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editData, setEditData] = useState({
        company: contractor?.company || '',
        trade: contractor?.trade || '',
        about: contractor?.about || '',
        rate: contractor?.rate || '',
        experience: contractor?.experience || '',
        location: contractor?.location || '',
        servicesList: Array.isArray(contractor?.services) ? contractor.services : []
    });
    const [serviceInput, setServiceInput] = useState('');
    const [saving, setSaving] = useState(false);
    const [saveFeedback, setSaveFeedback] = useState(null);

    const Badge = ({ text }) => (
        <span className="flex items-center bg-white border border-gray-200 shadow-sm px-4 py-1.5 rounded-full text-sm font-semibold text-gray-800">
            <div className="bg-[#CCA860] h-5 w-5 rounded-full flex items-center justify-center mr-2">
                <Check className="h-3 w-3 text-white stroke-[3px]" />
            </div>
            {text}
        </span>
    );

    const handleReapply = async () => {
        setIsReapplying(true);
        setReapplyFeedback(null);
        try {
            const res = await fetch(`/wp-json/buildsyn/v1/contractors/${contractor.id}/reapply`, { method: 'POST' });
            const data = await res.json();
            if (data.success) {
                setReapplyFeedback({ type: 'success', msg: 'Successfully reapplied! Application is under review.' });
                if (onUpdateContractor) onUpdateContractor({ ...contractor, status: 'pending', reason: '' });
            } else {
                setReapplyFeedback({ type: 'error', msg: 'Failed to reapply.' });
            }
        } catch (e) {
            setReapplyFeedback({ type: 'error', msg: 'An error occurred.' });
        }
        setIsReapplying(false);
    };

    const addServiceToEditData = () => {
        const value = serviceInput.trim();
        if (!value) return;
        const exists = (editData.servicesList || []).some((s) => s.toLowerCase() === value.toLowerCase());
        if (exists) {
            setServiceInput('');
            return;
        }
        setEditData((prev) => ({
            ...prev,
            servicesList: [...(prev.servicesList || []), value]
        }));
        setServiceInput('');
    };

    const removeServiceFromEditData = (idx) => {
        setEditData((prev) => ({
            ...prev,
            servicesList: (prev.servicesList || []).filter((_, i) => i !== idx)
        }));
    };

    if (!contractor) return <div className="p-8 text-center text-gray-500 font-bold">Loading Profile...</div>;

    const isRejected = contractor.status === 'rejected';
    const galleryImages = contractor.gallery || [];
    const subTabs = [
        { key: 'profile', label: 'Profile' },
        { key: 'reviews', label: `Reviews (${contractor.reviews || 0})` },
        { key: 'gallery', label: `Gallery (${galleryImages.length})` },
        { key: 'documents', label: `Documents (${(contractor.documents || []).length})` }
    ];

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 lg:space-y-8 pb-20 fade-in">

            {/* Rejection banner */}
            {isRejected && (
                <div className="bg-red-50 border border-red-200 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h3 className="text-red-800 font-bold text-base mb-1">Application Rejected</h3>
                        <p className="text-red-700 font-semibold text-sm">Reason: {contractor.reason || 'No reason provided.'}</p>
                        <p className="text-red-600 text-xs mt-1">Edit your profile below, then reapply.</p>
                    </div>
                    {reapplyFeedback ? (
                        <div className={`px-4 py-2.5 rounded-xl text-sm font-bold ${reapplyFeedback.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-100 text-red-700 border border-red-300'}`}>
                            {reapplyFeedback.msg}
                        </div>
                    ) : (
                        <button
                            onClick={handleReapply}
                            disabled={isReapplying}
                            className="bg-red-600 hover:bg-red-700 text-white font-bold text-sm px-6 py-2.5 rounded-xl disabled:opacity-50 transition-colors shadow-sm whitespace-nowrap"
                        >
                            {isReapplying ? 'Reapplying...' : 'Reapply Now'}
                        </button>
                    )}
                </div>
            )}

            {/* Profile banner */}
            <div className="bg-[#fcf8f3] rounded-3xl p-8 relative shadow-sm border border-[#f5ede3]">
                <button
                    onClick={() => {
                        setEditData({
                            company: contractor.company || '',
                            trade: contractor.trade || '',
                            about: contractor.about || '',
                            rate: contractor.rate || '',
                            experience: contractor.experience || '',
                            location: contractor.location || '',
                            servicesList: Array.isArray(contractor.services) ? contractor.services : []
                        });
                        setServiceInput('');
                        setIsEditing(true);
                    }}
                    className="absolute top-6 right-6 flex items-center bg-[#f0e6da] hover:bg-[#e6d8c8] text-[#5e5142] px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer"
                >
                    <Pencil className="h-3 w-3 mr-1.5" /> Edit Profile
                </button>

                <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                    <div className="flex items-center space-x-6">
                        <div className="relative">
                            {contractor.avatar_url ? (
                                <img
                                    src={contractor.avatar_url}
                                    alt={contractor.company || contractor.name}
                                    className="h-28 w-28 rounded-full object-cover border-4 border-white shadow-sm"
                                />
                            ) : (
                                <div className="h-28 w-28 rounded-full bg-[#CCA860]/10 flex items-center justify-center text-[#CCA860] font-bold text-4xl border-4 border-white shadow-sm">
                                    {(contractor.company || contractor.name || 'C').charAt(0).toUpperCase()}
                                </div>
                            )}
                        </div>
                        <div>
                            <div className="flex items-center gap-3 mb-1 flex-wrap">
                                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">{contractor.company || contractor.name}</h1>
                                <div className="flex items-center text-sm font-semibold text-gray-700">
                                    <Star className="h-4 w-4 text-[#CCA860] fill-[#CCA860] mr-1" />
                                    {contractor.rating || '—'}
                                    <span className="text-gray-400 font-medium ml-1">({contractor.reviews || 0} reviews)</span>
                                </div>
                            </div>
                            <p className="text-gray-600 mb-4 font-medium">{contractor.trade}</p>
                            <div className="flex items-center gap-3 flex-wrap mb-4">
                                {contractor.badges?.map((badge, idx) => <Badge key={idx} text={badge} />)}
                                {(!contractor.badges || contractor.badges.length === 0) && <Badge text="Pending Verification" />}
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 md:mt-0 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-sm">
                        <span className="text-gray-500 font-medium">Rate:</span>
                        <span className="font-bold text-gray-900">{contractor.rate || '—'}</span>
                        <span className="text-gray-500 font-medium">Experience:</span>
                        <span className="font-bold text-gray-900">{contractor.experience ? `${contractor.experience} yrs` : '—'}</span>
                        <span className="text-gray-500 font-medium">Location:</span>
                        <span className="font-bold text-gray-900">{contractor.location || '—'}</span>
                        <span className="text-gray-500 font-medium">Status:</span>
                        <span className={`font-bold capitalize ${contractor.status === 'approved' ? 'text-emerald-600' : contractor.status === 'pending' ? 'text-amber-600' : 'text-red-600'}`}>
                            {contractor.status}
                        </span>
                    </div>
                </div>
            </div>

            {/* Sub-tabs */}
            <div className="border-b border-gray-200">
                <nav className="flex space-x-6 px-1">
                    {subTabs.map(tab => {
                        const isActive = activeSubTab === tab.key;
                        return (
                            <button
                                key={tab.key}
                                onClick={() => setActiveSubTab(tab.key)}
                                className={`pb-3 pt-1 text-sm font-semibold capitalize transition-colors border-b-2 cursor-pointer ${
                                    isActive ? 'border-[#CCA860] text-[#CCA860]' : 'border-transparent text-gray-500 hover:text-gray-900'
                                }`}
                            >
                                {tab.label}
                            </button>
                        );
                    })}
                </nav>
            </div>

            {/* Profile sub-tab content */}
            {activeSubTab === 'profile' && (
                <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-8">

                    {/* Portfolio — uses real gallery images */}
                    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8">
                        <h2 className="text-xl font-bold text-gray-900 mb-6 tracking-tight">Portfolio</h2>
                        {galleryImages.length === 0 ? (
                            <div className="p-10 text-center border-2 border-dashed border-gray-200 rounded-2xl flex flex-col items-center gap-3">
                                <ImageIcon className="h-10 w-10 text-gray-300" />
                                <p className="text-sm text-gray-400 font-semibold">No portfolio items yet.</p>
                                <p className="text-xs text-gray-400">Upload photos in the <strong>Gallery</strong> tab to showcase your work.</p>
                            </div>
                        ) : (
                            <div className="space-y-8">
                                {galleryImages.slice(0, 4).map((img, i) => (
                                    <div key={i} className={i > 0 ? 'border-t border-gray-100 pt-8' : ''}>
                                        <div className="rounded-2xl overflow-hidden mb-4 border border-gray-100 shadow-sm">
                                            <img src={img} alt={`Portfolio ${i + 1}`} className="w-full h-[280px] object-cover" />
                                        </div>
                                        <p className="text-[11px] font-bold text-gray-500 tracking-widest uppercase mb-1">{contractor.location || 'Location'}</p>
                                        <h3 className="text-lg font-bold text-gray-900 mb-2">Project {i + 1}</h3>
                                        <p className="text-xs text-gray-600 font-medium leading-relaxed">{contractor.about?.substring(0, 120) || 'Work completed by our team.'}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Right widgets */}
                    <div className="space-y-6">

                        {/* About */}
                        <div className="bg-[#f8f9fa] rounded-3xl p-6">
                            <h3 className="text-base font-bold text-gray-900 mb-3">About</h3>
                            <p className="text-sm text-gray-700 leading-relaxed font-medium">
                                {contractor.about || "No about info yet. Edit your profile to add a description."}
                            </p>
                        </div>

                        {/* Services */}
                        <div className="bg-[#f8f9fa] rounded-3xl p-6">
                            <h3 className="text-base font-bold text-gray-900 mb-4">Services Offered</h3>
                            {contractor.services?.length > 0 ? (
                                <ul className="space-y-3">
                                    {contractor.services.map((service, idx) => (
                                        <li key={idx} className="flex items-center text-sm font-semibold text-gray-700">
                                            <div className="h-5 w-5 bg-[#CCA860] rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                                                <Check className="h-3 w-3 text-white stroke-[3px]" />
                                            </div>
                                            {service}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-xs text-gray-400 font-semibold">No services listed yet.</p>
                            )}
                        </div>

                        {/* Service Areas */}
                        <div className="bg-[#f8f9fa] rounded-3xl p-6">
                            <h3 className="text-base font-bold text-gray-900 mb-4">Service Area</h3>
                            {contractor.location ? (
                                <div className="flex items-center text-sm font-semibold text-gray-700">
                                    <MapPin className="h-4 w-4 text-[#CCA860] mr-2 flex-shrink-0" />
                                    {contractor.location}
                                </div>
                            ) : (
                                <p className="text-xs text-gray-400 font-semibold">No location set. Edit profile to add.</p>
                            )}
                        </div>

                        {/* Documents status */}
                        <div className="bg-[#f8f9fa] rounded-3xl p-6">
                            <h3 className="text-base font-bold text-gray-900 mb-4">Licence & Documents</h3>
                            {(contractor.documents || []).length > 0 ? (
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                                    <p className="text-sm font-semibold text-gray-700">{contractor.documents.length} document(s) uploaded</p>
                                </div>
                            ) : (
                                <p className="text-xs text-gray-400 font-semibold">No documents yet. Upload in the <strong>Documents</strong> tab for verification.</p>
                            )}
                        </div>

                    </div>
                </div>
            )}

            {activeSubTab === 'reviews'   && <ReviewsSubTab contractor={contractor} />}
            {activeSubTab === 'gallery'   && <GallerySubTab contractor={contractor} onUpdate={onUpdateContractor} />}
            {activeSubTab === 'documents' && <DocumentsSubTab contractor={contractor} onUpdate={onUpdateContractor} />}

            {/* Edit Modal */}
            {isEditing && (
                <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
                        <h2 className="text-xl font-bold mb-6 text-gray-900">Edit Profile</h2>

                        {saveFeedback && (
                            <div className={`mb-4 px-4 py-2.5 rounded-xl text-sm font-bold ${saveFeedback.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
                                {saveFeedback.msg}
                            </div>
                        )}

                        <div className="space-y-4">
                            {[
                                { label: 'Company Name', key: 'company', type: 'text' },
                                { label: 'Trade / Specialty', key: 'trade', type: 'text' },
                                { label: 'Rate (e.g. $85/hr)', key: 'rate', type: 'text' },
                                { label: 'Years of Experience', key: 'experience', type: 'text' },
                                { label: 'Service Location (ZIP or city)', key: 'location', type: 'text' }
                            ].map(({ label, key, type }) => (
                                <div key={key}>
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5">{label}</label>
                                    <input
                                        type={type}
                                        value={editData[key]}
                                        onChange={e => setEditData({ ...editData, [key]: e.target.value })}
                                        className="w-full h-11 px-4 rounded-xl border border-gray-200 text-sm font-semibold focus:border-[#CCA860] outline-none"
                                    />
                                </div>
                            ))}
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1.5">About / Bio</label>
                                <textarea
                                    value={editData.about}
                                    onChange={e => setEditData({ ...editData, about: e.target.value })}
                                    rows={4}
                                    className="w-full p-4 rounded-xl border border-gray-200 text-sm font-medium focus:border-[#CCA860] outline-none resize-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1.5">Services Offered</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={serviceInput}
                                        onChange={(e) => setServiceInput(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                addServiceToEditData();
                                            }
                                        }}
                                        className="flex-1 h-11 px-4 rounded-xl border border-gray-200 text-sm font-semibold focus:border-[#CCA860] outline-none"
                                        placeholder="Type a service and press Enter"
                                    />
                                    <button
                                        type="button"
                                        onClick={addServiceToEditData}
                                        className="h-11 px-4 rounded-xl bg-[#CCA860] hover:bg-[#b89445] text-white text-sm font-bold transition-colors"
                                    >
                                        Add
                                    </button>
                                </div>
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {(editData.servicesList || []).map((service, idx) => (
                                        <span key={`${service}-${idx}`} className="inline-flex items-center gap-2 bg-gray-100 text-gray-800 px-3 py-1.5 rounded-full text-xs font-semibold">
                                            {service}
                                            <button
                                                type="button"
                                                onClick={() => removeServiceFromEditData(idx)}
                                                className="text-gray-500 hover:text-red-500"
                                            >
                                                <X className="h-3 w-3" />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-8">
                            <button onClick={() => { setIsEditing(false); setSaveFeedback(null); }} className="px-6 py-2.5 rounded-xl font-bold text-sm bg-gray-100 hover:bg-gray-200 text-gray-800 transition-colors">
                                Cancel
                            </button>
                            <button
                                disabled={saving}
                                onClick={async () => {
                                    setSaving(true);
                                    setSaveFeedback(null);
                                    try {
                                        const payload = {
                                            ...editData,
                                            services: editData.servicesList || []
                                        };
                                        const res = await fetch(`/wp-json/buildsyn/v1/contractors/${contractor.id}`, {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify(payload)
                                        });
                                        if (res.ok) {
                                            setSaveFeedback({ type: 'success', msg: 'Profile updated!' });
                                            if (onUpdateContractor) onUpdateContractor({
                                                ...contractor,
                                                company: editData.company,
                                                trade: editData.trade,
                                                about: editData.about,
                                                rate: editData.rate,
                                                experience: editData.experience,
                                                location: editData.location,
                                                services: payload.services
                                            });
                                            setTimeout(() => { setIsEditing(false); setSaveFeedback(null); }, 1200);
                                        } else {
                                            setSaveFeedback({ type: 'error', msg: 'Failed to save.' });
                                        }
                                    } catch (e) {
                                        setSaveFeedback({ type: 'error', msg: 'An error occurred.' });
                                    }
                                    setSaving(false);
                                }}
                                className="px-6 py-2.5 rounded-xl font-bold text-sm bg-[#CCA860] hover:bg-[#b89445] text-white transition-colors cursor-pointer disabled:opacity-50"
                            >
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
