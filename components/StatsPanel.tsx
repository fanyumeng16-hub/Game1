
import React from 'react';

interface StatsPanelProps {
  caughtCount: number;
  excitation: number;
  isEmergency: boolean;
}

const StatsPanel: React.FC<StatsPanelProps> = ({ caughtCount, excitation, isEmergency }) => {
  return (
    <div className="flex flex-col gap-4 pointer-events-none select-none text-[#e0f0e0]">
      <div className="flex justify-between items-baseline">
        <span className="text-2xl font-bold uppercase tracking-widest opacity-80">THREAT_LVL</span>
        <span className="text-4xl font-black">{caughtCount.toString().padStart(3, '0')}</span>
      </div>
      
      <div className="relative w-full h-8 border-2 border-[#e0f0e0] p-1 shadow-[inset_0_0_8px_rgba(224,240,224,0.1)]">
        <div 
          className={`h-full transition-all duration-100 ${isEmergency ? 'bg-red-500 animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.5)]' : 'bg-[#e0f0e0]'}`}
          style={{ width: `${excitation * 100}%` }}
        />
      </div>
      
      <div className="flex justify-between items-center text-lg uppercase font-mono">
        <span className={isEmergency ? 'text-red-500 font-bold' : 'opacity-60'}>
          {isEmergency ? '!! WARNING !!' : 'NEURAL_LOAD'}
        </span>
        <span className="opacity-90">{(excitation * 100).toFixed(0)}%</span>
      </div>
    </div>
  );
};

export default StatsPanel;
