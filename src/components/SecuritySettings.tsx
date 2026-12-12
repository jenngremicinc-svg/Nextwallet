import React, { useState } from 'react';
import { Key, Clipboard, Check } from 'lucide-react';

export function SecuritySettings() {
  const [publicKey, setPublicKey] = useState('');
  const [copied, setCopied] = useState(false);

  const generateKeyPair = async () => {
    try {
      const keyPair = await window.crypto.subtle.generateKey(
        {
          name: "RSASSA-PKCS1-v1_5",
          modulusLength: 2048,
          publicExponent: new Uint8Array([1, 0, 1]),
          hash: "SHA-256",
        },
        true,
        ["sign", "verify"]
      );

      const exported = await window.crypto.subtle.exportKey("spki", keyPair.publicKey);
      const pem = arrayBufferToPem(exported);
      setPublicKey(pem);
    } catch (e) {
      console.error("Key generation failed:", e);
    }
  };

  const arrayBufferToPem = (buffer: ArrayBuffer) => {
    const binary = String.fromCharCode(...new Uint8Array(buffer));
    const base64 = btoa(binary);
    const pem = `-----BEGIN PUBLIC KEY-----\n${base64.match(/.{1,64}/g)?.join('\n')}\n-----END PUBLIC KEY-----`;
    return pem;
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(publicKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-[#090d1a] border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Key className="text-cyan-400" size={24} />
        <h2 className="text-xl font-bold text-white tracking-tight">Security Settings</h2>
      </div>

      <button
        onClick={generateKeyPair}
        className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-bold transition-all"
      >
        Generate RSA-2048 Key Pair
      </button>

      {publicKey && (
        <div className="space-y-3">
          <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">
            Public Key (PEM)
          </label>
          <div className="relative">
            <textarea
              readOnly
              value={publicKey}
              className="w-full h-48 bg-slate-950 text-cyan-300 font-mono text-[10px] p-4 rounded-xl border border-slate-800 resize-none"
            />
            <button
              onClick={copyToClipboard}
              className="absolute top-2 right-2 p-2 bg-slate-800 rounded-lg hover:bg-slate-700 transition-all"
            >
              {copied ? <Check size={14} className="text-emerald-500" /> : <Clipboard size={14} className="text-slate-400" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
