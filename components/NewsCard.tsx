
import React from 'react';
import { InnovationResult, Innovation } from '../types';
import { Lightbulb, Info, Zap, Link2, Brain, ExternalLink } from 'lucide-react';

interface InnovationCardProps {
  data: InnovationResult;
  isLoading: boolean;
  onRefresh: () => void;
}

const InnovationCard: React.FC<InnovationCardProps> = ({ data, isLoading, onRefresh }) => {
  if (isLoading) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center overflow-hidden py-20 relative">
        <style>
          {`
            @keyframes orbit-1 {
              from { transform: rotate(0deg) translateX(55px) rotate(0deg); }
              to { transform: rotate(360deg) translateX(55px) rotate(-360deg); }
            }
            @keyframes orbit-2 {
              from { transform: rotate(120deg) translateX(85px) rotate(-120deg); }
              to { transform: rotate(480deg) translateX(85px) rotate(-480deg); }
            }
            @keyframes orbit-3 {
              from { transform: rotate(240deg) translateX(115px) rotate(-240deg); }
              to { transform: rotate(600deg) translateX(115px) rotate(-600deg); }
            }
            @keyframes brain-pulse {
              0%, 100% { transform: scale(1); filter: drop-shadow(0 0 0px transparent); }
              50% { transform: scale(1.05); filter: drop-shadow(0 0 15px rgba(112, 209, 245, 0.3)); }
            }
            .orbiting-atom {
              position: absolute;
              width: 10px;
              height: 10px;
              border-radius: 50%;
              z-index: 20;
            }
            .orbit-ring {
              position: absolute;
              border: 1px solid rgba(66, 62, 35, 0.1);
              border-radius: 50%;
              pointer-events: none;
            }
          `}
        </style>
        
        <div className="relative w-[280px] h-[280px] flex items-center justify-center">
          {/* Orbital Rings */}
          <div className="orbit-ring w-[110px] h-[110px]" />
          <div className="orbit-ring w-[170px] h-[170px]" />
          <div className="orbit-ring w-[230px] h-[230px]" />

          {/* Central Brain Icon */}
          <div className="text-[#423E23] z-10" style={{ animation: 'brain-pulse 2.5s infinite ease-in-out' }}>
            <Brain size={64} strokeWidth={1.5} />
          </div>

          {/* Orbiting Atoms */}
          {/* Inner Ring - Red */}
          <div 
            className="orbiting-atom bg-[#FF392D]" 
            style={{ 
              animation: 'orbit-1 2.8s infinite linear',
              boxShadow: '0 0 10px rgba(255, 57, 45, 0.4)'
            }} 
          />
          {/* Middle Ring - Blue */}
          <div 
            className="orbiting-atom bg-[#70D1F5]" 
            style={{ 
              animation: 'orbit-2 4.2s infinite linear',
              boxShadow: '0 0 12px #70D1F5'
            }} 
          />
          {/* Outer Ring - Bright Pink */}
          <div 
            className="orbiting-atom bg-[#FF5891]" 
            style={{ 
              animation: 'orbit-3 5.8s infinite linear',
              opacity: 0.9,
              boxShadow: '0 0 10px rgba(255, 88, 145, 0.5)'
            }} 
          />
        </div>

        {/* Loading Text */}
        <p className="mt-5 font-sans text-lg font-medium text-[#3F3E1C] uppercase tracking-[0.2em] opacity-80 animate-pulse">
          Thinking in Progress
        </p>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col fade-in slide-in-from-bottom-8 duration-1000 h-full">
      <div className="bg-[#FFCF71] pb-4 border-b border-[#423E23]/20 mb-6">
        <div className="flex items-center gap-2 mt-4 text-[#423E23] font-sans text-xs lg:text-sm font-medium uppercase tracking-widest opacity-80">
          Explore: {data.country} • {data.century}
        </div>
      </div>

      <div className="space-y-12">
        {data.innovations.map((innovation, idx) => (
          <article key={idx} className="flex flex-col border-b border-[#423E23]/10 pb-10 last:border-0">
            <div className="flex items-center gap-2 mb-3">
               <span className="px-2 py-0.5 bg-[#423E23] text-[#FFCF71] font-sans text-[10px] font-bold uppercase rounded">
                {innovation.category}
              </span>
              <span className="text-[#423E23] font-sans text-[10px] font-medium opacity-60">
                {innovation.year}
              </span>
            </div>

            <header className="mb-10">
              <h2 className="text-2xl lg:text-3xl font-sans font-black text-[#423E23] leading-tight tracking-tight mb-6">
                {innovation.headline}
              </h2>
              <div className="flex flex-col gap-3">
                <p className="text-[10px] lg:text-xs font-sans font-semibold text-[#423E23]/60 uppercase tracking-wider">
                  {innovation.location}
                </p>
                <p className="text-[10px] lg:text-xs font-sans font-bold text-[#423E23] uppercase tracking-widest">
                  Invented by: <span className="font-normal opacity-80 ml-2">{innovation.inventedBy}</span>
                </p>
              </div>
            </header>

            <div className="space-y-6">
              <div className="text-base lg:text-lg font-serif font-normal leading-relaxed text-[#423E23]">
                {innovation.story}
              </div>

              <div className="bg-[#423E23]/5 p-4 border-l-2 border-[#89CFF0]">
                <h4 className="flex items-center gap-2 text-[10px] font-sans font-black text-[#423E23] uppercase mb-1 tracking-widest">
                  <Zap size={12} className="text-[#89CFF0]" /> The Impact
                </h4>
                <p className="text-sm font-sans text-[#423E23]/80 italic">
                  {innovation.impact}
                </p>
              </div>

              <div className="p-4 border border-[#423E23]/10 rounded-lg">
                <h4 className="flex items-center gap-2 text-[10px] font-sans font-black text-[#423E23] uppercase mb-1 tracking-widest">
                  <Lightbulb size={12} className="text-[#423E23]" /> Did you know?
                </h4>
                <p className="text-sm font-sans text-[#423E23]">
                  {innovation.funFact}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <div className="w-full text-[9px] font-sans font-bold text-[#423E23]/40 uppercase mb-1 flex items-center gap-1">
                  <Link2 size={10} /> Led to:
                </div>
                {innovation.relatedInnovations.map((related, rIdx) => (
                  <span key={rIdx} className="px-3 py-1 bg-[#423E23]/10 rounded-full text-[10px] font-sans font-semibold text-[#423E23]">
                    {related}
                  </span>
                ))}
              </div>

              {innovation.sourceUrl && (
                <div className="pt-4">
                  <a 
                    href={innovation.sourceUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 border border-[#423E23] rounded hover:bg-[#423E23] hover:text-[#FFCF71] transition-colors font-sans text-[10px] font-black uppercase tracking-widest"
                  >
                    <ExternalLink size={12} />
                    Nerd out
                  </a>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>

      <footer className="mt-auto pt-8 pb-8">
        <button
          onClick={onRefresh}
          className="w-full py-4 lg:py-5 bg-[#423E23] hover:bg-[#2d2a18] text-[#FFCF71] font-sans font-normal text-xs lg:text-sm uppercase tracking-[0.15em] transition-all active:scale-[0.99] flex items-center justify-center gap-2"
        >
          <Info size={16} /> Look for more breakthroughs
        </button>
      </footer>
    </div>
  );
};

export default InnovationCard;
