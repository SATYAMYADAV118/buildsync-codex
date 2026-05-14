import React, { useState, useEffect, useRef } from 'react';
import { Check, Upload, ChevronDown, ArrowLeft, ArrowRight, AlertTriangle, AlertCircle } from 'lucide-react';

const HOMEOWNER_DASHBOARD_URL = window.buildsynData?.homeownerDashboardUrl || '';
const PRIVACY_POLICY_URL = window.buildsynData?.privacyPolicyUrl || '/privacy-policy/';
const TERMS_CONDITIONS_URL = window.buildsynData?.termsConditionsUrl || '/terms-and-conditions/';

export default function HomeownerRegistration() {
    const [step, setStep] = useState(1);
    const [settings, setSettings] = useState(null);
    const [outOfRegion, setOutOfRegion] = useState(false);

    const [formData, setFormData] = useState({
        zip: '',
        radius: '10 miles',
        projectType: '',
        size: '',
        timeline: '',
        description: '',
        image: '',
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        phone: '',
        terms: false
    });
    const [loading, setLoading]     = useState(false);
    const [error, setError]         = useState('');
    const [isLogin, setIsLogin]     = useState(false);
    const [loginData, setLoginData] = useState({ email: '', password: '' });
    const [loginError, setLoginError] = useState('');
    const fileInputRef = useRef(null);

    useEffect(() => {
        fetch('/wp-json/buildsyn/v1/settings')
            .then(res => res.json())
            .then(data => setSettings(data))
            .catch(err => console.error(err));
    }, []);

    const updateForm  = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));
    const updateLogin = (field, value) => setLoginData(prev => ({ ...prev, [field]: value }));
    const normalizeZip = (value) => String(value || '')
        .trim()
        .toUpperCase()
        .replace(/\s+/g, '')
        .replace(/[^A-Z0-9-]/g, '');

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
                window.location.href = HOMEOWNER_DASHBOARD_URL || window.location.href;
                if (!HOMEOWNER_DASHBOARD_URL) window.location.reload();
            } else {
                const err = await res.json();
                setLoginError(err.message || 'Invalid email or password.');
            }
        } catch (e) {
            setLoginError('An error occurred. Please try again.');
        }
        setLoading(false);
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => updateForm('image', ev.target.result);
        reader.readAsDataURL(file);
    };

    const handleLocationSubmit = () => {
        if (!settings) { nextStep(); return; }
        const zipStr = normalizeZip(formData.zip);
        const allowedZips = Array.isArray(settings.allowedZips)
            ? Array.from(new Set(
                settings.allowedZips
                    .flatMap((z) => String(z || '').split(/[\n,;|\t ]+/))
                    .map(normalizeZip)
                    .filter(Boolean)
            ))
            : [];
        if (settings.allowedZips && settings.allowedZips.length > 0) {
            if (!allowedZips.includes(zipStr)) { setOutOfRegion(true); return; }
        }
        setOutOfRegion(false);
        nextStep();
    };

    const handleSubmit = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await fetch('/wp-json/buildsyn/v1/homeowners/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                setStep(4);
            } else {
                const err = await res.json();
                setError(err.message || 'Failed to submit request. Please try again.');
            }
        } catch (e) {
            console.error(e);
            setError('An error occurred. Please try again.');
        }
        setLoading(false);
    };

    const nextStep = () => { setStep(s => s + 1); setError(''); };
    const prevStep = () => { setStep(s => s - 1); setOutOfRegion(false); setError(''); };

    const StepIndicator = ({ current }) => (
        <div className="flex items-center justify-center space-x-4 mb-10 w-full max-w-md mx-auto relative">
            <div className="absolute top-1/2 left-0 w-full h-[1px] bg-gray-200 -z-10 border-t border-dashed border-gray-300"></div>
            {[1, 2, 3].map((num) => (
                <div key={num} className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold z-10 transition-colors ${current === num ? 'bg-gray-800 text-white shadow-md' : current > num ? 'bg-gray-800 text-white' : 'bg-gray-200 text-gray-500'}`}>
                    {current > num ? <Check className="h-5 w-5" /> : num}
                </div>
            ))}
        </div>
    );

    return (
        <div className="min-h-screen bg-[#fafafa] font-sans text-gray-900 py-10 px-4 fade-in">
            <div className="max-w-[700px] w-full mx-auto">
                <div className="text-center mb-10">
                    {!isLogin && step < 4 && <StepIndicator current={step} />}
                    <h1 className="text-3xl font-bold tracking-tight mb-4">
                        {isLogin ? 'Homeowner Login' : 'Start Your Project'}
                    </h1>
                    <p className="text-gray-500 font-medium mb-6">
                        {isLogin ? 'Welcome back! Log in to view your project matches.' : 'Find verified contractors in your area that match your exact project needs.'}
                    </p>
                    {step < 4 && (
                        <div className="flex justify-center space-x-2">
                            <button onClick={() => { setIsLogin(false); setLoginError(''); }} className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${!isLogin ? 'bg-[#cca550] text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>New Project</button>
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

                    {/* ── Step 1: Location ── */}
                    {!isLogin && step === 1 && (
                        <div className="space-y-6 fade-in">
                            <div className="text-center mb-8">
                                <span className="bg-gray-100 text-gray-600 px-6 py-2 rounded-full text-sm font-bold">Step 01: Location</span>
                            </div>
                            {outOfRegion && (
                                <div className="bg-amber-50 text-amber-800 p-4 rounded-xl border border-amber-200 flex items-start mb-6">
                                    <AlertTriangle className="h-5 w-5 mr-3 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <h4 className="font-bold text-sm">Coming Soon!</h4>
                                        <p className="text-xs font-semibold mt-1">We are not yet active in your ZIP code. We'll let you know as soon as we launch in your area!</p>
                                    </div>
                                </div>
                            )}
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">ZIP Code</label>
                                    <input type="text" value={formData.zip} onChange={(e) => updateForm('zip', e.target.value)} placeholder="Enter your zip code" className="w-full bg-white border border-gray-200 text-gray-700 h-12 px-4 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550]" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Search Radius</label>
                                    <div className="relative">
                                        <select value={formData.radius} onChange={(e) => updateForm('radius', e.target.value)} className="w-full appearance-none bg-white border border-gray-200 text-gray-700 h-12 px-4 pr-10 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550]">
                                            <option>10 miles</option>
                                            <option>25 miles</option>
                                            <option>50 miles</option>
                                        </select>
                                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                                    </div>
                                </div>
                            </div>
                            <div className="pt-8 flex justify-center">
                                <button onClick={handleLocationSubmit} disabled={!formData.zip} className="bg-[#cca550] hover:bg-[#b89445] text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-sm transition-colors flex items-center cursor-pointer disabled:opacity-50">
                                    Continue to Project Details <ArrowRight className="ml-2 h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ── Step 2: Project Details ── */}
                    {!isLogin && step === 2 && (
                        <div className="space-y-6 fade-in">
                            <div className="text-center mb-8">
                                <span className="bg-gray-100 text-gray-600 px-6 py-2 rounded-full text-sm font-bold">Step 02: Project Details</span>
                            </div>
                            <div className="space-y-5">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Project Type</label>
                                    <div className="relative">
                                        <select value={formData.projectType} onChange={(e) => updateForm('projectType', e.target.value)} className="w-full appearance-none bg-white border border-gray-200 text-gray-700 h-12 px-4 pr-10 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550]">
                                            <option value="">Select project type</option>
                                            {settings?.projectTypes?.map(pt => (
                                                <option key={pt.id} value={pt.name} disabled={pt.status === 'coming_soon'}>
                                                    {pt.name} {pt.status === 'coming_soon' ? '(Coming Soon)' : ''}
                                                </option>
                                            ))}
                                            {!settings?.projectTypes && (
                                                <>
                                                    <option value="Roofing">Roofing</option>
                                                    <option value="Plumbing">Plumbing</option>
                                                    <option value="Electrical">Electrical</option>
                                                    <option value="Remodeling">Remodeling</option>
                                                </>
                                            )}
                                        </select>
                                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Project Size</label>
                                    <div className="relative">
                                        <select value={formData.size} onChange={(e) => updateForm('size', e.target.value)} className="w-full appearance-none bg-white border border-gray-200 text-gray-700 h-12 px-4 pr-10 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550]">
                                            <option value="">Select size</option>
                                            <option value="Small">Small (under $1,000)</option>
                                            <option value="Medium">Medium ($1,000 - $5,000)</option>
                                            <option value="Large">Large ($5,000+)</option>
                                        </select>
                                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Timeline</label>
                                    <div className="relative">
                                        <select value={formData.timeline} onChange={(e) => updateForm('timeline', e.target.value)} className="w-full appearance-none bg-white border border-gray-200 text-gray-700 h-12 px-4 pr-10 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550]">
                                            <option value="">Select timeline</option>
                                            <option value="ASAP">Immediately</option>
                                            <option value="1 month">Within 1 month</option>
                                            <option value="3 months">Within 3 months</option>
                                        </select>
                                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Project Description</label>
                                    <textarea value={formData.description} onChange={(e) => updateForm('description', e.target.value)} placeholder="Tell us more about your project..." className="w-full bg-white border border-gray-200 text-gray-700 py-3.5 px-4 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550] min-h-[120px]"></textarea>
                                </div>
                            </div>
                            <div className="pt-8 flex justify-between">
                                <button onClick={prevStep} className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-8 py-3.5 rounded-xl font-bold text-sm transition-colors flex items-center cursor-pointer">
                                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                                </button>
                                <button onClick={nextStep} disabled={!formData.projectType || !formData.size || !formData.timeline || !formData.description} className="bg-[#cca550] hover:bg-[#b89445] text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-sm transition-colors flex items-center cursor-pointer disabled:opacity-50">
                                    Continue to Contact Info <ArrowRight className="ml-2 h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ── Step 3: Contact Info & Media ── */}
                    {!isLogin && step === 3 && (
                        <div className="space-y-6 fade-in">
                            <div className="text-center mb-8">
                                <span className="bg-gray-100 text-gray-600 px-6 py-2 rounded-full text-sm font-bold">Step 03: Contact & Media</span>
                            </div>

                            <div className="flex justify-center mb-8">
                                <div>
                                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                                    <div
                                        onClick={() => fileInputRef.current.click()}
                                        className={`h-32 w-full max-w-[200px] mx-auto rounded-2xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer overflow-hidden relative group transition-colors ${formData.image ? 'border-[#cca550]' : 'border-gray-300 hover:border-[#cca550]'}`}
                                    >
                                        {formData.image ? (
                                            <>
                                                <img src={formData.image} className="w-full h-full object-cover" alt="Project Upload" />
                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                                    <span className="text-white text-xs font-bold uppercase">Change Image</span>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="text-[#cca550] flex flex-col items-center">
                                                <Upload className="h-6 w-6 mb-2" />
                                                <span className="text-xs font-bold uppercase tracking-wider text-center px-4">Upload Project Image</span>
                                            </div>
                                        )}
                                    </div>
                                    <p className="text-center text-[11px] text-gray-400 font-semibold mt-2">Optional: Add a photo of your project</p>
                                </div>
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
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Email</label>
                                    <input type="email" value={formData.email} onChange={(e) => updateForm('email', e.target.value)} placeholder="Your email" className="w-full bg-white border border-gray-200 text-gray-700 h-12 px-4 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550]" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Password</label>
                                    <input type="password" value={formData.password} onChange={(e) => updateForm('password', e.target.value)} placeholder="Create password" className="w-full bg-white border border-gray-200 text-gray-700 h-12 px-4 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550]" />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-xs font-bold text-gray-700 mb-2">Phone Number</label>
                                    <input type="tel" value={formData.phone} onChange={(e) => updateForm('phone', e.target.value)} placeholder="(XXX) XXX-XXXX" className="w-full bg-white border border-gray-200 text-gray-700 h-12 px-4 rounded-xl outline-none text-sm font-semibold focus:border-[#cca550]" />
                                </div>
                            </div>

                            <div className="pt-4 flex items-start space-x-3">
                                <input type="checkbox" checked={formData.terms} onChange={(e) => updateForm('terms', e.target.checked)} className="mt-1 h-4 w-4 text-[#cca550] focus:ring-[#cca550] border-gray-300 rounded" />
                                <label className="text-xs font-medium text-gray-500 leading-relaxed">
                                    I agree to the{' '}
                                    <a href={TERMS_CONDITIONS_URL} target="_blank" rel="noopener noreferrer" className="underline text-gray-700 hover:text-[#cca550]">Terms &amp; Conditions</a>
                                    {' '}and{' '}
                                    <a href={PRIVACY_POLICY_URL} target="_blank" rel="noopener noreferrer" className="underline text-gray-700 hover:text-[#cca550]">Privacy Policy</a>.
                                    {' '}I authorize this platform to share my lead details with matching contractors.
                                </label>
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
                                <button onClick={handleSubmit} disabled={!formData.firstName || !formData.email || !formData.password || !formData.phone || !formData.terms || loading} className="bg-[#cca550] hover:bg-[#b89445] text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-sm transition-colors flex items-center cursor-pointer disabled:opacity-50">
                                    {loading ? 'Submitting...' : 'Submit Request'} <ArrowRight className="ml-2 h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ── Step 4: Success ── */}
                    {step === 4 && (
                        <div className="space-y-6 text-center py-10 fade-in">
                            <div className="flex justify-center mb-6">
                                <div className="h-20 w-20 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-500">
                                    <Check className="h-10 w-10" strokeWidth={3} />
                                </div>
                            </div>
                            <h2 className="text-3xl font-bold text-gray-900 mb-4">Request Submitted</h2>
                            <p className="text-gray-500 font-medium mb-8">Thank you! Your project details have been received and we are finding the best pros for you.</p>
                            <div className="text-center mb-8">
                                <span className="bg-gray-100 text-gray-600 px-6 py-2 rounded-full text-sm font-bold">What happens next?</span>
                            </div>
                            <ul className="text-left max-w-sm mx-auto space-y-4 mb-10">
                                {['Our team reviews your request', 'We notify matching qualified contractors', 'Contractors view your project description & media', 'You receive quotes directly in your dashboard'].map((t, i) => (
                                    <li key={i} className="flex items-center text-sm font-semibold text-gray-700">
                                        <Check className="h-4 w-4 mr-3 text-emerald-500 flex-shrink-0 stroke-[3px]" />{t}
                                    </li>
                                ))}
                            </ul>
                            {HOMEOWNER_DASHBOARD_URL ? (
                                <a href={HOMEOWNER_DASHBOARD_URL} className="inline-flex items-center bg-[#cca550] hover:bg-[#b89445] text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-sm transition-colors max-w-sm mx-auto">
                                    View My Dashboard <ArrowRight className="ml-2 h-4 w-4" />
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
