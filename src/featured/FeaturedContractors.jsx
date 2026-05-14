import React, { useEffect, useState } from 'react';
import ContractorCard from '../components/ContractorCard';
import ContractorProfile from '../components/ContractorProfile';

export default function FeaturedContractors() {
    const [contractors, setContractors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedProfile, setSelectedProfile] = useState(null);

    const enabled = !!window.buildsynData?.featuredCardsEnabled;

    useEffect(() => {
        if (!enabled) {
            setLoading(false);
            return;
        }

        const fetchCards = async () => {
            try {
                const res = await fetch('/wp-json/buildsyn/v1/featured-contractors');
                if (res.ok) {
                    const data = await res.json();
                    setContractors(Array.isArray(data) ? data : []);
                } else {
                    setContractors([]);
                }
            } catch (e) {
                setContractors([]);
            }
            setLoading(false);
        };

        fetchCards();
    }, [enabled]);

    if (!enabled) return null;

    if (selectedProfile) {
        return (
            <ContractorProfile
                contractor={selectedProfile}
                isRequest={false}
                onBack={() => setSelectedProfile(null)}
                onRecommend={null}
            />
        );
    }

    return (
        <div className="w-full">
            {loading ? (
                <div className="text-center text-gray-500 font-semibold py-8">Loading contractors...</div>
            ) : contractors.length === 0 ? (
                <div className="text-center text-gray-500 font-semibold py-8">No featured contractors available.</div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {contractors.map((contractor) => (
                        <ContractorCard
                            key={contractor.id}
                            contractor={contractor}
                            isRequest={false}
                            onViewProfile={(c) => setSelectedProfile(c)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
