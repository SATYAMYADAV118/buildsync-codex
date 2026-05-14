import React from 'react';
import { contractorLeads } from '../../data/mockData';
import { MapPin, Calendar, DollarSign, CheckCircle2, XCircle } from 'lucide-react';

export default function LeadsTab() {
    const getStatusBadge = (status) => {
        switch (status) {
            case 'new': return <span className="px-2 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">New Invite</span>;
            case 'accepted': return <span className="px-2 bg-green-100 text-green-800 rounded-full text-xs font-medium">Accepted</span>;
            case 'rejected': return <span className="px-2 bg-red-100 text-red-800 rounded-full text-xs font-medium">Declined</span>;
            default: return <span className="px-2 bg-gray-100 text-gray-800 rounded-full text-xs font-medium capitalize">{status}</span>;
        }
    };

    return (
        <div className="space-y-6">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900">Leads & Invites</h2>
                <p className="text-gray-500 mt-1">Review homeowner requests and manage your pipeline.</p>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {contractorLeads.map(lead => (
                    <div key={lead.id} className="bg-white border text-gray-900 border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-shadow p-6">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <div className="flex items-center space-x-3 mb-2">
                                    <h3 className="text-lg font-bold text-gray-900">{lead.category}</h3>
                                    {getStatusBadge(lead.status)}
                                </div>
                                <p className="text-sm font-medium text-gray-500">Requested by {lead.homeowner}</p>
                            </div>
                            <div className="text-right text-sm text-gray-500">
                                {new Date(lead.invited_at).toLocaleDateString()}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                            <div className="flex items-center text-sm text-gray-700">
                                <MapPin className="h-4 w-4 text-gray-400 mr-2" />
                                {lead.location}
                            </div>
                            <div className="flex items-center text-sm text-gray-700">
                                <DollarSign className="h-4 w-4 text-gray-400 mr-2" />
                                {lead.budget}
                            </div>
                            <div className="flex items-center text-sm text-gray-700">
                                <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                                {lead.timeline}
                            </div>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-lg mb-6 border border-gray-100">
                            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Project Details</h4>
                            <p className="text-sm text-gray-800 leading-relaxed">{lead.project_details}</p>
                        </div>

                        {lead.status === 'new' && (
                            <div className="flex space-x-4 border-t border-gray-100 pt-4 mt-4">
                                <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 rounded-lg font-medium shadow-sm transition-colors flex items-center justify-center">
                                    <CheckCircle2 className="h-5 w-5 mr-2" />
                                    Accept Invite
                                </button>
                                <button className="flex-1 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 rounded-lg font-medium shadow-sm transition-colors flex items-center justify-center">
                                    <XCircle className="h-5 w-5 mr-2 text-gray-400" />
                                    Decline
                                </button>
                            </div>
                        )}

                        {lead.status === 'accepted' && (
                            <div className="flex space-x-4 border-t border-gray-100 pt-4 mt-4">
                                <button className="w-full bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 rounded-lg font-medium shadow-sm transition-colors flex items-center justify-center">
                                    Message Homeowner
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
