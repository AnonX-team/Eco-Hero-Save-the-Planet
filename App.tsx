
import React, { useState, useEffect, useCallback } from 'react';
import { 
  GameState, LocationType, WorldHealth, ResourceState, 
  GameEvent, EventOption, EducationalTip 
} from './types';
import { generateDisasterEvent, generateEcoTip } from './services/geminiService';
import WorldStatus from './components/WorldStatus';
import ResourceBar from './components/ResourceBar';
import ActionPanel from './components/ActionPanel';

const INITIAL_STATE: GameState = {
  day: 1,
  score: 0,
  resources: {
    energy: 100,
    funds: 500,
    seeds: 5,
    recycledMaterials: 0
  },
  health: {
    overall: 65,
    air: 70,
    water: 60,
    biodiversity: 65
  },
  location: LocationType.FOREST,
  inventory: []
};

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);
  const [currentEvent, setCurrentEvent] = useState<GameEvent | null>(null);
  const [currentTip, setCurrentTip] = useState<EducationalTip | null>(null);
  const [loading, setLoading] = useState(false);
  const [gameLog, setGameLog] = useState<string[]>(["Welcome Eco Hero! Our planet needs you."]);

  const updateLog = (msg: string) => {
    setGameLog(prev => [msg, ...prev].slice(0, 5));
  };

  const triggerAIEvent = useCallback(async (loc: LocationType, day: number) => {
    setLoading(true);
    try {
      const event = await generateDisasterEvent(loc, day);
      setCurrentEvent(event);
    } catch (error) {
      console.error("Failed to generate event", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleNextDay = async () => {
    setGameState(prev => ({
      ...prev,
      day: prev.day + 1,
      resources: {
        ...prev.resources,
        energy: Math.min(100, prev.resources.energy + 40), // Regain energy
        funds: prev.resources.funds + 100 // Daily grant
      }
    }));
    await triggerAIEvent(gameState.location, gameState.day + 1);
  };

  const applyImpact = (current: WorldHealth, impact: Partial<WorldHealth>): WorldHealth => {
    const clamp = (val: number) => Math.min(100, Math.max(0, val));
    return {
      overall: clamp(current.overall + (impact.overall || 0)),
      air: clamp(current.air + (impact.air || 0)),
      water: clamp(current.water + (impact.water || 0)),
      biodiversity: clamp(current.biodiversity + (impact.biodiversity || 0))
    };
  };

  const handleEventOption = async (option: EventOption) => {
    setGameState(prev => ({
      ...prev,
      score: prev.score + option.rewardPoints,
      resources: {
        ...prev.resources,
        energy: prev.resources.energy - option.energyCost,
        funds: prev.resources.funds - option.fundsCost,
      },
      health: applyImpact(prev.health, option.impact)
    }));

    updateLog(option.outcomeMessage);
    setCurrentEvent(null);
    
    // Fetch a tip based on the outcome
    const tip = await generateEcoTip(option.label);
    setCurrentTip(tip);
  };

  const handleManualAction = (actionId: string) => {
    let impact: Partial<WorldHealth> = {};
    let costE = 0;
    let costF = 0;
    let name = "";

    switch(actionId) {
      case 'plant': impact = { biodiversity: 5, overall: 2 }; costE = 15; costF = 50; name = "Planted Trees"; break;
      case 'cleanup': impact = { water: 5, air: 2, overall: 2 }; costE = 20; costF = 10; name = "Cleaned Pollutants"; break;
      case 'solar': impact = { air: 8, overall: 4 }; costE = 30; costF = 150; name = "Installed Solar"; break;
      case 'wildlife': impact = { biodiversity: 8, overall: 3 }; costE = 25; costF = 80; name = "Protected Habitats"; break;
    }

    if (!canAfford(costE, costF)) return;

    setGameState(prev => ({
      ...prev,
      resources: {
        ...prev.resources,
        energy: prev.resources.energy - costE,
        funds: prev.resources.funds - costF,
      },
      health: applyImpact(prev.health, impact),
      score: prev.score + 25
    }));
    updateLog(`Success: ${name}!`);
  };

  const canAfford = (energy: number, funds: number) => {
    return gameState.resources.energy >= energy && gameState.resources.funds >= funds;
  };

  return (
    <div className="min-h-screen pb-20 p-4 md:p-8 max-w-7xl mx-auto">
      {/* Header Section */}
      <header className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-emerald-800 flex items-center gap-3">
            <span className="animate-bounce">🌍</span> Eco Hero
          </h1>
          <p className="text-emerald-600 font-medium">Mission: Save the Planet</p>
        </div>
        <div className="flex gap-2">
          {Object.values(LocationType).map((loc) => (
            <button
              key={loc}
              onClick={() => setGameState(prev => ({ ...prev, location: loc }))}
              className={`px-4 py-2 rounded-full font-bold transition-all ${
                gameState.location === loc 
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200' 
                : 'bg-white text-emerald-600 border border-emerald-100 hover:bg-emerald-50'
              }`}
            >
              {loc}
            </button>
          ))}
        </div>
      </header>

      {/* Resource & Stats Bar */}
      <div className="eco-card p-6 mb-8 border-b-4 border-emerald-200">
        <ResourceBar resources={gameState.resources} score={gameState.score} day={gameState.day} />
        <WorldStatus health={gameState.health} />
      </div>

      <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {/* Main Visuals/Map area could go here */}
          <div className="eco-card relative overflow-hidden aspect-video flex items-center justify-center bg-gradient-to-br from-blue-50 to-emerald-50 border border-white">
            <div className="absolute inset-0 opacity-10 pointer-events-none">
              <div className="grid grid-cols-12 h-full">
                {Array.from({length: 120}).map((_, i) => (
                  <i key={i} className="fa-solid fa-seedling m-4"></i>
                ))}
              </div>
            </div>
            
            <div className="text-center z-10 p-6">
              <i className={`fa-solid ${gameState.location === LocationType.FOREST ? 'fa-tree' : gameState.location === LocationType.OCEAN ? 'fa-fish' : 'fa-city'} text-8xl text-emerald-500 mb-6 drop-shadow-md`}></i>
              <h2 className="text-3xl font-bold text-emerald-900 mb-2">{gameState.location} Region</h2>
              <p className="text-emerald-700 max-w-md mx-auto">
                Current local health is {gameState.health.overall}%. Use your resources to restore the balance of nature.
              </p>
            </div>

            {loading && (
              <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex flex-center items-center justify-center z-50">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                  <p className="font-bold text-emerald-800">AI is analyzing the situation...</p>
                </div>
              </div>
            )}
          </div>

          <ActionPanel 
            location={gameState.location} 
            onAction={handleManualAction} 
            canAfford={canAfford}
          />
        </div>

        <aside className="space-y-6">
          <div className="eco-card p-6 border-l-4 border-yellow-400">
            <h3 className="font-bold text-emerald-900 mb-3 flex items-center gap-2">
              <i className="fa-solid fa-scroll text-yellow-600"></i> Mission Log
            </h3>
            <div className="space-y-3">
              {gameLog.map((log, i) => (
                <div key={i} className={`p-2 rounded-lg text-sm ${i === 0 ? 'bg-emerald-50 font-medium text-emerald-800 border-l-2 border-emerald-500' : 'text-gray-500'}`}>
                  {log}
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={handleNextDay}
            className="w-full bg-emerald-800 hover:bg-emerald-900 text-white font-bold py-4 px-6 rounded-2xl shadow-xl transition-transform active:scale-95 flex items-center justify-center gap-3"
          >
            <i className="fa-solid fa-moon"></i> End Day & Sleep
          </button>

          {currentTip && (
            <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 relative overflow-hidden group">
              <button 
                onClick={() => setCurrentTip(null)}
                className="absolute top-2 right-2 text-blue-300 hover:text-blue-500"
              >
                <i className="fa-solid fa-circle-xmark"></i>
              </button>
              <div className="absolute -bottom-6 -right-6 text-8xl text-blue-100 group-hover:scale-110 transition-transform">
                <i className="fa-solid fa-lightbulb"></i>
              </div>
              <h4 className="font-bold text-blue-900 mb-2 relative z-10">{currentTip.title}</h4>
              <p className="text-sm text-blue-800 mb-4 relative z-10">{currentTip.content}</p>
              <p className="text-xs font-medium text-blue-500 italic relative z-10">— {currentTip.source}</p>
            </div>
          )}
        </aside>
      </main>

      {/* AI Disaster Modal */}
      {currentEvent && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-[100]">
          <div className="eco-card max-w-2xl w-full p-8 overflow-hidden animate-in zoom-in duration-300">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center text-red-600">
                <i className="fa-solid fa-triangle-exclamation text-3xl animate-pulse"></i>
              </div>
              <div>
                <span className="text-xs font-bold text-red-500 uppercase tracking-widest">Urgent Disaster</span>
                <h2 className="text-2xl font-black text-emerald-950 uppercase">{currentEvent.title}</h2>
              </div>
            </div>

            <p className="text-emerald-900 text-lg mb-8 bg-emerald-50/50 p-4 rounded-xl leading-relaxed">
              {currentEvent.description}
            </p>

            <div className="space-y-4">
              {currentEvent.options.map((opt, i) => {
                const affordable = canAfford(opt.energyCost, opt.fundsCost);
                return (
                  <button
                    key={i}
                    disabled={!affordable}
                    onClick={() => handleEventOption(opt)}
                    className={`w-full p-4 text-left border-2 rounded-2xl transition-all ${
                      affordable 
                      ? 'border-emerald-100 hover:border-emerald-500 hover:bg-emerald-50 bg-white' 
                      : 'opacity-50 grayscale cursor-not-allowed bg-gray-50 border-gray-100'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-emerald-900">{opt.label}</h4>
                      <div className="flex gap-3">
                        <span className="text-xs font-bold flex items-center gap-1 bg-yellow-100 px-2 py-1 rounded-md text-yellow-700">
                          <i className="fa-solid fa-bolt"></i> {opt.energyCost}
                        </span>
                        <span className="text-xs font-bold flex items-center gap-1 bg-blue-100 px-2 py-1 rounded-md text-blue-700">
                          <i className="fa-solid fa-coins"></i> ${opt.fundsCost}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-emerald-700">{opt.description}</p>
                    <div className="mt-2 flex gap-2">
                       {Object.entries(opt.impact).map(([key, val]) => {
                         const v = val as number;
                         return (
                           <span key={key} className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${v > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                             {key}: {v > 0 ? '+' : ''}{v}
                           </span>
                         );
                       })}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {gameState.health.overall <= 0 && (
        <div className="fixed inset-0 bg-red-950/90 flex items-center justify-center p-4 z-[200]">
          <div className="text-center text-white max-w-md">
            <i className="fa-solid fa-skull-crossbones text-7xl mb-6"></i>
            <h2 className="text-4xl font-black mb-4">Planet Collapse</h2>
            <p className="mb-8 opacity-90">Humanity failed to restore the balance. The ecosystems have collapsed completely. But we can learn from this.</p>
            <button 
              onClick={() => setGameState(INITIAL_STATE)}
              className="bg-white text-red-900 font-black py-4 px-10 rounded-full hover:scale-105 transition-transform"
            >
              Try Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
