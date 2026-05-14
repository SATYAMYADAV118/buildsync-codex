import React, { useState, useEffect, useCallback } from 'react';
import {
    CreditCard, TrendingUp, CheckCircle2, AlertCircle,
    XCircle, RefreshCw, ChevronDown, ChevronUp
} from 'lucide-react';

const BASE = '/wp-json/buildsyn/v1';

const STATUS_CONFIG = {
    active:    { label: 'Active',    bg: 'bg-green-100',  text: 'text-green-700',  dot: 'bg-green-500' },
    past_due:  { label: 'Past Due',  bg: 'bg-yellow-100', text: 'text-yellow-700', dot: 'bg-yellow-500' },
    inactive:  { label: 'Inactive',  bg: 'bg-gray-100',   text: 'text-gray-500',   dot: 'bg-gray-400' },
    cancelled: { label: 'Cancelled', bg: 'bg-red-100',    text: 'text-red-600',    dot: 'bg-red-500' },
};

function StatusBadge({ status }) {
    const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.inactive;
    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${cfg.bg} ${cfg.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
            {cfg.label}
        </span>
    );
}

function fmt(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return isNaN(d) ? '—' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function fmtMoney(val) {
    if (!val && val !== 0) return '—';
    return '$' + parseFloat(val).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function AdminPaymentsTab() {
    const [data, setData]         = useState(null);
    const [loading, setLoading]   = useState(true);
    const [error, setError]       = useState('');
    const [view, setView]         = useState('subscriptions'); // 'subscriptions' | 'history'
    const [expandedId, setExpId]  = useState(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch(`${BASE}/subscriptions/overview`);
            if (!res.ok) throw new Error('Failed to load');
            setData(await res.json());
        } catch (e) {
            setError('Could not load subscription data.');
        }
        setLoading(false);
    }, []);

    useEffect(() => { load(); }, [load]);

    if (loading) return (
        <div className="p-8 flex items-center justify-center h-64 text-gray-400 font-semibold">
            Loading subscriptions...
        </div>
    );

    if (error) return (
        <div className="p-8 text-red-500 font-semibold">{error}</div>
    );

    const { stats, contractors, history } = data;

    const statCards = [
        {
            label: 'Active Subscribers',
            value: stats.total_active,
            icon: CheckCircle2,
            color: 'text-green-600',
            bg: 'bg-green-50',
            border: 'border-green-200',
        },
        {
            label: 'Past Due',
            value: stats.total_past_due,
            icon: AlertCircle,
            color: 'text-yellow-600',
            bg: 'bg-yellow-50',
            border: 'border-yellow-200',
        },
        {
            label: 'Inactive / Cancelled',
            value: stats.total_inactive,
            icon: XCircle,
            color: 'text-gray-400',
            bg: 'bg-gray-50',
            border: 'border-gray-200',
        },
        {
            label: 'Revenue This Month',
            value: fmtMoney(stats.revenue_this_month),
            icon: CreditCard,
            color: 'text-[#CCA860]',
            bg: 'bg-[#CCA860]/5',
            border: 'border-[#CCA860]/20',
        },
        {
            label: 'All-Time Revenue',
            value: fmtMoney(stats.revenue_all_time),
            icon: TrendingUp,
            color: 'text-blue-600',
            bg: 'bg-blue-50',
            border: 'border-blue-200',
        },
    ];

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto space-y-6 lg:space-y-8 pb-20 fade-in">

            {/* Header */}
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-[#1c212d] tracking-tight">Payments &amp; Subscriptions</h1>
                <button
                    onClick={load}
                    className="flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-gray-800 bg-white border border-gray-200 rounded-lg px-3 py-2 cursor-pointer"
                >
                    <RefreshCw className="h-4 w-4" /> Refresh
                </button>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {statCards.map((s, i) => {
                    const Icon = s.icon;
                    return (
                        <div key={i} className={`rounded-2xl border p-5 ${s.bg} ${s.border} flex flex-col gap-2`}>
                            <Icon className={`h-6 w-6 ${s.color}`} />
                            <div className={`text-2xl font-bold ${s.color}`}>{s.value}</div>
                            <div className="text-xs font-semibold text-gray-500">{s.label}</div>
                        </div>
                    );
                })}
            </div>

            {/* View Tabs */}
            <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
                {[
                    { id: 'subscriptions', label: 'Contractor Subscriptions' },
                    { id: 'history',       label: 'Payment History' },
                ].map(t => (
                    <button
                        key={t.id}
                        onClick={() => setView(t.id)}
                        className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                            view === t.id
                                ? 'bg-white text-[#1c212d] shadow-sm'
                                : 'text-gray-500 hover:text-gray-800'
                        }`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {/* Contractor Subscriptions Table */}
            {view === 'subscriptions' && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    {/* Column headers */}
                    <div className="grid grid-cols-12 px-6 py-3 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase tracking-wide">
                        <div className="col-span-3">Contractor</div>
                        <div className="col-span-2">Trade</div>
                        <div className="col-span-2">Status</div>
                        <div className="col-span-2">Last Payment</div>
                        <div className="col-span-2">Next Billing</div>
                        <div className="col-span-1"></div>
                    </div>

                    {contractors.length === 0 ? (
                        <div className="px-6 py-12 text-center text-gray-400 text-sm font-semibold">
                            No contractors yet.
                        </div>
                    ) : (
                        contractors.map((c, idx) => {
                            const isExpanded = expandedId === c.id;
                            return (
                                <div key={c.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-[#fafafa]'}>
                                    <div className="grid grid-cols-12 px-6 py-4 items-center">
                                        <div className="col-span-3">
                                            <div className="font-bold text-[#1c212d] text-sm">{c.name}</div>
                                            <div className="text-xs text-gray-400 mt-0.5">{c.company}</div>
                                        </div>
                                        <div className="col-span-2 text-sm text-gray-600">{c.trade || '—'}</div>
                                        <div className="col-span-2">
                                            <StatusBadge status={c.subscription_status} />
                                        </div>
                                        <div className="col-span-2 text-sm">
                                            {c.last_payment_date ? (
                                                <div>
                                                    <div className="font-semibold text-[#1c212d]">{fmtMoney(c.last_amount)}</div>
                                                    <div className={`text-xs mt-0.5 ${c.last_payment_status === 'Paid' ? 'text-green-600' : c.last_payment_status === 'Failed' ? 'text-red-500' : 'text-gray-400'}`}>
                                                        {c.last_payment_status === 'Paid' ? '✓ Paid' : c.last_payment_status === 'Failed' ? '✗ Failed' : c.last_payment_status || '—'}
                                                        {' · '}{fmt(c.last_payment_date)}
                                                    </div>
                                                </div>
                                            ) : (
                                                <span className="text-gray-300">No payments</span>
                                            )}
                                        </div>
                                        <div className="col-span-2 text-sm text-gray-600 font-semibold">
                                            {fmt(c.subscription_current_period_end || c.next_billing_date)}
                                        </div>
                                        <div className="col-span-1 flex justify-end">
                                            {c.stripe_subscription_id && (
                                                <button
                                                    onClick={() => setExpId(isExpanded ? null : c.id)}
                                                    className="text-gray-400 hover:text-gray-700 cursor-pointer"
                                                    title="Toggle details"
                                                >
                                                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Expanded detail row */}
                                    {isExpanded && (
                                        <div className="px-6 pb-4 border-t border-dashed border-gray-100 bg-gray-50 text-xs text-gray-500 flex flex-col gap-1 pt-3">
                                            <div><span className="font-semibold text-gray-700">Stripe Subscription ID:</span> <span className="font-mono">{c.stripe_subscription_id}</span></div>
                                            {c.subscription_current_period_end && (
                                                <div><span className="font-semibold text-gray-700">Current Period Ends:</span> {fmt(c.subscription_current_period_end)}</div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            )}

            {/* Payment History Table */}
            {view === 'history' && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                    <div className="grid grid-cols-12 px-6 py-3 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase tracking-wide">
                        <div className="col-span-1">#</div>
                        <div className="col-span-3">Contractor</div>
                        <div className="col-span-2">Amount</div>
                        <div className="col-span-2">Status</div>
                        <div className="col-span-2">Date Charged</div>
                        <div className="col-span-2">Next Payment</div>
                    </div>

                    {history.length === 0 ? (
                        <div className="px-6 py-12 text-center text-gray-400 text-sm font-semibold">
                            No payment records yet. They will appear here once Stripe auto-debits or a contractor subscribes.
                        </div>
                    ) : (
                        history.map((p, idx) => (
                            <div key={p.id} className={`grid grid-cols-12 px-6 py-3.5 items-center text-sm ${idx % 2 === 0 ? 'bg-white' : 'bg-[#fafafa]'}`}>
                                <div className="col-span-1 text-gray-300 text-xs font-mono">{p.id}</div>
                                <div className="col-span-3">
                                    <div className="font-bold text-[#1c212d]">{p.contractor_name}</div>
                                    <div className="text-xs text-gray-400">{p.company}</div>
                                </div>
                                <div className="col-span-2 font-bold text-[#1c212d]">{fmtMoney(p.amount)}</div>
                                <div className="col-span-2">
                                    {p.status === 'Paid' ? (
                                        <span className="inline-flex items-center gap-1 text-green-600 font-semibold">
                                            <CheckCircle2 className="h-4 w-4" /> Paid
                                        </span>
                                    ) : p.status === 'Failed' ? (
                                        <span className="inline-flex items-center gap-1 text-red-500 font-semibold">
                                            <XCircle className="h-4 w-4" /> Failed
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 text-yellow-600 font-semibold">
                                            <AlertCircle className="h-4 w-4" /> {p.status}
                                        </span>
                                    )}
                                </div>
                                <div className="col-span-2 text-gray-600">{fmt(p.created_at)}</div>
                                <div className="col-span-2 text-gray-600">{fmt(p.next_payment_date)}</div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
