import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Chart, Planet, House, Aspect } from '@/types';
import './ChartWheel.css';

export interface ChartWheelProps {
  data: Chart;
  width: number;
  height: number;
  interactive?: boolean;
  showDetails?: boolean;
  onPlanetClick?: (planet: Planet) => void;
  onAspectClick?: (aspect: Aspect) => void;
  onHouseClick?: (house: House) => void;
}

const ChartWheel: React.FC<ChartWheelProps> = ({
  data,
  width,
  height,
  interactive = true,
  showDetails = true,
  onPlanetClick,
  onAspectClick,
  onHouseClick,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoveredElement, setHoveredElement] = useState<string | null>(null);
  const [selectedElement, setSelectedElement] = useState<string | null>(null);
  const [rotation, setRotation] = useState(0);
  const [scale, setScale] = useState(1);

  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) * 0.4;

  // Zodiac signs and their symbols
  const zodiacSigns = [
    { name: 'Aries', symbol: '♈', startAngle: 0 },
    { name: 'Taurus', symbol: '♉', startAngle: 30 },
    { name: 'Gemini', symbol: '♊', startAngle: 60 },
    { name: 'Cancer', symbol: '♋', startAngle: 90 },
    { name: 'Leo', symbol: '♌', startAngle: 120 },
    { name: 'Virgo', symbol: '♍', startAngle: 150 },
    { name: 'Libra', symbol: '♎', startAngle: 180 },
    { name: 'Scorpio', symbol: '♏', startAngle: 210 },
    { name: 'Sagittarius', symbol: '♐', startAngle: 240 },
    { name: 'Capricorn', symbol: '♑', startAngle: 270 },
    { name: 'Aquarius', symbol: '♒', startAngle: 300 },
    { name: 'Pisces', symbol: '♓', startAngle: 330 },
  ];

  // Planet symbols
  const planetSymbols: Record<string, string> = {
    sun: '☉',
    moon: '☽',
    mercury: '☿',
    venus: '♀',
    mars: '♂',
    jupiter: '♃',
    saturn: '♄',
    uranus: '♅',
    neptune: '♆',
    pluto: '♇',
    chiron: '⚷',
    northnode: '☊',
    southnode: '☋',
  };

  // Aspect colors
  const aspectColors: Record<string, string> = {
    conjunction: '#FF6B6B',
    opposition: '#4ECDC4',
    trine: '#45B7D1',
    square: '#F7DC6F',
    sextile: '#BB8FCE',
    quincunx: '#85C1E2',
    'semi-sextile': '#F8B739',
  };

  // Calculate position on the wheel
  const calculatePosition = (longitude: number, distance: number = radius) => {
    const angle = (longitude - 90) * (Math.PI / 180); // Convert to radians and adjust for 0° at top
    const x = centerX + distance * Math.cos(angle);
    const y = centerY + distance * Math.sin(angle);
    return { x, y };
  };

  // Generate zodiac wheel segments
  const generateZodiacWheel = () => {
    return zodiacSigns.map((sign, index) => {
      const startAngle = sign.startAngle - 90; // Adjust for 0° at top
      const endAngle = startAngle + 30;
      
      const startAngleRad = startAngle * (Math.PI / 180);
      const endAngleRad = endAngle * (Math.PI / 180);
      
      const x1 = centerX + radius * Math.cos(startAngleRad);
      const y1 = centerY + radius * Math.sin(startAngleRad);
      const x2 = centerX + radius * Math.cos(endAngleRad);
      const y2 = centerY + radius * Math.sin(endAngleRad);
      
      const innerRadius = radius * 0.8;
      const x3 = centerX + innerRadius * Math.cos(startAngleRad);
      const y3 = centerY + innerRadius * Math.sin(startAngleRad);
      const x4 = centerX + innerRadius * Math.cos(endAngleRad);
      const y4 = centerY + innerRadius * Math.sin(endAngleRad);
      
      const midAngle = (startAngle + 15) * (Math.PI / 180);
      const textRadius = radius * 0.9;
      const textX = centerX + textRadius * Math.cos(midAngle);
      const textY = centerY + textRadius * Math.sin(midAngle);
      
      const isEven = index % 2 === 0;
      const fillColor = isEven ? 'rgba(108, 92, 231, 0.05)' : 'rgba(108, 92, 231, 0.1)';
      
      return (
        <g key={sign.name} className="zodiac-sign">
          <path
            d={`M ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2} L ${x4} ${y4} A ${innerRadius} ${innerRadius} 0 0 0 ${x3} ${y3} Z`}
            fill={fillColor}
            stroke="#6C5CE7"
            strokeWidth="1"
            className="zodiac-segment"
          />
          <text
            x={textX}
            y={textY}
            textAnchor="middle"
            dominantBaseline="middle"
            className="zodiac-symbol"
            fill="#F5F3F0"
            fontSize="14"
            fontWeight="bold"
          >
            {sign.symbol}
          </text>
        </g>
      );
    });
  };

  // Generate house divisions
  const generateHouses = () => {
    return data.houses.map((house, index) => {
      const startAngle = house.cusp - 90;
      const endAngle = startAngle + house.size;
      
      const startAngleRad = startAngle * (Math.PI / 180);
      const endAngleRad = endAngle * (Math.PI / 180);
      
      const x1 = centerX + radius * 0.8 * Math.cos(startAngleRad);
      const y1 = centerY + radius * 0.8 * Math.sin(startAngleRad);
      const x2 = centerX + radius * 0.3 * Math.cos(startAngleRad);
      const y2 = centerY + radius * 0.3 * Math.sin(startAngleRad);
      
      return (
        <g key={house.id} className="house">
          <line
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#6C5CE7"
            strokeWidth="1"
            className="house-line"
          />
          <text
            x={centerX + radius * 0.6 * Math.cos(startAngleRad)}
            y={centerY + radius * 0.6 * Math.sin(startAngleRad)}
            textAnchor="middle"
            dominantBaseline="middle"
            className="house-number"
            fill="#F5F3F0"
            fontSize="12"
          >
            {house.id}
          </text>
        </g>
      );
    });
  };

  // Generate planets
  const generatePlanets = () => {
    return data.planets.map((planet) => {
      const position = calculatePosition(planet.longitude, radius * 0.65);
      const isHovered = hoveredElement === planet.id;
      const isSelected = selectedElement === planet.id;
      
      return (
        <g
          key={planet.id}
          className={`planet ${isHovered ? 'hovered' : ''} ${isSelected ? 'selected' : ''}`}
          onClick={() => interactive && onPlanetClick && onPlanetClick(planet)}
          onMouseEnter={() => setHoveredElement(planet.id)}
          onMouseLeave={() => setHoveredElement(null)}
          style={{ cursor: interactive ? 'pointer' : 'default' }}
        >
          <circle
            cx={position.x}
            cy={position.y}
            r={isHovered || isSelected ? 8 : 6}
            fill={planet.retrograde ? '#E74C3C' : '#F5F3F0'}
            stroke="#6C5CE7"
            strokeWidth="2"
            className="planet-circle"
          />
          <text
            x={position.x}
            y={position.y}
            textAnchor="middle"
            dominantBaseline="middle"
            className="planet-symbol"
            fill="#1A1A2E"
            fontSize="10"
            fontWeight="bold"
          >
            {planetSymbols[planet.id.toLowerCase()] || planet.symbol}
          </text>
          
          {showDetails && (isHovered || isSelected) && (
            <g className="planet-tooltip">
              <rect
                x={position.x - 40}
                y={position.y - 35}
                width="80"
                height="25"
                rx="4"
                fill="#1A1A2E"
                fillOpacity="0.9"
                stroke="#6C5CE7"
                strokeWidth="1"
              />
              <text
                x={position.x}
                y={position.y - 20}
                textAnchor="middle"
                fill="#F5F3F0"
                fontSize="10"
              >
                {planet.name}
              </text>
              <text
                x={position.x}
                y={position.y - 8}
                textAnchor="middle"
                fill="#F5F3F0"
                fontSize="9"
              >
                {planet.sign} {planet.house}
              </text>
            </g>
          )}
        </g>
      );
    });
  };

  // Generate aspect lines
  const generateAspects = () => {
    return data.aspects.map((aspect) => {
      const planet1 = data.planets.find(p => p.id === aspect.planet1);
      const planet2 = data.planets.find(p => p.id === aspect.planet2);
      
      if (!planet1 || !planet2) return null;
      
      const pos1 = calculatePosition(planet1.longitude, radius * 0.65);
      const pos2 = calculatePosition(planet2.longitude, radius * 0.65);
      
      const isHovered = hoveredElement === aspect.id;
      
      return (
        <g
          key={aspect.id}
          className={`aspect ${aspect.type} ${isHovered ? 'hovered' : ''}`}
          onClick={() => interactive && onAspectClick && onAspectClick(aspect)}
          onMouseEnter={() => setHoveredElement(aspect.id)}
          onMouseLeave={() => setHoveredElement(null)}
          style={{ cursor: interactive ? 'pointer' : 'default' }}
        >
          <line
            x1={pos1.x}
            y1={pos1.y}
            x2={pos2.x}
            y2={pos2.y}
            stroke={aspectColors[aspect.type] || '#999'}
            strokeWidth={isHovered ? 2 : 1}
            strokeDasharray={aspect.type === 'quincunx' ? '5,5' : '0'}
            opacity={isHovered ? 1 : 0.6}
            className="aspect-line"
          />
        </g>
      );
    });
  };

  // Handle wheel interactions
  const handleWheel = (e: React.WheelEvent) => {
    if (!interactive) return;
    
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setScale(prevScale => Math.max(0.5, Math.min(2, prevScale + delta)));
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!interactive) return;
    
    const startX = e.clientX;
    const startY = e.clientY;
    const startRotation = rotation;
    
    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const newRotation = startRotation + deltaX * 0.5;
      setRotation(newRotation);
    };
    
    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <motion.div
      className="chart-wheel-container"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <svg
        ref={svgRef}
        width={width}
        height={height}
        className="chart-wheel"
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        style={{ cursor: interactive ? 'grab' : 'default' }}
      >
        <g transform={`translate(${centerX}, ${centerY}) rotate(${rotation}) scale(${scale}) translate(${-centerX}, ${-centerY})`}>
          {/* Background circle */}
          <circle
            cx={centerX}
            cy={centerY}
            r={radius}
            fill="#1A1A2E"
            stroke="#6C5CE7"
            strokeWidth="2"
            className="wheel-background"
          />
          
          {/* Zodiac wheel */}
          {generateZodiacWheel()}
          
          {/* Houses */}
          {generateHouses()}
          
          {/* Aspects */}
          {generateAspects()}
          
          {/* Planets */}
          {generatePlanets()}
          
          {/* Center point */}
          <circle
            cx={centerX}
            cy={centerY}
            r="3"
            fill="#6C5CE7"
            className="center-point"
          />
        </g>
      </svg>
      
      {interactive && (
        <div className="chart-controls">
          <button
            onClick={() => setRotation(0)}
            className="control-button"
            aria-label="Reset rotation"
          >
            Reset
          </button>
          <button
            onClick={() => setScale(1)}
            className="control-button"
            aria-label="Reset zoom"
          >
            Zoom
          </button>
        </div>
      )}
    </motion.div>
  );
};

export default ChartWheel;