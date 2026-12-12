import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Building, Users, Server, Shield, Database, LayoutTemplate } from 'lucide-react';

const tenants: any[] = [];

export default function MultiTenantAdmin() {
  const [selectedTenant, setSelectedTenant] = useState(tenants.length > 0 ? tenants[0].id : null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-4 rounded-xl">
        <div className="flex items-center gap-3">
          <Building className="text-indigo-500" size={24} />
          <div>
            <h2 className="text-lg font-black text-white uppercase tracking-widest">Multi-Tenant System Separation</h2>
            <p className="text-xs text-slate-400 font-mono">Managing isolated environments for law firms and corporate trustees</p>
          </div>
        </div>
        <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider rounded transition-colors">
          Provision New Tenant
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="bg-slate-950 p-4 border-b border-slate-800">
            <h3 className="text-sm font-black text-slate-300 uppercase tracking-widest">Active Tenants</h3>
          </div>
          <div className="divide-y divide-slate-800/50">
            {tenants.map(tenant => (
              <div 
                key={tenant.id}
                onClick={() => setSelectedTenant(tenant.id)}
                className={`p-4 cursor-pointer transition-colors ${selectedTenant === tenant.id ? 'bg-indigo-500/10 border-l-2 border-indigo-500' : 'hover:bg-slate-800/50 border-l-2 border-transparent'}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h4 className="text-sm font-bold text-white">{tenant.name}</h4>
                  <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-[9px] font-black uppercase tracking-widest rounded border border-emerald-500/30">
                    {tenant.status}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-500 font-mono">
                  <span>{tenant.id}</span>
                  <span>{tenant.type}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {tenants.filter(t => t.id === selectedTenant).map(tenant => (
            <motion.div 
              key={tenant.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col items-center justify-center text-center space-y-2">
                  <Users className="text-blue-400" size={24} />
                  <div>
                    <p className="text-2xl font-mono text-white font-black">{tenant.activeTrusts}</p>
                    <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Active Trusts</p>
                  </div>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col items-center justify-center text-center space-y-2">
                  <Server className="text-emerald-400" size={24} />
                  <div>
                    <p className="text-lg font-mono text-white font-black">{tenant.region}</p>
                    <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Data Residency</p>
                  </div>
                </div>
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col items-center justify-center text-center space-y-2">
                  <Database className={tenant.dedicatedDb ? "text-purple-400" : "text-amber-400"} size={24} />
                  <div>
                    <p className="text-sm font-mono text-white font-black">{tenant.dedicatedDb ? "DEDICATED INSTANCE" : "SHARED POOL"}</p>
                    <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Database Isolation</p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
                <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center gap-2">
                  <Shield size={16} className="text-slate-400" />
                  <h3 className="text-sm font-black text-slate-300 uppercase tracking-widest">Tenant Infrastructure Policy</h3>
                </div>
                <div className="p-6 space-y-4">
                  <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm">
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Subdomain Binding</p>
                      <p className="font-mono text-indigo-300">{tenant.id.toLowerCase()}.trust-ecosystem.net</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">KMS Encryption Key</p>
                      <p className="font-mono text-slate-300">AWS_KMS_ALIAS_TENANT_{tenant.id.replace('-', '')}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Data Retention (Court Docs)</p>
                      <p className="font-mono text-slate-300">7 Years (Immutable WORM Storage)</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">SSO Integration</p>
                      <p className="font-mono text-emerald-400">Azure AD SAML 2.0 (Active)</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
