import React from 'react'
import ReactDOM from 'react-dom/client'
import ContractorDashboard from './contractor/components/DashboardLayout'
import OwnerDashboardLayout from './owner/components/OwnerDashboardLayout'
import AdminDashboardLayout from './admin/components/AdminDashboardLayout'
import './index.css'

const applyFeaturedCardsVisibility = () => {
    const enabled = !!window.buildsynData?.featuredCardsEnabled;
    const dynamicContainer = document.getElementById('dynamic-cards');
    const staticContainer = document.getElementById('static-cards');
    const featuredRoot = document.getElementById('buildsyn-featured-contractors-root');

    if (dynamicContainer) dynamicContainer.style.display = enabled ? '' : 'none';
    if (staticContainer) staticContainer.style.display = enabled ? 'none' : '';
    if (featuredRoot) featuredRoot.style.display = enabled ? '' : 'none';
};

applyFeaturedCardsVisibility();
if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', applyFeaturedCardsVisibility);
}

// Mount Contractor Dashboard if the element exists
const contractorRoot = document.getElementById('buildsyn-contractor-dashboard-root')
if (contractorRoot) {
    ReactDOM.createRoot(contractorRoot).render(
        <React.StrictMode>
            <ContractorDashboard />
        </React.StrictMode>,
    )
}

const homeownerRoot = document.getElementById('buildsyn-homeowner-dashboard-root')
if (homeownerRoot) {
    ReactDOM.createRoot(homeownerRoot).render(
        <React.StrictMode>
            <OwnerDashboardLayout />
        </React.StrictMode>,
    )
}

const adminRoot = document.getElementById('buildsyn-admin-dashboard-root')
if (adminRoot) {
    ReactDOM.createRoot(adminRoot).render(
        <React.StrictMode>
            <AdminDashboardLayout />
        </React.StrictMode>,
    )
}

const homeownerRegistrationRoot = document.getElementById('buildsyn-homeowner-registration-root')
if (homeownerRegistrationRoot) {
    if (window.buildsynData?.isLoggedIn) {
        ReactDOM.createRoot(homeownerRegistrationRoot).render(
            <React.StrictMode>
                <OwnerDashboardLayout />
            </React.StrictMode>,
        )
    } else {
        import('./forms/HomeownerRegistration').then(module => {
            const HomeownerRegistration = module.default
            ReactDOM.createRoot(homeownerRegistrationRoot).render(
                <React.StrictMode>
                    <HomeownerRegistration />
                </React.StrictMode>,
            )
        })
    }
}

const contractorRegistrationRoot = document.getElementById('buildsyn-contractor-registration-root')
if (contractorRegistrationRoot) {
    if (window.buildsynData?.isLoggedIn) {
        ReactDOM.createRoot(contractorRegistrationRoot).render(
            <React.StrictMode>
                <ContractorDashboard />
            </React.StrictMode>,
        )
    } else {
        import('./forms/ContractorRegistration').then(module => {
            const ContractorRegistration = module.default
            ReactDOM.createRoot(contractorRegistrationRoot).render(
                <React.StrictMode>
                    <ContractorRegistration />
                </React.StrictMode>,
            )
        })
    }
}

const contractorBrowserRoot = document.getElementById('buildsyn-contractors-browser-root')
if (contractorBrowserRoot) {
    import('./forms/ContractorBrowser').then(module => {
        const ContractorBrowser = module.default
        ReactDOM.createRoot(contractorBrowserRoot).render(
            <React.StrictMode>
                <ContractorBrowser />
            </React.StrictMode>,
        )
    })
}

const featuredContractorsRoot = document.getElementById('buildsyn-featured-contractors-root')
if (featuredContractorsRoot) {
    import('./featured/FeaturedContractors').then(module => {
        const FeaturedContractors = module.default
        ReactDOM.createRoot(featuredContractorsRoot).render(
            <React.StrictMode>
                <FeaturedContractors />
            </React.StrictMode>,
        )
    })
}
