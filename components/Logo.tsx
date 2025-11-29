import React from 'react';
import { motion } from 'framer-motion';

export const Logo = ({ size = 40 }: { size?: number }) => {
  return (
    <motion.div 
      whileHover={{ scale: 1.1, filter: "brightness(1.1)" }}
      whileTap={{ scale: 0.95 }}
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" className="drop-shadow-sm">
        <defs>
          <linearGradient id="logo_g1" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0ea5e9" /> {/* Sky Blue */}
            <stop offset="100%" stopColor="#2563eb" /> {/* Royal Blue */}
          </linearGradient>
          <linearGradient id="logo_g2" x1="0%" y1="20%" x2="100%" y2="80%">
            <stop offset="0%" stopColor="#fb923c" /> {/* Orange */}
            <stop offset="100%" stopColor="#ea580c" /> {/* Darker Orange */}
          </linearGradient>
          <linearGradient id="logo_g3" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0ea5e9" />
          </linearGradient>
        </defs>

        <g transform="translate(5, 10) scale(0.9)">
          {/* Main Body - Dynamic Swoosh */}
          <path 
              d="M15 75 Q 35 95 65 75 Q 95 55 95 25 Q 80 35 65 50 Q 45 75 15 75 Z" 
              fill="url(#logo_g1)" 
          />
          
          {/* Secondary Wing/Tail Feather - Adding depth */}
          <path 
              d="M10 65 Q 25 80 50 70 L 35 60 Q 20 60 10 65 Z" 
              fill="url(#logo_g3)"
              opacity="0.8"
          />

          {/* Top Wing - Orange Accent */}
          <path 
              d="M35 65 Q 45 25 90 15 Q 100 13 90 30 Q 75 50 50 65 Q 40 70 35 65 Z" 
              fill="url(#logo_g2)" 
          />
          
          {/* Eye */}
          <circle cx="85" cy="27" r="2.5" fill="white" fillOpacity="0.9" />
        </g>
      </svg>
    </motion.div>
  );
};