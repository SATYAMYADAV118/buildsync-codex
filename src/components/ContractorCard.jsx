import React from 'react';
import {
    CheckCircle2
} from 'lucide-react';

const VerifiedCheck = () => (
    <svg className="h-3 w-3 mr-1" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="10" fill="#CCA860" />
        <path d="M8 12L11 15L16 9" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

export default function ContractorCard({ contractor, isRequest, onViewProfile, onSecondaryAction, secondaryActionIcon: SecondaryActionIcon }) {
    const badges = Array.isArray(contractor?.badges)
        ? contractor.badges.map((b) => String(b || '').toLowerCase())
        : [];
    const showVerified = badges.some((b) => b.includes('verified')) || !!contractor?.verified;
    const showLicensed = badges.some((b) => b.includes('licens')) || !!contractor?.license;
    const showInsured = badges.some((b) => b.includes('insur')) || !!contractor?.insurance;
    const bio = contractor?.biography || contractor?.about || '';

    if (isRequest) {
        return (
            <div className="bg-white border border-gray-100 rounded-3xl p-4 shadow-sm flex flex-col group">
                <div className="h-[220px] rounded-2xl relative overflow-hidden mb-5">
                    <img src={contractor.image_url || contractor.image} className="w-full h-full object-cover transition-transform duration-700" alt="Request" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>

                    {contractor.isReapplied && (
                        <div className="absolute top-4 right-4 bg-gray-600/80 backdrop-blur text-white px-3 rounded-full text-[11px] font-bold flex items-center">
                            <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Reapplied
                        </div>
                    )}

                    <div className="absolute inset-x-0 bottom-4 px-5 flex justify-between items-end">
                        <div>
                            <h3 className="font-bold text-[16px] text-white mb-0.5">{contractor.name}</h3>
                            <p className="text-[12px] font-semibold text-gray-300">{contractor.company}</p>
                        </div>
                        <div className="flex items-center text-gray-200 text-[11px] font-bold">
                            <span className="text-[#CCA860] font-bold text-[13px] mr-1">★</span> {contractor.achievements || 3} Achievements
                        </div>
                    </div>
                </div>
                <div className="flex gap-3 px-1 pb-1">
                    <button
                        onClick={() => onViewProfile(contractor)}
                        className="flex-1 bg-[#CCA860] hover:bg-[#b89445] text-white flex items-center justify-center px-4 h-[52px] rounded-xl font-bold text-[13px] shadow-sm transition-colors text-center"
                    >
                        View Profile
                    </button>
                    {onSecondaryAction && SecondaryActionIcon && (
                        <button onClick={() => onSecondaryAction(contractor)} className="h-[52px] w-[52px] border border-gray-200 rounded-xl flex items-center justify-center flex-shrink-0 bg-white hover:bg-gray-50 text-gray-600 transition-colors">
                            <SecondaryActionIcon className="h-5 w-5" />
                        </button>
                    )}
                </div>
            </div>
        )
    }

    return (
        <div className="bg-white border border-gray-100 rounded-3xl p-4 shadow-sm flex flex-col group">
            <div className="h-[220px] rounded-2xl overflow-hidden relative mb-5">
                <img src={contractor.image_url || contractor.image} className="w-full h-full object-cover transition-transform duration-700" alt="Contractor" />
                <div className="absolute inset-x-0 bottom-4 px-2 flex flex-nowrap justify-center gap-1.5">
                    {showVerified && (
                        <span className="bg-white/95 backdrop-blur px-3 py-1.5 rounded-full text-[11px] font-bold text-gray-900 flex items-center shadow-md border border-white/50">
                            <VerifiedCheck /> Verified Pro
                        </span>
                    )}
                    {showLicensed && (
                        <span className="bg-white/95 backdrop-blur px-3 py-1.5 rounded-full text-[11px] font-bold text-gray-900 flex items-center shadow-md border border-white/50">
                            <VerifiedCheck /> Licensed
                        </span>
                    )}
                    {showInsured && (
                        <span className="bg-white/95 backdrop-blur px-3 py-1.5 rounded-full text-[11px] font-bold text-gray-900 flex items-center shadow-md border border-white/50">
                            <VerifiedCheck /> Insured
                        </span>
                    )}
                </div>
            </div>
                <div className="px-2 pb-2">
                <div className="flex justify-between items-start mb-1">
                    <div>
                        <h3 className="font-bold text-[16px] text-[#1c212d] mb-1">{contractor.name}</h3>
                        <p className="text-[13px] font-semibold text-gray-500">{contractor.trade}</p>
                    </div>
                    <div className="flex items-center">
                        <span className="text-[#CCA860] font-bold text-[13px] mr-1">★ {contractor.rating}</span>
                        <span className="text-[11px] font-semibold text-gray-500">({contractor.reviews} reviews)</span>
                    </div>
                </div>

                {bio && (
                    <p className="text-[12px] font-medium text-gray-500 leading-relaxed line-clamp-2 mt-4 mb-3">
                        {bio}
                    </p>
                )}

                <div className="mt-3 px-1 pb-1">
                    <button
                        onClick={() => onViewProfile(contractor)}
                        className="w-full bg-[#cca550] hover:bg-[#b89445] text-white flex items-center justify-center px-4 h-[52px] rounded-xl font-bold text-[13px] shadow-sm transition-colors text-center"
                    >
                        View Details
                    </button>
                </div>
            </div>
        </div>
    )
}
