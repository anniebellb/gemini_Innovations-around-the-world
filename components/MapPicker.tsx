
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ComposableMap, Geographies, Geography, Marker, ZoomableGroup } from 'react-simple-maps';
import { Plus, Minus, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, MapPin, Search, Dice5 } from 'lucide-react';
import { Coordinates } from '../types';
import * as topojson from 'topojson-client';
import { geoCentroid, geoPath, geoMercator } from 'd3-geo';

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json";

interface MapPickerProps {
  onSelect: (coords: Coordinates, path?: string, focus?: {x: number, y: number}, zoomFocus?: {x: number, y: number}) => void;
  selectedCoords: Coordinates | null;
}

interface GeoFeature {
  type: "Feature";
  properties: {
    name: string;
    [key: string]: any;
  };
  geometry: any;
  rsmKey?: string; 
}

const MapPicker: React.FC<MapPickerProps> = ({ onSelect, selectedCoords }) => {
  const [position, setPosition] = useState({ coordinates: [0, 20], zoom: 1 });
  const [hoveredGeo, setHoveredGeo] = useState<any | null>(null);
  const [selectedGeoKey, setSelectedGeoKey] = useState<string | null>(null);
  const [geoData, setGeoData] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Setup projection for path generation that matches default ComposableMap (width 800, height 600)
  const projection = useMemo(() => geoMercator().translate([400, 300]).scale(100), []);
  const pathGenerator = useMemo(() => geoPath().projection(projection), [projection]);

  useEffect(() => {
    fetch(geoUrl)
      .then((res) => res.json())
      .then((data) => {
        // @ts-ignore
        const features = topojson.feature(data, data.objects.countries).features;
        setGeoData(features);
      })
      .catch((err) => console.error("Failed to load map data", err));
  }, []);

  const suggestions = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return geoData
      .filter((geo) => 
        geo.properties.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .slice(0, 5); 
  }, [geoData, searchQuery]);

  const getRandomVertex = (geometry: any): [number, number] | null => {
    if (!geometry || !geometry.coordinates) return null;
    
    try {
      let ring = [];
      if (geometry.type === 'Polygon') {
        ring = geometry.coordinates[0];
      } else if (geometry.type === 'MultiPolygon') {
        // Pick a random polygon part
        const randomPolyIndex = Math.floor(Math.random() * geometry.coordinates.length);
        ring = geometry.coordinates[randomPolyIndex][0];
      }
      
      if (ring && ring.length > 0) {
        // Pick a random point on the ring
        const randomPointIndex = Math.floor(Math.random() * ring.length);
        const point = ring[randomPointIndex]; // [lng, lat]
        const projected = projection(point as [number, number]);
        return projected;
      }
    } catch (e) {
      console.warn("Error picking vertex", e);
    }
    return null;
  };

  const handleSelectLocation = (geo: GeoFeature) => {
    const centroid = geoCentroid(geo);
    
    if (centroid) {
      const [lng, lat] = centroid;
      setPosition({ coordinates: [lng, lat], zoom: 4 });
      setSelectedGeoKey(geo.rsmKey || `geo-${geo.properties.name}`);
      
      // Generate Path, Focus Point (Centroid), and Zoom Focus (Random Border Vertex)
      const path = pathGenerator(geo) || undefined;
      const [cx, cy] = projection([lng, lat]) || [400, 300];
      const randomVertex = getRandomVertex(geo.geometry) || [cx, cy];

      onSelect({ lat, lng }, path, {x: cx, y: cy}, {x: randomVertex[0], y: randomVertex[1]});
      setSearchQuery(geo.properties.name);
      setShowSuggestions(false);
    }
  };

  const handleRandomLocation = () => {
    if (geoData.length === 0) return;
    const randomIndex = Math.floor(Math.random() * geoData.length);
    const randomGeo = geoData[randomIndex];
    handleSelectLocation(randomGeo);
  };

  const handleZoomIn = () => {
    if (position.zoom >= 12) return;
    setPosition((pos) => ({ ...pos, zoom: pos.zoom * 1.5 }));
  };

  const handleZoomOut = () => {
    if (position.zoom <= 1) return;
    setPosition((pos) => ({ ...pos, zoom: pos.zoom / 1.5 }));
  };

  const handlePan = (direction: 'N' | 'S' | 'E' | 'W') => {
    const step = 10 / position.zoom;
    setPosition(pos => {
      const [lng, lat] = pos.coordinates;
      switch (direction) {
        case 'N': return { ...pos, coordinates: [lng, lat + step] };
        case 'S': return { ...pos, coordinates: [lng, lat - step] };
        case 'E': return { ...pos, coordinates: [lng + step, lat] };
        case 'W': return { ...pos, coordinates: [lng - step, lat] };
        default: return pos;
      }
    });
  };

  return (
    <div className="w-full h-full relative flex flex-col select-none group bg-[#0F649D] overflow-hidden">
      
      {/* SEARCH BAR */}
      <div className="absolute top-2 left-2 right-2 lg:right-auto lg:top-4 lg:left-4 z-30 lg:w-64 w-auto" ref={searchContainerRef}>
        <div className="relative rounded-none">
          <div className="absolute inset-y-0 left-0 pl-2 lg:pl-3 flex items-center pointer-events-none text-[#FFCF71]">
            <Search className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
          </div>
          <input
            type="text"
            className="block w-full pl-8 lg:pl-10 pr-3 py-2 lg:py-3 bg-[#0F649D] border border-[#FFCF71]/30 font-sans text-xs lg:text-sm font-normal uppercase text-[#FFCF71] placeholder:text-[#FFCF71]/50 focus:outline-none focus:border-[#89CFF0] transition-colors h-[36px] lg:h-[46px]"
            placeholder="SEARCH COUNTRY..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
          />
        </div>
        
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute mt-1 w-full bg-[#0F649D] border border-[#FFCF71]/30 z-40 max-h-60 overflow-y-auto">
            {suggestions.map((geo, idx) => (
              <button
                key={idx}
                className="w-full text-left px-3 lg:px-4 py-2 lg:py-3 hover:bg-[#FFCF71] hover:text-[#423E23] font-sans text-xs lg:text-sm font-bold text-[#FFCF71] border-b border-[#FFCF71]/10 last:border-0 flex items-center justify-between transition-colors uppercase"
                onClick={() => handleSelectLocation(geo)}
              >
                <span>{geo.properties.name}</span>
                <ChevronRight className="w-3.5 h-3.5 lg:w-4 lg:h-4 opacity-50" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* COUNTRY HOVER TAG */}
      <div 
        className={`absolute bottom-5 left-5 z-20 pointer-events-none transition-all duration-300 ease-in-out ${hoveredGeo ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}
      >
        {hoveredGeo && (
          <div 
            className="bg-[#FFCE64] text-[#3F3E1C] px-4 py-2 rounded-[4px] font-sans text-xs lg:text-sm font-normal uppercase tracking-wide shadow-lg"
          >
            {hoveredGeo.properties.name}
          </div>
        )}
      </div>

      {/* RANDOM DICE */}
      <div className="absolute bottom-2 right-2 lg:bottom-auto lg:left-auto lg:top-4 lg:right-4 z-20 flex flex-col gap-2">
         <button
          onClick={handleRandomLocation}
          className="w-[36px] h-[36px] lg:w-[46px] lg:h-[46px] flex items-center justify-center bg-[#0F649D] border border-[#FFCF71]/30 hover:border-[#89CFF0] hover:text-[#89CFF0] text-[#FFCF71] transition-all active:scale-95 group/dice"
          title="Random Location"
        >
          <Dice5 className="w-3.5 h-3.5 lg:w-[18px] lg:h-[18px] group-hover/dice:rotate-180 transition-transform duration-500" />
        </button>
      </div>

      {/* Map Controls */}
      <div className="absolute bottom-4 right-4 z-20 hidden lg:flex flex-col gap-2">
        <div className="grid grid-cols-3 gap-0.5 bg-[#0F649D] p-0.5 border border-[#FFCF71]/30">
          <div />
          <button onClick={() => handlePan('N')} className="p-1 hover:bg-[#89CFF0] text-[#FFCF71] hover:text-[#423E23] transition-colors flex items-center justify-center"><ChevronUp size={14} /></button>
          <div />
          <button onClick={() => handlePan('W')} className="p-1 hover:bg-[#89CFF0] text-[#FFCF71] hover:text-[#423E23] transition-colors flex items-center justify-center"><ChevronLeft size={14} /></button>
          <div className="flex items-center justify-center text-[#89CFF0]"></div>
          <button onClick={() => handlePan('E')} className="p-1 hover:bg-[#89CFF0] text-[#FFCF71] hover:text-[#423E23] transition-colors flex items-center justify-center"><ChevronRight size={14} /></button>
          <div />
          <button onClick={() => handlePan('S')} className="p-1 hover:bg-[#89CFF0] text-[#FFCF71] hover:text-[#423E23] transition-colors flex items-center justify-center"><ChevronDown size={14} /></button>
          <div />
        </div>

        <div className="flex flex-col gap-0.5 bg-[#0F649D] p-0.5 border border-[#FFCF71]/30">
          <button 
            onClick={handleZoomIn}
            className="p-1.5 hover:bg-[#89CFF0] hover:text-[#423E23] text-[#FFCF71] active:scale-90 transition-all flex items-center justify-center"
            title="Zoom In"
          >
            <Plus size={16} />
          </button>
          <div className="h-px bg-[#FFCF71]/30 mx-1" />
          <button 
            onClick={handleZoomOut}
            className="p-1.5 hover:bg-[#89CFF0] hover:text-[#423E23] text-[#FFCF71] active:scale-90 transition-all flex items-center justify-center"
            title="Zoom Out"
          >
            <Minus size={16} />
          </button>
        </div>
      </div>

      <ComposableMap 
        projection="geoMercator"
        className="w-full h-full flex-grow cursor-grab active:cursor-grabbing"
      >
        <ZoomableGroup 
          zoom={position.zoom}
          center={position.coordinates as [number, number]}
          onMoveEnd={(pos) => setPosition(pos)}
          minZoom={1}
          maxZoom={12}
        >
          {geoData.length > 0 && (
            <Geographies geography={geoData}>
              {({ geographies }) =>
                geographies.map((geo) => {
                  const isSelected = selectedCoords && geo.properties.name === searchQuery; 
                  
                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      onMouseEnter={() => setHoveredGeo(geo)}
                      onMouseLeave={() => setHoveredGeo(null)}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectLocation(geo);
                      }}
                      style={{
                        default: { 
                          fill: isSelected ? "#89CFF0" : "transparent", 
                          stroke: isSelected ? "none" : "rgba(255, 255, 255, 0.2)", 
                          strokeWidth: isSelected ? 0 : 0.5, 
                          outline: "none",
                          transition: "all 0.3s ease"
                        },
                        hover: { 
                          fill: "#FFCF71", 
                          stroke: "none", 
                          strokeWidth: 0, 
                          outline: "none", 
                          cursor: "pointer" 
                        },
                        pressed: { 
                          fill: "#89CFF0", 
                          stroke: "none",
                          outline: "none" 
                        },
                      }}
                    />
                  );
                })
              }
            </Geographies>
          )}
          
          {selectedCoords && (
            <Marker coordinates={[selectedCoords.lng, selectedCoords.lat]}>
              <circle r={8} fill="#89CFF0" fillOpacity={0.3} className="animate-ping" />
              <circle r={3} fill="#423E23" stroke="#89CFF0" strokeWidth={2} />
            </Marker>
          )}
        </ZoomableGroup>
      </ComposableMap>
    </div>
  );
};

export default MapPicker;
