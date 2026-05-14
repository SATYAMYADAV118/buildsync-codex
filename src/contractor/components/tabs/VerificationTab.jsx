import React from 'react';
import { contractorProfile } from '../../data/mockData';
import { Shield, FileText, UploadCloud, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

export default function VerificationTab() {
    const getDocStatus = (status) => {
        switch (status) {
            case 'verified': return <span className="flex items-center text-green-600 bg-green-50 px-2 rounded-md text-sm font-medium"><CheckCircle2 className="h-4 w-4 mr-1" /> Verified</span>;
            case 'pending': return <span className="flex items-center text-yellow-600 bg-yellow-50 px-2 rounded-md text-sm font-medium"><Clock className="h-4 w-4 mr-1" /> Pending Review</span>;
            case 'rejected': return <span className="flex items-center text-red-600 bg-red-50 px-2 rounded-md text-sm font-medium"><AlertCircle className="h-4 w-4 mr-1" /> Rejected</span>;
            default: return null;
        }
    };

    const getDocName = (type) => {
        return type.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
    };

    return (
        <div className="space-y-6">
            <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900">Verification Center</h2>
                <p className="text-gray-500 mt-1">Upload and manage your required business documents to stay active.</p>
            </div>

            <div className="bg-white border text-gray-900 border-gray-200 rounded-xl shadow-sm p-6 mb-6">
                <div className="flex items-start">
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-lg mr-4">
                        <Shield className="h-8 w-8" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-gray-900">Verification Status: {contractorProfile.status === 'approved' ? 'Active & Approved' : 'Under Review'}</h3>
                        <p className="text-sm text-gray-500 mt-1">
                            {contractorProfile.status === 'approved'
                                ? "Your business is verified and visible to homeowners. Make sure to keep your documents up to date."
                                : "Your profile is currently under review by our admin team. You will be notified once approved."}
                        </p>
                    </div>
                </div>
            </div>

            <h3 className="text-lg font-bold text-gray-900 mb-4">Required Documents</h3>

            <div className="space-y-4">
                {contractorProfile.documents.map((doc, index) => (
                    <div key={index} className="bg-white border text-gray-900 border-gray-200 rounded-xl shadow-sm p-5 flex items-center justify-between hover:border-gray-300 transition-colors">
                        <div className="flex items-center">
                            <div className="p-2 bg-gray-50 text-gray-500 rounded-lg mr-4 border border-gray-100">
                                <FileText className="h-6 w-6" />
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-gray-900">{getDocName(doc.type)}</h4>
                                <p className="text-xs text-gray-500 mt-0.5">PDF, JPG, or PNG (Max 5MB)</p>
                            </div>
                        </div>

                        <div className="flex items-center space-x-4">
                            {getDocStatus(doc.status)}

                            <button className="text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors flex items-center">
                                <UploadCloud className="h-4 w-4 mr-1" />
                                Update
                            </button>
                        </div>
                    </div>
                ))}

                {/* Upload New Document Box */}
                <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:bg-gray-100 transition-colors cursor-pointer mt-6">
                    <UploadCloud className="h-10 w-10 text-gray-400 mx-auto mb-3" />
                    <h4 className="text-sm font-bold text-gray-700">Upload Additional Document</h4>
                    <p className="text-xs text-gray-500 mt-1">Drag and drop or click to browse files</p>
                </div>
            </div>
        </div>
    );
}
