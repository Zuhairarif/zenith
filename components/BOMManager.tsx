
import React, { useState } from 'react';
import { BOM } from '../types';

interface Props {
  state: {
    boms: BOM[];
    tasks: any[];
  };
  onUpdate: (boms: BOM[]) => void;
}

const BOMManager: React.FC<Props> = ({ state, onUpdate }) => {
  const [selectedBomId, setSelectedBomId] = useState<string | null>(state.boms[0]?.id || null);
  const activeBom = state.boms.find(b => b.id === selectedBomId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      <div className="lg:col-span-1 space-y-4">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest px-2">Industrial Units</h3>
        <div className="space-y-2">
          {state.boms.map(bom => (
            <button
              key={bom.id}
              onClick={() => setSelectedBomId(bom.id)}
              className={`w-full text-left px-4 py-3 rounded-xl transition-all border ${
                selectedBomId === bom.id 
                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400' 
                : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700 text-zinc-500'
              }`}
            >
              <div className="font-bold text-sm">{bom.model}</div>
              <div className="text-[10px] opacity-70 uppercase tracking-tighter">{bom.version}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-3">
        {activeBom ? (
          <div className="bg-zinc-950 border border-zinc-900 rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-8 border-b border-zinc-900 bg-zinc-900/50 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black text-white uppercase tracking-tighter">{activeBom.model}</h2>
                <p className="text-xs font-bold text-emerald-500 uppercase tracking-widest mt-1">{activeBom.version}</p>
              </div>
              <div className="text-right">
                <div className="text-[10px] text-zinc-600 font-bold uppercase mb-1">Configuration Lock</div>
                <div className="text-xs font-mono text-zinc-400">#v4.2.1-STABLE</div>
              </div>
            </div>

            <table className="w-full text-left border-collapse">
              <thead className="bg-zinc-900/30">
                <tr className="text-[10px] uppercase font-black text-zinc-600 tracking-widest">
                  <th className="px-8 py-4">Part ID</th>
                  <th className="px-8 py-4">Description</th>
                  <th className="px-8 py-4 text-right">Qty</th>
                  <th className="px-8 py-4">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900">
                {activeBom.components.map((comp, i) => (
                  <tr key={i} className="hover:bg-white/5 transition-colors group">
                    <td className="px-8 py-4 font-mono text-xs text-emerald-500/80">{comp.partId}</td>
                    <td className="px-8 py-4 text-sm font-bold text-zinc-200">{comp.notes || 'Industrial Component'}</td>
                    <td className="px-8 py-4 text-right font-black text-white">{comp.quantity}</td>
                    <td className="px-8 py-4 text-[10px] text-zinc-500 uppercase font-bold">Standard Spec</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {activeBom.assemblyRequirements && (
              <div className="p-8 bg-zinc-900/20 border-t border-zinc-900">
                <h3 className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-4">Fabrication Protocols</h3>
                <ul className="space-y-2">
                  {activeBom.assemblyRequirements.map((req, i) => (
                    <li key={i} className="flex gap-3 text-xs text-zinc-400">
                      <span className="text-emerald-500 font-bold">PROTOCOL_{i+1}:</span> {req}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center border-2 border-dashed border-zinc-900 rounded-3xl text-zinc-700">
            Select a unit for technical inspection.
          </div>
        )}
      </div>
    </div>
  );
};

export default BOMManager;
