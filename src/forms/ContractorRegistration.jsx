import React, { useState, useRef, useEffect } from 'react';
import { Check, Upload, ChevronDown, ArrowLeft, ArrowRight, X, FileText, AlertCircle, CreditCard, Lock, CheckCircle2 } from 'lucide-react';

const CONTRACTOR_DASHBOARD_URL = window.buildsynData?.contractorDashboardUrl || '';
const PRIVACY_POLICY_URL = window.buildsynData?.privacyPolicyUrl || '/privacy-policy/';
const TERMS_CONDITIONS_URL = window.buildsynData?.termsConditionsUrl || '/terms-and-conditions/';

export default function ContractorRegistration() {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        companyName: '',
        trade: '',
        experience: '',
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        phone: '',
        rate: '',
        zip: '',
        about: '',
        logo: '',
        documents: [],
        services: [],
        badges: [],
        terms: false
    });
    const [loading, setLoading]           = useState(false);
    const [error, setError]               = useState('');
    const [isLogin, setIsLogin]           = useState(false);
    const [loginData, setLoginData]       = useState({ email: '', password: '' });
    const [loginError, setLoginError]     = useState('');
    const [contractorId, setContractorId] = useState(null);

    // Stripe state
    const [stripe, setStripe]           = useState(null);
    const [cardEl, setCardEl]           = useState(null);
    const [stripeReady, setStripeReady] = useState(false);
    const [subscribing, setSubscribing] = useState(false);
    const [subError, setSubError]       = useState('');
    const [serviceInput, setServiceInput] = useState('');
    const cardRef = useRef(null);

    const logoInputRef = useRef(null);
    const docsInputRef = useRef(null);

    const updateForm  = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));
    const updateLogin = (field, value) => setLoginData(prev => ({ ...prev, [field]: value }));

    // Load Stripe.js when reaching step 4
    useEffect(() => {
        if (step !== 4) return;
        const key = window.buildsynData?.stripePublishableKey;
        if (!key) return;
        if (window.Stripe) {
            setStripe(window.Stripe(key));
            setStripeReady(true);
            return;
        }
        const script = document.createElement('script');
        script.src = 'https://js.stripe.com/v3/';
        script.async = true;
        script.onload = () => {
            setStripe(window.Stripe(key));
            setStripeReady(true);
        };
        document.head.appendChild(script);
    }, [step]);

    // Mount Stripe Card Element when step 4 and stripe ready
    useEffect(() => {
        if (step !== 4 || !stripeReady || !stripe || !cardRef.current) return;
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
        return () => { try { card.unmount(); } catch (e) {} };
    }, [step, stripeReady, stripe]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setLoginError('');
        try {
            const res = await fetch('/wp-json/buildsyn/v1/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(loginData)
            });
            if (res.ok) {
                window.location.href = CONTRACTOR_DASHBOARD_URL || window.location.href;
                if (!CONTRACTOR_DASHBOARD_URL) window.location.reload();
            } else {
                const err = await res.json();
                setLoginError(err.message || 'Invalid email or password.');
            }
        } catch (e) {
            setLoginError('An error occurred. Please try again.');
        }
        setLoading(false);
    };

    const handleLogoChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => updateForm('logo', ev.target.result);
        reader.readAsDataURL(file);
    };

    const handleDocsChange = (e) => {
        const files = Array.from(e.target.files);
        if (!files.length) return;
        const newDocs = [...formData.documents];
        files.forEach(file => {
            const reader = new FileReader();
            reader.onload = (ev) => {
                newDocs.push({ name: file.name, data: ev.target.result });
                updateForm('documents', [...newDocs]);
            };
            reader.readAsDataURL(file);
        });
    };

    const removeDoc = (idx) => {
        updateForm('documents', formData.documents.filter((_, i) => i !== idx));
    };

    const addService = () => {
        const value = serviceInput.trim();
        if (!value) return;
        const exists = formData.services.some((s) => s.toLowerCase() === value.toLowerCase());
        if (exists) {
            setServiceInput('');
            return;
        }
        updateForm('services', [...formData.services, value]);
        setServiceInput('');
    };

    const removeService = (idx) => {
        updateForm('services', formData.services.filter((_, i) => i !== idx));
    };

    // Step 3 → Register → get contractor_id → go to payment step 4
    const handleSubmit = async () => {
        setLoading(true);
        setError('');
        try {
            const payload = {
                ...formData,
                documents: formData.documents.map(d => d.data),
                services: formData.services.length > 0 ? formData.services : [formData.trade],
                badges: ['Verified Pro', 'Licensed', 'Insured']
            };
            const res = await fetch('/wp-json/buildsyn/v1/contractors/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (res.ok && data.success) {
                setContractorId(data.contractor_id);
                setStep(4); // go to payment step
            } else {
                setError(data.message || 'Failed to register. Please try again.');
            }
        } catch (e) {
            console.error(e);
            setError('An error occurred. Please try again.');
        }
        setLoading(false);
    };

    // Step 4 → Pay → go to success step 5
    const handleSubscribe = async () => {
        if (!stripe || !cardEl || !contractorId) return;
        setSubscribing(true);
        setSubError('');
        try {
            // 1. Create SetupIntent
            const siRes  = await fetch('/wp-json/buildsyn/v1/stripe/setup-intent', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contractor_id: contractorId })
            });
            const siData = await siRes.json();
            if (siData.error) { setSubError(siData.error); setSubscribing(false); return; }

            // 2. Confirm card with Stripe.js
            const { setupIntent, error: stripeErr } = await stripe.confirmCardSetup(siData.client_secret, {
                payment_method: { card: cardEl }
            });
            if (stripeErr) { setSubError(stripeErr.message); setSubscribing(false); return; }

            // 3. Create subscription on backend
            const subRes  = await fetch('/wp-json/buildsyn/v1/stripe/subscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contractor_id:     contractorId,
                    payment_method_id: setupIntent.payment_method
                })
            });
            const subData = await subRes.json();
            if (subData.error) { setSubError(subData.error); setSubscribing(false); return; }

            setStep(5); // success
        } catch (e) {
            setSubError('Something went wrong. Please try again.');
        }
        setSubscribing(false);
    };

    const nextStep = () => { setStep(s => s + 1); setError(''); };
    const prevStep = () => { setStep(s => s - 1); setError(''); };

    const monthlyPrice = window.buildsynData?.stripeMonthlyPrice || 160;
    const publishableKey = window.buildsynData?.stripePublishableKey;

    const StepIndicator = ({ current }) => (
        <div className="flex items-center justify-center space-x-3 mb-10 w-full max-w-sm mx-auto relative">
            <div className="absolute top-1/2 left-0 w-full h-[1px] bg-gray-200 -z-10 border-t border-dashed border-gray-300"></div>
            {[1, 2, 3, 4].map((num) => (
                <div key={num} className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold z-10 transition-colors ${current === num ? 'bg-gray-800 text-white shadow-md' : current > num ? 'bg-[#cca550] text-white' : 'bg-gray-200 text-gray-500'}`}>
                    {current > num ? <Check className="h-5 w-5" /> : num}
                </div>
            ))}
        </div>
    );

    return (
        <div className="min-h-screen bg-[#fafafa] font-sans text-gray-900 py-10 px-4 fade-in">
            <div className="max-w-[700px] w-full mx-auto">
                <div className="text-center mb-10">
                    {!isLogin && step < 5 && step < 4 && <StepIndicator current={step} />}
                    {!isLogin && step === 4 && <StepIndicator current={step} />}
                    <h1 className="text-3xl font-bold tracking-tight mb-4">
                        {isLogin ? 'Contractor Login' : step === 4 ? 'Activate Your Account' : 'Contractor Registration'}
                    </h1>
                    <p className="text-gray-500 font-medium mb-6">
                        {isLogin
                            ? 'Welcome back! Log in to view your leads.'
                            : step === 4
                                ? 'One last step — set up your monthly subscription to start receiving leads.'
                                : 'Join our verified network of professionals and start receiving quality leads.'}
                    </p>
                    {step < 4 && (
                        <div className="flex justify-center space-x-2">
                            <button onClick={() => { setIsLogin(false); setLoginError(''); }} className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${!isLogin ? 'bg-[#cca550] text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>Register</button>
                            <button onClick={() => { setIsLogin(true); setError(''); }} className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${isLogin ? 'bg-[#cca550] text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>Login</button>
                        </div>
                    )}
                </div>

                <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-sm border border-gray-100 relative">

                    {/* ── Login View ── */}
                    {isLogin && (
                        <form onSubmit={handleLogin} className="space-y-6 fade-in max-w-sm mx-auto">
                            {loginError && (
                                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-semibold">
                                    <AlertCircle className="h-4 w-4 flex-shrink-0" />{loginError}
                                </div>
                            )}
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-2">Email Address</label>
                                <input type="email" required value={loginData.email} onChange={(e) => updateLogin('email', e.target.value)} placeholder="Your email" className="w-full bg-white border border-gray-200 text-gray-700 h-12 px-4 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550]" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-2">Password</label>
                                <input type="password" required value={loginData.password} onChange={(e) => updateLogin('password', e.target.value)} placeholder="Your password" className="w-full bg-white border border-gray-200 text-gray-700 h-12 px-4 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550]" />
                            </div>
                            <button type="submit" disabled={loading} className="w-full bg-[#cca550] hover:bg-[#b89445] text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-sm transition-colors flex items-center justify-center cursor-pointer disabled:opacity-50">
                                {loading ? 'Logging in...' : 'Log In'} <ArrowRight className="ml-2 h-4 w-4" />
                            </button>
                            <p className="text-center">
                                <a href="/wp-login.php?action=lostpassword" className="text-sm font-semibold text-gray-500 hover:text-[#cca550] transition-colors underline underline-offset-2">
                                    Forgot your password?
                                </a>
                            </p>
                        </form>
                    )}

                    {/* ── Step 1: Business Details ── */}
                    {!isLogin && step === 1 && (
                        <div className="space-y-6 fade-in">
                            <div className="text-center mb-8">
                                <span className="bg-gray-100 text-gray-600 px-6 py-2 rounded-full text-sm font-bold">Step 01: Business Details</span>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Company Name</label>
                                    <input type="text" value={formData.companyName} onChange={(e) => updateForm('companyName', e.target.value)} placeholder="Enter company name" className="w-full bg-white border border-gray-200 text-gray-700 h-12 px-4 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550]" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Trade / Specialty</label>
                                    <div className="relative">
                                        <select value={formData.trade} onChange={(e) => updateForm('trade', e.target.value)} className="w-full appearance-none bg-white border border-gray-200 text-gray-700 h-12 px-4 pr-10 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550]">
                                            <option value="">Select Primary Trade</option>
                                            <option value="Roofing">Roofing</option>
                                            <option value="Plumbing">Plumbing</option>
                                            <option value="Electrical">Electrical</option>
                                            <option value="Remodeling">Remodeling</option>
                                            <option value="HVAC">HVAC</option>
                                            <option value="Carpentry">Carpentry</option>
                                            <option value="General Contracting">General Contracting</option>
                                        </select>
                                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Years of Experience</label>
                                    <input type="number" value={formData.experience} onChange={(e) => updateForm('experience', e.target.value)} placeholder="e.g. 5" className="w-full bg-white border border-gray-200 text-gray-700 h-12 px-4 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550]" />
                                </div>
                            </div>
                            <div className="pt-8 flex justify-center">
                                <button onClick={nextStep} disabled={!formData.companyName || !formData.trade || !formData.experience} className="bg-[#cca550] hover:bg-[#b89445] text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-sm transition-colors flex items-center justify-center cursor-pointer disabled:opacity-50">
                                    Continue <ArrowRight className="ml-2 h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ── Step 2: Contact Info ── */}
                    {!isLogin && step === 2 && (
                        <div className="space-y-6 fade-in">
                            <div className="text-center mb-8">
                                <span className="bg-gray-100 text-gray-600 px-6 py-2 rounded-full text-sm font-bold">Step 02: Contact Information</span>
                            </div>
                            <div className="grid grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">First Name</label>
                                    <input type="text" value={formData.firstName} onChange={(e) => updateForm('firstName', e.target.value)} placeholder="First name" className="w-full bg-white border border-gray-200 text-gray-700 h-12 px-4 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550]" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Last Name</label>
                                    <input type="text" value={formData.lastName} onChange={(e) => updateForm('lastName', e.target.value)} placeholder="Last name" className="w-full bg-white border border-gray-200 text-gray-700 h-12 px-4 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550]" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Email Address</label>
                                    <input type="email" value={formData.email} onChange={(e) => updateForm('email', e.target.value)} placeholder="Your email" className="w-full bg-white border border-gray-200 text-gray-700 h-12 px-4 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550]" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Password</label>
                                    <input type="password" value={formData.password} onChange={(e) => updateForm('password', e.target.value)} placeholder="Create a password" className="w-full bg-white border border-gray-200 text-gray-700 h-12 px-4 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550]" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Phone Number</label>
                                    <input type="tel" value={formData.phone} onChange={(e) => updateForm('phone', e.target.value)} placeholder="(XXX) XXX-XXXX" className="w-full bg-white border border-gray-200 text-gray-700 h-12 px-4 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550]" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Zip Code</label>
                                    <input type="text" value={formData.zip} onChange={(e) => updateForm('zip', e.target.value)} placeholder="Service area zip" className="w-full bg-white border border-gray-200 text-gray-700 h-12 px-4 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550]" />
                                </div>
                            </div>
                            <div className="pt-2 flex items-start space-x-3">
                                <input type="checkbox" checked={formData.terms} onChange={(e) => updateForm('terms', e.target.checked)} className="mt-1 h-4 w-4 text-[#cca550] focus:ring-[#cca550] border-gray-300 rounded" />
                                <label className="text-xs font-medium text-gray-500 leading-relaxed">
                                    I certify that the information provided is accurate and agree to the{' '}
                                    <a href={TERMS_CONDITIONS_URL} target="_blank" rel="noopener noreferrer" className="underline text-gray-700 hover:text-[#cca550]">Terms &amp; Conditions</a>
                                    {' '}and{' '}
                                    <a href={PRIVACY_POLICY_URL} target="_blank" rel="noopener noreferrer" className="underline text-gray-700 hover:text-[#cca550]">Privacy Policy</a>.
                                    {' '}I also agree to BuildSync's contractor verification process.
                                </label>
                            </div>
                            <div className="pt-8 flex justify-between">
                                <button onClick={prevStep} className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-8 py-3.5 rounded-xl font-bold text-sm transition-colors flex items-center cursor-pointer">
                                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                                </button>
                                <button onClick={nextStep} disabled={!formData.firstName || !formData.email || !formData.password || !formData.phone || !formData.zip || !formData.terms} className="bg-[#cca550] hover:bg-[#b89445] text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-sm transition-colors flex items-center cursor-pointer disabled:opacity-50">
                                    Continue <ArrowRight className="ml-2 h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ── Step 3: Profile Setup ── */}
                    {!isLogin && step === 3 && (
                        <div className="space-y-6 fade-in">
                            <div className="text-center mb-8">
                                <span className="bg-gray-100 text-gray-600 px-6 py-2 rounded-full text-sm font-bold">Step 03: Profile Setup</span>
                            </div>

                            {/* Logo upload */}
                            <div className="flex justify-center mb-8">
                                <div>
                                    <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={handleLogoChange} />
                                    <div
                                        onClick={() => logoInputRef.current.click()}
                                        className={`h-28 w-28 rounded-full border-2 border-dashed flex flex-col items-center justify-center cursor-pointer overflow-hidden relative group transition-colors ${formData.logo ? 'border-[#cca550]' : 'border-gray-300 hover:border-[#cca550]'}`}
                                    >
                                        {formData.logo ? (
                                            <>
                                                <img src={formData.logo} className="w-full h-full object-cover" alt="Business Logo" />
                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                                    <span className="text-white text-[10px] font-bold uppercase text-center">Change</span>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="text-[#cca550] flex flex-col items-center bg-yellow-50/30 w-full h-full justify-center">
                                                <Upload className="h-6 w-6 mb-2" />
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-center px-2">Upload Logo</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-5">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Hourly Rate / Pricing Benchmark</label>
                                    <input type="text" value={formData.rate} onChange={(e) => updateForm('rate', e.target.value)} placeholder="e.g. $55/hr or By Project" className="w-full bg-white border border-gray-200 text-gray-700 h-12 px-4 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550]" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">About Your Business</label>
                                    <textarea value={formData.about} onChange={(e) => updateForm('about', e.target.value)} placeholder="Describe your services, experience, and what makes you unique..." className="w-full bg-white border border-gray-200 text-gray-700 py-3.5 px-4 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550] min-h-[120px]"></textarea>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Services Offered</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={serviceInput}
                                            onChange={(e) => setServiceInput(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    addService();
                                                }
                                            }}
                                            placeholder="Type a service and press Enter"
                                            className="flex-1 bg-white border border-gray-200 text-gray-700 h-12 px-4 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550]"
                                        />
                                        <button
                                            type="button"
                                            onClick={addService}
                                            className="bg-[#cca550] hover:bg-[#b89445] text-white px-4 rounded-xl font-bold text-sm transition-colors"
                                        >
                                            Add
                                        </button>
                                    </div>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {formData.services.map((service, idx) => (
                                            <span key={`${service}-${idx}`} className="inline-flex items-center gap-2 bg-gray-100 text-gray-800 px-3 py-1.5 rounded-full text-xs font-semibold">
                                                {service}
                                                <button
                                                    type="button"
                                                    onClick={() => removeService(idx)}
                                                    className="text-gray-500 hover:text-red-500"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Upload Verification Documents</label>
                                    <input type="file" ref={docsInputRef} className="hidden" multiple accept="image/*,application/pdf,.doc,.docx,.rtf,.txt,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/rtf,text/plain" onChange={handleDocsChange} />
                                    <div
                                        onClick={() => docsInputRef.current.click()}
                                        className="w-full border-2 border-dashed border-gray-300 rounded-xl p-6 flex flex-col items-center justify-center text-gray-500 hover:bg-gray-50 hover:border-[#cca550] transition-colors cursor-pointer"
                                    >
                                        <Upload className="h-6 w-6 mb-2 text-[#cca550]" />
                                        <span className="text-sm font-semibold">Click to upload Licenses &amp; Insurance Docs</span>
                                        <span className="text-xs mt-1 text-gray-400">PDF, DOC, DOCX, TXT, JPG, PNG — multiple files allowed</span>
                                    </div>
                                    {formData.documents.length > 0 && (
                                        <ul className="mt-3 space-y-2">
                                            {formData.documents.map((doc, idx) => (
                                                <li key={idx} className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5">
                                                    <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 truncate">
                                                        <FileText className="h-4 w-4 text-[#cca550] flex-shrink-0" />
                                                        <span className="truncate">{doc.name}</span>
                                                    </div>
                                                    <button type="button" onClick={(e) => { e.stopPropagation(); removeDoc(idx); }} className="ml-3 text-gray-400 hover:text-red-500 transition-colors flex-shrink-0">
                                                        <X className="h-4 w-4" />
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </div>

                            {error && (
                                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-semibold">
                                    <AlertCircle className="h-4 w-4 flex-shrink-0" />{error}
                                </div>
                            )}

                            <div className="pt-4 flex justify-between">
                                <button onClick={prevStep} className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-8 py-3.5 rounded-xl font-bold text-sm transition-colors flex items-center cursor-pointer">
                                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                                </button>
                                <button onClick={handleSubmit} disabled={!formData.about || loading} className="bg-[#cca550] hover:bg-[#b89445] text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-sm transition-colors flex items-center cursor-pointer disabled:opacity-50">
                                    {loading ? 'Saving...' : 'Continue to Payment'} <ArrowRight className="ml-2 h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ── Step 4: Payment / Subscription ── */}
                    {!isLogin && step === 4 && (
                        <div className="space-y-6 fade-in">
                            <div className="text-center mb-6">
                                <span className="bg-gray-100 text-gray-600 px-6 py-2 rounded-full text-sm font-bold">Step 04: Activate Subscription</span>
                            </div>

                            {/* Plan summary */}
                            <div className="bg-[#1c212d] rounded-2xl p-6 text-white flex items-center justify-between mb-2">
                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-1">BuildSync Pro Plan</p>
                                    <p className="text-lg font-bold">Monthly Subscription</p>
                                    <p className="text-sm font-medium text-gray-400 mt-1">Access leads · Profile listing · Priority placement</p>
                                </div>
                                <div className="text-right flex-shrink-0 ml-6">
                                    <p className="text-3xl font-bold text-[#CCA860]">${monthlyPrice}</p>
                                    <p className="text-xs font-semibold text-gray-400">per month</p>
                                </div>
                            </div>

                            {/* What's included */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
                                {[
                                    'Access to homeowner project leads',
                                    'Profile in contractor directory',
                                    'Receive project recommendations',
                                    'Auto-renews monthly — cancel anytime',
                                ].map((item, i) => (
                                    <div key={i} className="flex items-center gap-2 text-sm font-medium text-gray-600">
                                        <CheckCircle2 className="h-4 w-4 text-[#CCA860] flex-shrink-0" />
                                        {item}
                                    </div>
                                ))}
                            </div>

                            {/* Card input */}
                            {!publishableKey ? (
                                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm font-semibold text-yellow-700">
                                    Payment is not yet configured. Please contact the admin.
                                </div>
                            ) : (
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Card Details</label>
                                    <div
                                        ref={cardRef}
                                        className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-4 focus-within:border-[#CCA860] transition-colors min-h-[52px]"
                                    />
                                    <p className="text-xs font-medium text-gray-400 mt-2 flex items-center gap-1">
                                        <Lock className="h-3.5 w-3.5" />
                                        Secured by Stripe. Your card is never stored on our servers.
                                    </p>
                                </div>
                            )}

                            {subError && (
                                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-semibold">
                                    <AlertCircle className="h-4 w-4 flex-shrink-0" />{subError}
                                </div>
                            )}

                            <button
                                onClick={handleSubscribe}
                                disabled={subscribing || !stripeReady || !publishableKey}
                                className="w-full bg-[#cca550] hover:bg-[#b89445] text-[#1c212d] h-[52px] rounded-xl font-bold text-sm shadow-sm transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                <CreditCard className="h-5 w-5" />
                                {subscribing ? 'Processing payment...' : `Subscribe & Activate — $${monthlyPrice}/month`}
                            </button>

                            <div className="text-center">
                                <button
                                    onClick={() => setStep(5)}
                                    className="text-xs font-semibold text-gray-400 hover:text-gray-600 transition-colors cursor-pointer underline underline-offset-2"
                                >
                                    Set up billing later from my dashboard
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ── Step 5: Success ── */}
                    {step === 5 && (
                        <div className="space-y-6 text-center py-10 fade-in">
                            <div className="flex justify-center mb-6">
                                <div className="h-20 w-20 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-500">
                                    <Check className="h-10 w-10" strokeWidth={3} />
                                </div>
                            </div>
                            <h2 className="text-3xl font-bold text-gray-900 mb-4">
                                {contractorId && step === 5 ? "You're All Set!" : "Registration Submitted!"}
                            </h2>
                            <p className="text-gray-500 font-medium mb-8">
                                Thank you for joining BuildSync. Your application is now in review and subscription is active.
                            </p>
                            <div className="text-center mb-8">
                                <span className="bg-gray-100 text-gray-600 px-6 py-2 rounded-full text-sm font-bold">What happens next?</span>
                            </div>
                            <ul className="text-left max-w-sm mx-auto space-y-4 mb-10">
                                {[
                                    'Our team reviews your credentials',
                                    'Your account gets approved (usually 24h)',
                                    'Profile goes live to homeowners',
                                    'Start getting leads matched to your trade'
                                ].map((t, i) => (
                                    <li key={i} className="flex items-center text-sm font-semibold text-gray-700">
                                        <Check className="h-4 w-4 mr-3 text-emerald-500 flex-shrink-0 stroke-[3px]" />{t}
                                    </li>
                                ))}
                            </ul>
                            {CONTRACTOR_DASHBOARD_URL ? (
                                <a href={CONTRACTOR_DASHBOARD_URL} className="inline-flex items-center bg-[#cca550] hover:bg-[#b89445] text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-sm transition-colors max-w-sm mx-auto">
                                    View Contractor Dashboard <ArrowRight className="ml-2 h-4 w-4" />
                                </a>
                            ) : (
                                <button onClick={() => window.location.reload()} className="inline-flex items-center bg-[#cca550] hover:bg-[#b89445] text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-sm transition-colors max-w-sm mx-auto">
                                    Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
