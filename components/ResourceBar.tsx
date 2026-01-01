
import React from 'react';
import { ResourceState } from '../types';

interface ResourceBarProps {
  resources: ResourceState;
  score: number;
  day: number;
}

const ResourceBar: React.FC<ResourceBarProps> = ({ resources, score, day }) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 w-full mb-6">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center text-yellow-600">
            <i className="fa-solid fa-bolt text-lg"></i>
          </div>
          <div>
            <p className="text-xs text-emerald-800 font-medium">Energy</p>
            <p className="text-lg font-bold leading-none">{resources.energy}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
            <i className="fa-solid fa-coins text-lg"></i>
          </div>
          <div>
            <p className="text-xs text-emerald-800 font-medium">Eco Funds</p>
            <p className="text-lg font-bold leading-none">${resources.funds}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
            <i className="fa-solid fa-seedling text-lg"></i>
          </div>
          <div>
            <p className="text-xs text-emerald-800 font-medium">Seeds</p>
            <p className="text-lg font-bold leading-none">{resources.seeds}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="bg-emerald-700 text-white px-4 py-2 rounded-full font-bold shadow-lg">
          Day {day}
        </div>
        <div className="bg-white px-4 py-2 rounded-full border-2 border-emerald-200 font-bold text-emerald-700">
          Score: {score}
        </div>
      </div>
    </div>
  );
};

export default ResourceBar;
