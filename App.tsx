import React, { useState, useCallback, Suspense, useMemo, useEffect } from 'react';
import { Info, Map as MapIcon, Microscope } from 'lucide-react';
import MapPicker from './components/MapPicker';
import InnovationCard from './components/NewsCard';
import { fetchInnovations } from './services/geminiService';
import { Coordinates, InnovationResult } from './types';

const App: React.FC = () => {
  const [century, setCentury] = useState<string>("2000s");
  const [coords, setCoords] = useState<Coordinates | null>(null);
  const [result, setResult] = useState<InnovationResult | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const centuries = useMemo(() => ["1800s", "1900s", "2000s"], []);

  const handleFetchInnovations = useCallback(async (targetCoords: Coordinates, targetCentury: string) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await fetchInnovations(targetCoords.lat, targetCoords.lng, targetCentury);
      setResult(data);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (coords) {
      handleFetchInnovations(coords, century);
    }
  }, [coords, century, handleFetchInnovations]);

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#FFB2D2] grain-panel flex flex-col px-5 pt-8 pb-8 lg:px-10 lg:pt-10 lg:pb-10">
      <div className="flex-grow grid grid-cols-1 grid-rows-[auto_1fr] lg:grid-rows-none lg:grid-cols-7 w-full h-full max-w-[1920px] mx-auto gap-6 lg:gap-10 relative z-10 min-h-0">
        
        {/* Left Column - Map and Title */}
        <div className="lg:col-span-4 flex flex-col min-w-0 min-h-0 relative h-full">
          <header className="flex-none text-center z-10 w-full mb-[40px]">
            <h1 className="font-serif font-extrabold text-[#FF392D] leading-[0.95] tracking-tight whitespace-nowrap" 
                style={{ fontSize: 'clamp(1.4rem, 4.2vw, 5rem)' }}>
              <span>Innovations Around</span><br/>
              <span>the World in the</span><br/>
              <div className="relative inline-flex items-center group align-baseline">
                <span className="font-serif font-extrabold text-[#FF392D] border-b-[1px] md:border-b-[2px] border-[#FF392D]/30 group-hover:border-[#FF392D] transition-colors leading-none">
                  {century}
                </span>
                <select
                  value={century}
                  onChange={(e) => setCentury(e.target.value)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-base z-20"
                >
                  {centuries.map(c => (
                    <option key={c} value={c} className="font-sans text-xs text-black bg-white">{c}</option>
                  ))}
                </select>
              </div>
            </h1>
          </header>

          <div className="flex-grow flex flex-col items-center justify-center w-full min-h-0 relative z-10 mb-[80px]">
            {/* Map container restricted to prevent vertical overflow and ensure footer space */}
            <div className="w-full max-w-[min(100%,70vh)] aspect-square relative bg-[#0F649D] shadow-2xl overflow-hidden">
                <Suspense fallback={
                  <div className="w-full h-full flex flex-col items-center justify-center animate-pulse">
                      <MapIcon className="text-[#89CFF0] mb-4" size={48} />
                  </div>
                }>
                  <MapPicker 
                    onSelect={(newCoords) => {
                      setCoords(newCoords);
                    }} 
                    selectedCoords={coords} 
                  />
                </Suspense>
            </div>
          </div>

          {/* Desktop Footer Protection */}
          <div className="hidden lg:block flex-none w-full text-center relative z-20 pb-2">
              <p className="font-sans text-[clamp(11px,1.1vw,14px)] font-semibold text-[#FF392D] tracking-widest uppercase opacity-70">
                AN EDUCATION EXPERIMENT BY ANNIE KIELE BROWN
              </p>
          </div>
        </div>

        {/* Right Column - Results Display */}
        <div className="lg:col-span-3 h-full min-h-0 bg-[#FFCF71] text-[#423E23] overflow-hidden relative flex flex-col shadow-2xl grain-panel z-10">
            <div className="flex-grow overflow-y-auto no-scrollbar flex flex-col p-6 lg:p-12">
              <div className="w-full mx-auto relative z-10 flex-grow flex flex-col">
                {error && (
                  <div className="w-full bg-[#423E23]/5 border-l-4 border-[#423E23] p-4 lg:p-6 mb-6 flex gap-4 items-start flex-none">
                    <Info className="text-[#423E23] flex-shrink-0 mt-1" size={20} />
                    <p className="text-xs lg:text-sm font-sans font-medium text-[#423E23] leading-relaxed">{error}</p>
                  </div>
                )}

                {!result && !loading && !error && (
                  <div className="flex-grow flex flex-col items-center justify-center text-center opacity-60">
                    <Microscope size={48} className="mb-4 text-[#423E23]" />
                    <p className="font-serif text-base lg:text-lg text-[#423E23] max-w-xs leading-relaxed text-center">
                      Select a country and choose a century to discover major technology innovations.
                    </p>
                  </div>
                )}

                {(result || loading) && (
                  <div className="flex-grow flex flex-col">
                    <InnovationCard 
                      data={result as InnovationResult} 
                      isLoading={loading} 
                      onRefresh={() => coords && handleFetchInnovations(coords, century)}
                    />
                  </div>
                )}
              </div>
            </div>
        </div>
      </div>

      {/* Mobile Footer Protection */}
       <div className="lg:hidden flex-none w-full text-center pt-5 pb-2 relative z-20 bg-transparent">
          <p className="font-sans text-[clamp(11px,3vw,13px)] font-semibold text-[#FF392D] tracking-widest uppercase opacity-70">
            AN EDUCATION EXPERIMENT BY ANNIE KIELE BROWN
          </p>
      </div>
    </div>
  );
};

export default App;