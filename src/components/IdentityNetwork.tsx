import React from 'react';
import { 
  Fingerprint, 
  Users, 
  ShieldCheck, 
  Key, 
  Activity, 
  Globe,
  Share2,
  CheckCircle2
} from 'lucide-react';
import { motion } from 'motion/react';

interface IdentityNetworkProps {
  data: any;
}

const IdentityNetwork: React.FC<IdentityNetworkProps> = ({ data }) => {
  if (!data) return null;

  return (
    <div className="space-y-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-4xl font-black text-white italic tracking-tighter uppercase mb-2">Identity Network</h2>
          <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Federated Institutional Identity & VC Hub</p>
        </div>
        <div className="flex gap-6">
           <div className="px-6 py-4 bg-white/5 border border-white/10 rounded-2xl">
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Federated IDs</p>
              <p className="text-lg font-black text-white italic tracking-tighter">{data.federatedIdentities}</p>
           </div>
           <div className="px-6 py-4 bg-indigo-600/10 border border-indigo-500/20 rounded-2xl">
              <p className="text-[9px] font-black text-indigo-300 uppercase tracking-widest mb-1">Organizations</p>
              <p className="text-lg font-black text-white italic tracking-tighter">{data.organizations}</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { label: 'Credentials Issued', val: data.verifiableCredentials.issued, color: 'text-indigo-400' },
          { label: 'Credentials Verified', val: data.verifiableCredentials.verified, color: 'text-emerald-400' },
          { label: 'Credentials Revoked', val: data.verifiableCredentials.revoked, color: 'text-rose-400' }
        ].map((stat, i) => (
          <div key={i} className="p-10 bg-white/5 border border-white/10 rounded-[3rem] text-center">
             <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6">{stat.label}</p>
             <h3 className={`text-5xl font-black italic tracking-tighter ${stat.color}`}>{stat.val.toLocaleString()}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 bg-white/[0.02] border border-white/10 rounded-[3rem] p-10">
           <h3 className="text-xl font-black uppercase tracking-tight italic mb-10 flex items-center gap-4">
              <div className="p-3 bg-white/5 rounded-2xl text-indigo-400"><Share2 size={24} /></div>
              Active Trust Relationships
           </h3>
           <div className="space-y-6">
              {data.trustRelationships.map((rel: any, i: number) => (
                <div key={i} className="p-8 bg-white/5 border border-white/10 rounded-3xl flex items-center justify-between">
                   <div className="flex items-center gap-8">
                      <div className="text-center">
                         <p className="text-[11px] font-black text-white uppercase tracking-tight">{rel.from}</p>
                         <p className="text-[8px] font-bold text-slate-600 uppercase tracking-widest mt-1">ISSUER</p>
                      </div>
                      <div className="flex items-center gap-4">
                         <div className="w-12 h-0.5 bg-indigo-500/30"></div>
                         <div className={`px-4 py-1.5 border border-indigo-500/30 rounded-full text-[8px] font-black uppercase tracking-widest text-indigo-400`}>
                            {rel.type}
                         </div>
                         <div className="w-12 h-0.5 bg-indigo-500/30"></div>
                      </div>
                      <div className="text-center">
                         <p className="text-[11px] font-black text-white uppercase tracking-tight">{rel.to}</p>
                         <p className="text-[8px] font-bold text-slate-600 uppercase tracking-widest mt-1">VERIFIER</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                      <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">{rel.status}</span>
                   </div>
                </div>
              ))}
           </div>
           
           <div className="mt-12 p-8 bg-indigo-600 rounded-[2.5rem] text-white">
              <h4 className="text-[10px] font-black uppercase tracking-widest mb-6">Credential Lifecycle Management</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                 {[
                   { label: 'Issuance', icon: <Fingerprint size={16} /> },
                   { label: 'Verification', icon: <CheckCircle2 size={16} /> },
                   { label: 'Revocation', icon: <ShieldCheck size={16} /> },
                   { label: 'Rotation', icon: <Key size={16} /> }
                 ].map((op, i) => (
                   <div key={i} className="text-center group cursor-pointer">
                      <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mx-auto mb-3 group-hover:bg-white/20 transition-all">
                         {op.icon}
                      </div>
                      <p className="text-[9px] font-black uppercase tracking-widest">{op.label}</p>
                   </div>
                 ))}
              </div>
           </div>
        </div>

        <div className="lg:col-span-5 bg-slate-900 border border-white/10 rounded-[3rem] p-10 flex flex-col justify-between">
           <div>
              <h3 className="text-sm font-black uppercase tracking-widest mb-10 text-indigo-400">Verifiable Credentials</h3>
              <p className="text-lg font-bold leading-relaxed italic mb-10 text-white">
                 "Our federated identity network allows institutions to share verifiable attestations without exposing raw PII, utilizing zero-knowledge proof protocols."
              </p>
              <div className="space-y-6">
                 {[
                   'PII-Zero Knowledge Storage',
                   'W3C Compliant VC Formats',
                   'Cross-Institution DID Resolution',
                   'Biometric-Backed Key Restoration'
                 ].map((feature, i) => (
                   <div key={i} className="flex gap-4">
                      <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5"></div>
                      <p className="text-xs font-bold text-slate-300 uppercase tracking-tight">{feature}</p>
                   </div>
                 ))}
              </div>
           </div>
           <div className="mt-12 space-y-4">
              <button className="w-full py-5 bg-indigo-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-indigo-600/20">
                 Issue Verifiable Credential
              </button>
              <button className="w-full py-5 bg-white/5 border border-white/10 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:text-white hover:bg-white/10 transition-all">
                 Verify Peer Identity
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default IdentityNetwork;
