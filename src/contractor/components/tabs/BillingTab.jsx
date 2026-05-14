import React, { useState, useEffect, useRef } from 'react';
import { CreditCard, CheckCircle2, AlertCircle, Clock, RefreshCw, X } from 'lucide-react';

function StatusBadge({ status }) {
    const map = {
        active:    { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200', label: 'Active' },
        past_due:  { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200', label: 'Past Due' },
        cancelled: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', label: 'Cancelled' },
        inactive:  { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200', label: 'Inactive' },
        trialing:  { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', label: 'Trial' },
    };
    const s = map[status] || map.inactive;
    return (
        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${s.bg} ${s.text} ${s.border}`}>
            {status === 'active' ? <CheckCircle2 className="h-3.5 w-3.5 mr-1.5" /> : <AlertCircle className="h-3.5 w-3.5 mr-1.5" />}
            {s.label}
        </span>
    );
}

export default function BillingTab({ contractor }) {
    const [subInfo, setSubInfo]         = useState(null);
    const [loading, setLoading]         = useState(true);
    const [stripeReady, setStripeReady] = useState(false);
    const [stripe, setStripe]           = useState(null);
    const [cardEl, setCardEl]           = useState(null);
    const [subscribing, setSubscribing] = useState(false);
    const [cancelling, setCancelling]   = useState(false);
    const [error, setError]             = useState('');
    const [success, setSuccess]         = useState('');
    const cardRef = useRef(null);

    const nonce          = window.buildsynData?.nonce;
    const publishableKey = window.buildsynData?.stripePublishableKey;

    // Fetch subscription status
    const fetchStatus = () => {
        if (!contractor?.id) {
            setLoading(false);
            return;
        }
        setLoading(true);
        fetch(`/wp-json/buildsyn/v1/stripe/subscription?contractor_id=${contractor.id}`, {
            headers: { 'X-WP-Nonce': nonce }
        })
        .then(r => r.json())
        .then(data => { setSubInfo(data); setLoading(false); })
        .catch(() => setLoading(false));
    };
    useEffect(() => { fetchStatus(); }, [contractor?.id]);

    if (!contractor) {
        return (
            <div className="p-8 text-center text-gray-500 font-semibold">
                Contractor profile not found yet. Complete onboarding first.
            </div>
        );
    }

    // Load Stripe.js
    useEffect(() => {
        if (!publishableKey || window.Stripe) {
            if (window.Stripe && publishableKey) {
                setStripe(window.Stripe(publishableKey));
                setStripeReady(true);
            }
            return;
        }
        const script = document.createElement('script');
        script.src = 'https://js.stripe.com/v3/';
        script.async = true;
        script.onload = () => {
            setStripe(window.Stripe(publishableKey));
            setStripeReady(true);
        };
        document.head.appendChild(script);
    }, [publishableKey]);

    // Mount Stripe Card Element
    useEffect(() => {
        if (!stripeReady || !stripe || !cardRef.current) return;
        if (subInfo?.subscription_status === 'active') return;
        const elements = stripe.elements();
        const card = elements.create('card', {
            style: {
                base: {
                    fontSize: '15px',
                    fontFamily: 'Inter, system-ui, sans-serif',
                    color: '#1c212d',
                    '::placeholder': { color: '#9ca3af' },
                },
                invalid: { color: '#e53e3e' },
            },
            hidePostalCode: true,
        });
        card.mount(cardRef.current);
        setCardEl(card);
        return () => { try { card.unmount(); } catch(e){} };
    }, [stripeReady, stripe, subInfo, cardRef.current]);

    const handleSubscribe = async () => {
        if (!stripe || !cardEl || !contractor?.id) return;
        setSubscribing(true);
        setError('');
        setSuccess('');
        try {
            // 1. Create SetupIntent
            const siRes  = await fetch('/wp-json/buildsyn/v1/stripe/setup-intent', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': nonce },
                body: JSON.stringify({ contractor_id: contractor.id, user_id: window.buildsynData?.userId }),
            });
            const siData = await siRes.json();
            if (siData.error) { setError(siData.error); setSubscribing(false); return; }

            // 2. Confirm card setup with Stripe.js
            const { setupIntent, error: stripeErr } = await stripe.confirmCardSetup(siData.client_secret, {
                payment_method: { card: cardEl },
            });
            if (stripeErr) { setError(stripeErr.message); setSubscribing(false); return; }

            // 3. Create subscription on backend
            const subRes  = await fetch('/wp-json/buildsyn/v1/stripe/subscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': nonce },
                body: JSON.stringify({
                    contractor_id:     contractor.id,
                    user_id:           window.buildsynData?.userId,
                    payment_method_id: setupIntent.payment_method,
                }),
            });
            const subData = await subRes.json();
            if (subData.error) { setError(subData.error); setSubscribing(false); return; }

            setSuccess('Subscription activated! You are now a BuildSync Pro member.');
            fetchStatus();
        } catch (e) {
            setError('Something went wrong. Please try again.');
        }
        setSubscribing(false);
    };

    const handleCancel = async () => {
        if (!contractor?.id || !window.confirm('Are you sure you want to cancel your subscription? You will lose access at the end of the billing period.')) return;
        setCancelling(true);
        setError('');
        try {
            const res  = await fetch('/wp-json/buildsyn/v1/stripe/cancel', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-WP-Nonce': nonce },
                body: JSON.stringify({ contractor_id: contractor.id }),
            });
            const data = await res.json();
            if (data.error) { setError(data.error); } else {
                setSuccess('Subscription cancelled.');
                fetchStatus();
            }
        } catch (e) { setError('Failed to cancel. Please try again.'); }
        setCancelling(false);
    };

    if (loading) return <div className="p-8 text-center text-gray-500 font-semibold">Loading billing information...</div>;

    const isActive    = subInfo?.subscription_status === 'active';
    const monthlyPrice = subInfo?.monthly_price ?? 160;
    const periodEnd   = subInfo?.subscription_current_period_end
        ? new Date(subInfo.subscription_current_period_end).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        : null;

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6 lg:space-y-8 pb-20 fade-in">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 tracking-tight mb-2">Billing & Subscription</h1>
                <p className="text-gray-600 font-medium">Manage your BuildSync Pro monthly subscription.</p>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm font-semibold text-red-700">{error}</p>
                    <button onClick={() => setError('')} className="ml-auto text-red-400 hover:text-red-600 cursor-pointer"><X className="h-4 w-4" /></button>
                </div>
            )}
            {success && (
                <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                    <p className="text-sm font-semibold text-green-700">{success}</p>
                </div>
            )}

            {/* Subscription Status Card */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8">
                <div className="flex items-start justify-between mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 mb-1">BuildSync Pro</h2>
                        <p className="text-sm font-medium text-gray-500">Monthly platform access for contractors</p>
                    </div>
                    <StatusBadge status={subInfo?.subscription_status || 'inactive'} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
                    <div className="bg-[#fcfaf5] rounded-2xl p-5">
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Monthly Cost</p>
                        <p className="text-2xl font-bold text-gray-900">${monthlyPrice}<span className="text-sm font-semibold text-gray-400">/mo</span></p>
                    </div>
                    <div className="bg-[#fcfaf5] rounded-2xl p-5">
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">
                            {isActive ? 'Next Billing Date' : 'Status'}
                        </p>
                        <p className="text-base font-bold text-gray-900">
                            {isActive && periodEnd ? periodEnd : (subInfo?.subscription_status === 'inactive' ? 'Not subscribed' : subInfo?.subscription_status ?? '—')}
                        </p>
                    </div>
                    <div className="bg-[#fcfaf5] rounded-2xl p-5">
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-1">Payment Method</p>
                        <p className="text-base font-bold text-gray-900">
                            {subInfo?.card_brand && subInfo?.card_last4
                                ? `${subInfo.card_brand} ···· ${subInfo.card_last4}`
                                : '—'}
                        </p>
                    </div>
                </div>

                {isActive ? (
                    <div className="flex items-center justify-between pt-6 border-t border-gray-100">
                        <div className="flex items-center gap-3 text-sm text-gray-600 font-medium">
                            <CheckCircle2 className="h-5 w-5 text-green-500" />
                            Your subscription renews automatically every month.
                        </div>
                        <button
                            onClick={handleCancel}
                            disabled={cancelling}
                            className="text-sm font-bold text-red-500 hover:text-red-700 transition-colors cursor-pointer disabled:opacity-60"
                        >
                            {cancelling ? 'Cancelling...' : 'Cancel Subscription'}
                        </button>
                    </div>
                ) : (
                    /* Subscribe Form */
                    <div className="border-t border-gray-100 pt-6">
                        <h3 className="text-base font-bold text-gray-900 mb-2">Start Your Subscription</h3>
                        <p className="text-sm font-medium text-gray-500 mb-6">
                            Enter your card details below. You will be charged <strong>${monthlyPrice}</strong> today and automatically every month.
                        </p>

                        {!publishableKey ? (
                            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm font-semibold text-yellow-700">
                                Stripe is not configured yet. Please ask the admin to add Stripe API keys in BuildSync Settings.
                            </div>
                        ) : (
                            <>
                                <div className="mb-6">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wide block mb-2">Card Details</label>
                                    <div
                                        ref={cardRef}
                                        className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-4 focus-within:border-[#CCA860] transition-colors"
                                    />
                                    <p className="text-xs font-medium text-gray-400 mt-2 flex items-center gap-1">
                                        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                                        Secured by Stripe. Your card details are never stored on our servers.
                                    </p>
                                </div>

                                <button
                                    onClick={handleSubscribe}
                                    disabled={subscribing || !stripeReady}
                                    className="w-full bg-[#CCA860] hover:bg-[#b89445] text-[#1c212d] h-[52px] rounded-xl font-bold text-sm shadow-sm transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
                                >
                                    <CreditCard className="h-5 w-5" />
                                    {subscribing ? 'Processing...' : `Subscribe — $${monthlyPrice}/month`}
                                </button>
                            </>
                        )}
                    </div>
                )}
            </div>

            {/* Billing History */}
            {subInfo?.billing_history?.length > 0 && (
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Billing History</h2>
                    <div className="space-y-3">
                        {subInfo.billing_history.map((item, i) => (
                            <div key={i} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                                <div>
                                    <p className="text-sm font-bold text-gray-900">Monthly Subscription</p>
                                    <p className="text-xs font-medium text-gray-500">{new Date(item.created_at).toLocaleDateString('en-US', {year:'numeric',month:'long',day:'numeric'})}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-bold text-gray-900">${parseFloat(item.amount).toFixed(2)}</p>
                                    <span className={`text-xs font-bold ${item.status === 'Paid' ? 'text-green-600' : 'text-yellow-600'}`}>{item.status}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* What's Included */}
            {!isActive && (
                <div className="bg-[#1c212d] rounded-3xl p-8 text-white">
                    <h2 className="text-xl font-bold mb-6">What's Included in BuildSync Pro</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {[
                            'Access to homeowner project leads',
                            'Profile listed in contractor directory',
                            'Receive project invitations from admin',
                            'Direct messaging with homeowners',
                            'Priority placement in search results',
                            'Analytics and performance insights',
                        ].map((item, i) => (
                            <div key={i} className="flex items-center gap-3 text-sm font-medium text-gray-300">
                                <CheckCircle2 className="h-4 w-4 text-[#CCA860] flex-shrink-0" />
                                {item}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
