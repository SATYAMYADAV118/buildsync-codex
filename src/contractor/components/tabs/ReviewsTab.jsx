import React, { useState, useEffect } from 'react';
import { Star, Quote, MessageSquare } from 'lucide-react';

export default function ReviewsTab({ contractor }) {
    const [reviews, setReviews]   = useState([]);
    const [loading, setLoading]   = useState(true);

    useEffect(() => {
        if (!contractor?.id) {
            setReviews([]);
            setLoading(false);
            return;
        }
        const fetchReviews = async () => {
            try {
                const res = await fetch(`/wp-json/buildsyn/v1/contractors/${contractor.id}/reviews`);
                if (res.ok) {
                    const data = await res.json();
                    setReviews(Array.isArray(data) ? data : []);
                }
            } catch (e) {
                console.error(e);
            }
            setLoading(false);
        };
        fetchReviews();
    }, [contractor?.id]);

    if (!contractor) {
        return (
            <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto pb-20 fade-in text-center text-gray-500 font-bold">
                Contractor profile not found yet. Complete onboarding first.
            </div>
        );
    }

    const totalReviews  = contractor?.reviews ? parseInt(contractor.reviews, 10) : reviews.length;
    const displayCount  = reviews.length;

    if (loading) {
        return (
            <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto pb-20 fade-in">
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight mb-8">Reviews</h1>
                <div className="text-center text-gray-400 font-semibold text-sm py-16">Loading reviews...</div>
            </div>
        );
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8 pb-20 fade-in">

            {/* Header */}
            <div className="flex items-center gap-4">
                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Reviews</h1>
                {totalReviews > 0 && (
                    <span className="bg-[#fcf8f3] border border-[#f5ede3] text-gray-900 px-3 py-1 rounded-full text-[11px] font-bold">
                        {totalReviews} total
                    </span>
                )}
            </div>

            {displayCount === 0 ? (
                /* Empty state */
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
                    <div className="bg-white rounded-2xl border border-dashed border-gray-200 p-14 flex flex-col items-center text-center">
                        <div className="h-14 w-14 rounded-2xl bg-[#CCA860]/10 flex items-center justify-center mb-5">
                            <MessageSquare className="h-7 w-7 text-[#CCA860]" />
                        </div>
                        <h3 className="text-base font-bold text-gray-900 mb-2">No reviews yet</h3>
                        <p className="text-sm text-gray-500 font-medium max-w-sm">
                            Reviews from homeowners will appear here once they leave feedback on your completed projects.
                        </p>
                    </div>

                    {/* How to get reviews */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8">
                        <h3 className="text-base font-bold text-gray-900 mb-5">How to get reviews</h3>
                        <ol className="space-y-5">
                            {[
                                { step: '1', title: 'Complete a project', desc: 'Accept a lead and finish the work with the homeowner.' },
                                { step: '2', title: 'Ask for a review', desc: 'Use the "Ask for Review" button in the Projects tab to send the homeowner a review request email.' },
                                { step: '3', title: 'Review appears here', desc: 'Once the homeowner submits their feedback, it will show on this page.' },
                            ].map(({ step, title, desc }) => (
                                <li key={step} className="flex gap-4">
                                    <div className="h-8 w-8 rounded-full border-2 border-[#CCA860] text-[#CCA860] font-bold text-sm flex items-center justify-center flex-shrink-0">
                                        {step}
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-gray-900">{title}</p>
                                        <p className="text-xs text-gray-500 font-medium mt-0.5">{desc}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </div>
                </div>
            ) : (
                /* Reviews grid */
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {reviews.map((review) => (
                        <div key={review.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-10 flex flex-col">

                            <div className="h-12 w-12 bg-[#CCA860]/10 rounded-full flex items-center justify-center mb-6">
                                <Quote fill="currentColor" className="h-5 w-5 rotate-180 text-[#CCA860]" />
                            </div>

                            {review.title && (
                                <h3 className="text-lg font-bold text-gray-900 mb-3">{review.title}</h3>
                            )}

                            <p className="text-gray-700 leading-relaxed text-sm font-medium mb-6 flex-1">
                                {review.body || review.content || 'No review text.'}
                            </p>

                            <div className="flex items-center space-x-1 mb-6">
                                {[...Array(5)].map((_, i) => (
                                    <Star
                                        key={i}
                                        className={`h-4 w-4 ${i < (review.rating || 5) ? 'text-[#CCA860] fill-[#CCA860]' : 'text-gray-200 fill-gray-200'}`}
                                    />
                                ))}
                            </div>

                            <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-100">
                                <div className="flex items-center gap-3">
                                    {review.author?.avatar ? (
                                        <img
                                            src={review.author.avatar}
                                            alt={review.author.name}
                                            className="h-10 w-10 rounded-full object-cover border border-gray-200"
                                        />
                                    ) : (
                                        <div className="h-10 w-10 rounded-full bg-[#CCA860]/10 flex items-center justify-center text-[#CCA860] font-bold text-sm">
                                            {(review.author?.name || review.homeowner_name || 'H').charAt(0)}
                                        </div>
                                    )}
                                    <div>
                                        <p className="text-sm font-bold text-gray-900 leading-tight">
                                            {review.author?.name || review.homeowner_name || 'Homeowner'}
                                        </p>
                                        {review.submitted && (
                                            <p className="text-xs font-medium text-gray-500">{review.submitted}</p>
                                        )}
                                    </div>
                                </div>

                                {(review.project || review.projectTitle) && (
                                    <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap max-w-[140px] truncate">
                                        {review.project || review.projectTitle}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
