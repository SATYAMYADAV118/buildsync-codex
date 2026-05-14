import React, { useState } from 'react';
import {
    BarChart2,
    Users,
    Settings,
    UserCircle,
    ChevronLeft,
    ChevronRight,
    ListFilter,
    CircleDollarSign,
    ThumbsUp,
    Menu,
    X
} from 'lucide-react';
import NotificationBell from '../../components/NotificationBell';
import AdminDashboardTab from './tabs/AdminDashboardTab';
import AdminLeadsTab from './tabs/AdminLeadsTab';
import AdminContractorsTab from './tabs/AdminContractorsTab';
import AdminPaymentsTab from './tabs/AdminPaymentsTab';
import AdminProfileTab from './tabs/AdminProfileTab';
import AdminSettingsTab from './tabs/AdminSettingsTab';

const PlaceholderTab = ({ title }) => (
    <div className="p-8"><h2 className="text-2xl font-semibold">{title}</h2></div>
);

export default function AdminDashboardLayout() {
    const [activeTab, setActiveTab] = useState('dashboards');
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [mobileOpen, setMobileOpen] = useState(false);
    const userData = window.buildsynData || {};
    const adminName = userData.displayName || userData.email || 'Admin';
    const adminAvatar = userData.avatarUrl || null;

    const mainNavigation = [
        { id: 'dashboards',  name: 'Dashboards',           icon: BarChart2 },
        { id: 'leads',       name: 'Home owner (Leads)',    icon: ListFilter },
        { id: 'contractors', name: 'Contractors',           icon: ThumbsUp },
        { id: 'payments',    name: 'Payments/Subscription', icon: CircleDollarSign },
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
            case 'dashboards':  return <AdminDashboardTab onNavigate={setActiveTab} />;
            case 'leads':       return <AdminLeadsTab />;
            case 'contractors': return <AdminContractorsTab onNavigate={setActiveTab} />;
            case 'payments':    return <AdminPaymentsTab />;
            case 'profile':     return <AdminProfileTab />;
            case 'settings':    return <AdminSettingsTab />;
            default: return <PlaceholderTab title={activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} />;
        }
    };

    const NavItem = ({ item, small = false }) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
            <button
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center px-4 h-[50px] ${small ? 'text-sm' : 'text-[15px]'} font-bold rounded-xl transition-all duration-200 group cursor-pointer focus:outline-none ${isActive
                    ? 'bg-[#CCA860]/10 text-[#CCA860]'
                    : 'bg-transparent text-gray-500 hover:bg-gray-50 hover:text-gray-900'
                    }`}
            >
                <Icon className={`flex-shrink-0 h-[22px] w-[22px] ${isActive ? 'text-[#CCA860]' : 'text-gray-400 group-hover:text-gray-700'}`} />
                {(sidebarOpen || mobileOpen) && (
                    <>
                        <span className="ml-4">{item.name}</span>
                        {isActive && <ChevronRight className="ml-auto h-4 w-4 text-[#CCA860]" />}
                    </>
                )}
            </button>
        );
    };

    return (
        <div className="flex bg-[#fcfaf9] font-sans text-gray-900 border border-gray-200 overflow-hidden fixed inset-0 z-[99999] shadow-2xl">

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
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-[#CCA860]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></svg>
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
                    className="hidden lg:flex absolute -right-4 top-24 bg-white border border-gray-200 shadow-sm rounded-full p-1.5 text-gray-800 hover:text-gray-900 z-30 items-center justify-center h-8 w-8 cursor-pointer focus:outline-none"
                >
                    {sidebarOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </button>

                <nav className="flex-1 px-4 mt-6 space-y-2 overflow-y-auto">
                    {mainNavigation.map((item) => <NavItem key={item.id} item={item} />)}
                </nav>

                <div className="px-4 pb-8 space-y-2 border-t border-gray-100 pt-6 mx-0">
                    {bottomNavigation.map((item) => <NavItem key={item.id} item={item} small />)}
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-full overflow-y-auto bg-white/50 relative z-10 min-w-0 overflow-x-hidden">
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
                        <button
                            onClick={() => handleNavClick('profile')}
                            className="flex items-center space-x-2 lg:space-x-3 text-left hover:bg-gray-50 p-1.5 rounded-lg transition-colors focus:outline-none"
                        >
                            {adminAvatar ? (
                                <img src={adminAvatar} alt="Profile" className="h-8 w-8 lg:h-10 lg:w-10 rounded-full object-cover border border-gray-200" />
                            ) : (
                                <div className="h-8 w-8 lg:h-10 lg:w-10 rounded-full bg-[#CCA860]/20 border border-gray-200 flex items-center justify-center text-[#CCA860] font-bold text-sm">
                                    {adminName.charAt(0).toUpperCase()}
                                </div>
                            )}
                            <div className="hidden sm:block">
                                <p className="text-sm font-bold text-gray-900 leading-none mb-1">{adminName}</p>
                                <p className="text-xs font-semibold text-gray-600 leading-none">Admin</p>
                            </div>
                        </button>
                    </div>
                </header>

                {/* Dynamic Content */}
                {renderContent()}
            </main>
        </div>
    );
}
