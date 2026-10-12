import React, { useState } from 'react';
import { api } from '../services/api';
import { X, CheckCircle2 } from 'lucide-react';

interface Props {
  labId: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const ManualEntryModal: React.FC<Props> = ({ labId, onClose, onSuccess }) => {
  const [name, setName] = useState('IANT-LAB3-PC09 (Offline)');
  const [ip, setIp] = useState('192.168.30.109');
  const [mac, setMac] = useState('70-85-C2-91-33-19');
  const [switchPort, setSwitchPort] = useState(9);
  const [processor, setProcessor] = useState('Intel Core i3-9100 @ 3.60GHz');
  const [ram, setRam] = useState('8 GB DDR4');
  const [storage, setStorage] = useState('1 TB 7200RPM HDD');
  const [os, setOs] = useState('Windows 10 Pro 64-bit (Air-Gapped)');
  const [notes, setNotes] = useState('Hardware Lab Workstation');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.addManualDevice({
        lab_id: labId,
        name,
        ip,
        mac,
        switch_port: Number(switchPort),
        processor,
        ram,
        storage,
        os,
        security: 'Windows Defender (Air-Gapped Local Signatures)',
        notes,
      });
      setMessage('Workstation record saved successfully.');
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 700);
    } catch (err: any) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl max-w-lg w-full p-6 shadow-2xl relative space-y-4 text-slate-100">
        <div className="flex items-start justify-between border-b border-slate-800 pb-3">
          <div>
            <span className="text-xs uppercase tracking-widest text-cyan-400 font-mono font-bold">
              Air-Gapped Lab Registry
            </span>
            <h3 className="text-lg font-bold text-white mt-0.5">
              Add / Update PC in Lab 3
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {message && (
          <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-xs text-cyan-300 font-mono flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-cyan-400" />
            <span>{message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-xs font-mono">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400 block mb-1">Workstation Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full p-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Switch Port (1-24)</label>
              <input
                type="number"
                min="1"
                max="24"
                value={switchPort}
                onChange={(e) => setSwitchPort(Number(e.target.value))}
                required
                className="w-full p-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400 block mb-1">Local IP Address</label>
              <input
                type="text"
                value={ip}
                onChange={(e) => setIp(e.target.value)}
                required
                className="w-full p-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Hardware MAC Address</label>
              <input
                type="text"
                value={mac}
                onChange={(e) => setMac(e.target.value)}
                required
                className="w-full p-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Processor (CPU)</label>
            <input
              type="text"
              value={processor}
              onChange={(e) => setProcessor(e.target.value)}
              required
              className="w-full p-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-slate-400 block mb-1">RAM Capacity</label>
              <input
                type="text"
                value={ram}
                onChange={(e) => setRam(e.target.value)}
                required
                className="w-full p-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="text-slate-400 block mb-1">Storage (SSD / HDD)</label>
              <input
                type="text"
                value={storage}
                onChange={(e) => setStorage(e.target.value)}
                required
                className="w-full p-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Operating System</label>
            <input
              type="text"
              value={os}
              onChange={(e) => setOs(e.target.value)}
              required
              className="w-full p-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div>
            <label className="text-slate-400 block mb-1">Workstation / Lab Notes</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-2 rounded-lg bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold transition-all shadow-md disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save PC Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
