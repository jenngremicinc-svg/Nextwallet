import React from 'react';
import { FileText, Building, Download } from 'lucide-react';

export const CorporateInvestorDashboard: React.FC = () => {
  return (
    <div className="p-6 bg-gray-900 text-gray-100 rounded-lg shadow-xl">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <Building className="text-blue-400" />
        Corporate Investor Portal
      </h2>
      
      <div className="grid md:grid-cols-2 gap-6">
        {/* Investor Summary PDF Layout */}
        <div className="bg-gray-800 p-5 rounded-lg border border-gray-700">
          <h3 className="text-xl font-semibold mb-3 flex items-center gap-2">
            <FileText className="text-emerald-400" />
            Investor Summary PDF
          </h3>
          <p className="text-gray-400 mb-4 text-sm">
            Formal overview of the company's financial structure, authorized shares, and trust distributions as of July 2026.
          </p>
          <button className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded hover:bg-emerald-700 transition">
            <Download size={16} /> Download Summary
          </button>
        </div>

        {/* Series A Term Sheet */}
        <div className="bg-gray-800 p-5 rounded-lg border border-gray-700">
          <h3 className="text-xl font-semibold mb-3 flex items-center gap-2">
            <FileText className="text-blue-400" />
            Series A Term Sheet
          </h3>
          <p className="text-gray-400 mb-4 text-sm">
            Draft term sheet outlining equity allocation, governance, and capital pool requirements for the Series A round.
          </p>
          <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition">
            <Download size={16} /> View Term Sheet
          </button>
        </div>
      </div>
    </div>
  );
};
