
import React from 'react';
import { LocationType } from '../types';

interface ActionPanelProps {
  location: LocationType;
  onAction: (actionId: string) => void;
  canAfford: (energy: number, funds: number) => boolean;
}

const ActionPanel: React.FC<ActionPanelProps> = ({ location, onAction, canAfford }) => {
  const actions = [
    { id: 'plant', name: 'Plant Trees', icon: 'fa-tree', energy: 15, funds: 50, desc: 'Restore local flora.' },
    { id: 'cleanup', name: 'Cleanup Waste', icon: 'fa-trash-can', energy: 20, funds: 10, desc: 'Remove pollutants.' },
    { id: 'solar', name: 'Install Solar', icon: 'fa-sun', energy: 30, funds: 150, desc: 'Clean energy source.' },
    { id: 'wildlife', name: 'Protect Wildlife', icon: 'fa-paw', energy: 25, funds: 80, desc: 'Habitat preservation.' },
  ];

  return (
    <div className="mt-8">
      <h3 className="text-xl font-bold text-emerald-900 mb-4 flex items-center gap-2">
        <i className="fa-solid fa-hand-holding-heart"></i>
        Actions in {location}
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {actions.map((action) => {
          const afford = canAfford(action.energy, action.funds);
          return (
            <button
              key={action.id}
              onClick={() => onAction(action.id)}
              disabled={!afford}
              className={`eco-card p-4 text-left transition-all group border-2 ${
                afford 
                ? 'border-transparent hover:border-emerald-500 hover:scale-[1.02] cursor-pointer' 
                : 'opacity-60 cursor-not-allowed border-gray-100'
              }`}
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-colors ${
                afford ? 'bg-emerald-100 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white' : 'bg-gray-100 text-gray-400'
              }`}>
                <i className={`fa-solid ${action.icon} text-xl`}></i>
              </div>
              <h4 className="font-bold text-emerald-900">{action.name}</h4>
              <p className="text-xs text-emerald-600 mb-3">{action.desc}</p>
              <div className="flex gap-3 mt-auto">
                <span className="text-xs font-bold flex items-center gap-1">
                  <i className="fa-solid fa-bolt text-yellow-500"></i> {action.energy}
                </span>
                <span className="text-xs font-bold flex items-center gap-1 text-blue-600">
                  <i className="fa-solid fa-coins"></i> ${action.funds}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ActionPanel;
