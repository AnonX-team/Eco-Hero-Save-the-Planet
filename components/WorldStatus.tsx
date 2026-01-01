
import React from 'react';
import { WorldHealth } from '../types';

interface WorldStatusProps {
  health: WorldHealth;
}

const WorldStatus: React.FC<WorldStatusProps> = ({ health }) => {
  const getStatusColor = (val: number) => {
    if (val > 80) return 'bg-emerald-500';
    if (val > 50) return 'bg-yellow-400';
    if (val > 30) return 'bg-orange-500';
    return 'bg-red-600';
  };

  const getStatusIcon = (type: string) => {
    switch (type) {
      case 'air': return 'fa-wind';
      case 'water': return 'fa-droplet';
      case 'biodiversity': return 'fa-leaf';
      default: return 'fa-earth-americas';
    }
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
      {[
        { label: 'Planet Health', value: health.overall, type: 'overall' },
        { label: 'Air Quality', value: health.air, type: 'air' },
        { label: 'Water Purity', value: health.water, type: 'water' },
        { label: 'Biodiversity', value: health.biodiversity, type: 'biodiversity' },
      ].map((stat) => (
        <div key={stat.type} className="bg-white/50 p-3 rounded-2xl border border-white/20 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <i className={`fa-solid ${getStatusIcon(stat.type)} text-emerald-600`}></i>
            <span className="text-sm font-semibold text-emerald-900">{stat.label}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
            <div 
              className={`h-full health-bar-fill ${getStatusColor(stat.value)}`} 
              style={{ width: `${stat.value}%` }}
            ></div>
          </div>
          <div className="text-right mt-1">
            <span className="text-xs font-bold text-emerald-800">{stat.value}%</span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default WorldStatus;
