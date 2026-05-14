import React, { useState } from 'react';
import {
    BarChart2,
    Files,
    MessageSquare,
    UserCircle,
    Settings,
    ChevronRight,
    ChevronLeft,
    CreditCard,
    Menu,
    X
} from 'lucide-react';
import NotificationBell from '../../components/NotificationBell';
import DashboardTab from './tabs/DashboardTab';
import ProjectsTab from './tabs/ProjectsTab';
import ReviewsTab from './tabs/ReviewsTab';
import ProfileTab from './tabs/ProfileTab';
import SettingsTab from './tabs/SettingsTab';
import BillingTab from './tabs/BillingTab';

export default function ContractorDashboard() {
    const [activeTab, setActiveTab] = useState('dashboards');
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [contractor, setContractor] = useState(null);

    const userId = window.buildsynData?.userId || '';

    React.useEffect(() => {
        if (!userId) return;
        fetch(`/wp-json/buildsyn/v1/contractors?user_id=${userId}`)
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data) && data.length > 0) {
                    setContractor(data[0]);
                }
            })
            .catch(err => console.error(err));
    }, [userId]);

    const mainNavigation = [
        { id: 'dashboards',  name: 'Dashboards',  icon: BarChart2 },
        { id: 'projects',    name: 'Projects',     icon: Files },
        { id: 'reviews',     name: 'Reviews',      icon: MessageSquare },
        { id: 'billing',     name: 'Billing',      icon: CreditCard },
    ];

    const bottomNavigation = [
        { id: 'profile',  name: 'Profile',  icon: UserCircle },
        { id: 'settings', name: 'Settings', icon: Settings },
    ];

    const handleNavClick = (id) => {
        setActiveTab(id);
        setMobileOpen(false);
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'dashboards':  return <DashboardTab onNavigate={setActiveTab} contractor={contractor} />;
            case 'projects':    return <ProjectsTab contractor={contractor} />;
            case 'reviews':     return <ReviewsTab contractor={contractor} />;
            case 'profile':     return <ProfileTab contractor={contractor} onUpdateContractor={(updated) => setContractor(updated)} />;
            case 'settings':    return <SettingsTab contractor={contractor} />;
            case 'billing':     return <BillingTab contractor={contractor} />;
            default:            return <DashboardTab onNavigate={setActiveTab} contractor={contractor} />;
        }
    };

    const NavItem = ({ item }) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
            <button
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center px-4 h-[52px] text-sm font-semibold rounded-lg transition-colors group cursor-pointer focus:outline-none ${isActive
                    ? 'bg-[#fcfaf5] text-[#CCA860] shadow-[inset_2px_0_0_#CCA860]'
                    : 'bg-transparent text-gray-800 hover:bg-gray-50 hover:text-gray-900'
                    }`}
            >
                <Icon className={`flex-shrink-0 h-[22px] w-[22px] ${isActive ? 'text-[#CCA860]' : 'text-gray-800'}`} />
                {(sidebarOpen || mobileOpen) && <span className="ml-4">{item.name}</span>}
            </button>
        );
    };

    return (
        <div className="flex bg-[#f8f9fa] font-sans text-gray-900 border border-gray-200 overflow-hidden fixed inset-0 z-[99999] shadow-2xl">

            {/* Mobile backdrop */}
            {mobileOpen && (
                <div
                    className="fixed inset-0 bg-black/40 z-20 lg:hidden"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={[
                'fixed inset-y-0 left-0 z-30',
                'lg:relative lg:inset-auto lg:z-20 lg:flex-shrink-0',
                'w-[280px]',
                sidebarOpen ? 'lg:w-[280px]' : 'lg:w-[80px]',
                'flex flex-col bg-white border-r border-gray-200',
                'shadow-[0_0_15px_rgba(0,0,0,0.03)] transition-all duration-300 h-full',
                mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
            ].join(' ')}>

                {/* Logo */}
                <div className="h-16 lg:h-20 flex items-center px-6 border-b border-gray-100 flex-shrink-0">
                    <div className="flex items-center space-x-3 flex-1">
                        <div className="flex-shrink-0">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-yellow-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>
                        </div>
                        {(sidebarOpen || mobileOpen) && (
                            <div className="flex flex-col">
                                <span className="text-xl font-semibold text-gray-900 tracking-tight leading-none">BuildSync</span>
                                <span className="text-[10px] font-semibold tracking-widest text-gray-700 uppercase mt-0.5">Verified Pros</span>
                            </div>
                        )}
                    </div>
                    <button
                        onClick={() => setMobileOpen(false)}
                        className="lg:hidden text-gray-500 hover:text-gray-900 p-1 cursor-pointer focus:outline-none"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Desktop collapse toggle */}
                <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="hidden lg:flex absolute -right-4 top-24 bg-white border border-gray-200 shadow-sm rounded-full p-1.5 text-gray-800 z-30 items-center justify-center h-8 w-8 cursor-pointer focus:outline-none"
                >
                    {sidebarOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </button>

                {/* Main Nav */}
                <nav className="flex-1 pt-6 px-4 space-y-1 overflow-y-auto">
                    {mainNavigation.map((item) => <NavItem key={item.id} item={item} />)}
                </nav>

                {/* Bottom Nav */}
                <div className="px-4 pb-8 space-y-1 border-t border-gray-100 pt-4">
                    {bottomNavigation.map((item) => <NavItem key={item.id} item={item} />)}
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-full overflow-hidden bg-white/50 relative z-10 min-w-0">
                {/* Top Header */}
                <header className="h-16 lg:h-20 flex items-center justify-between px-4 lg:px-8 bg-white border-b border-gray-100 flex-shrink-0">
                    {/* Mobile hamburger */}
                    <button
                        onClick={() => setMobileOpen(true)}
                        className="lg:hidden text-gray-700 hover:text-gray-900 p-1 cursor-pointer focus:outline-none"
                    >
                        <Menu className="h-6 w-6" />
                    </button>
                    <div className="hidden lg:block" />

                    <div className="flex items-center space-x-4 lg:space-x-6">
                        <NotificationBell userId={window.buildsynData?.userId} />
                        <div className="flex items-center space-x-2 lg:space-x-3 cursor-pointer" onClick={() => handleNavClick('profile')}>
                            {contractor?.avatar_url ? (
                                <img src={contractor.avatar_url} alt={contractor.name} className="h-8 w-8 lg:h-10 lg:w-10 rounded-full object-cover border border-gray-200" />
                            ) : (
                                <div className="h-8 w-8 lg:h-10 lg:w-10 rounded-full bg-[#CCA860]/10 flex items-center justify-center text-[#CCA860] font-bold text-sm border border-[#CCA860]/20">
                                    {(contractor?.name || 'C').charAt(0).toUpperCase()}
                                </div>
                            )}
                            <div className="hidden sm:block">
                                <p className="text-sm font-semibold text-gray-900 leading-tight">{contractor?.name || 'Loading...'}</p>
                                <p className="text-xs font-medium text-gray-500">{contractor?.trade || 'Contractor'}</p>
                            </div>
                            <ChevronRight className="hidden sm:block h-4 w-4 text-gray-400 ml-1 rotate-90" />
                        </div>
                    </div>
                </header>

                {/* Content */}
                <div className="flex-1 overflow-auto">
                    {renderContent()}
                </div>
            </main>
        </div>
    );
}
