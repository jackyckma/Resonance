import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { engine } from '../engine';

const KEYS = [
  { note: 'C4', label: 'C', key: '1', color: 'bg-red-400' },
  { note: 'D4', label: 'D', key: '2', color: 'bg-orange-400' },
  { note: 'E4', label: 'E', key: '3', color: 'bg-yellow-400' },
  { note: 'F4', label: 'F', key: '4', color: 'bg-green-400' },
  { note: 'G4', label: 'G', key: '5', color: 'bg-blue-400' },
  { note: 'A4', label: 'A', key: '6', color: 'bg-indigo-400' },
  { note: 'B4', label: 'B', key: '7', color: 'bg-purple-400' },
  { note: 'C5', label: "C'", key: '8', color: 'bg-rose-400' },
];

const TongueDrum: React.FC = () => {
  const play = (note: string) => {
    engine.playDrum(note);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const keyMap: Record<string, string> = {
        '1': 'C4', '2': 'D4', '3': 'E4', '4': 'F4',
        '5': 'G4', '6': 'A4', '7': 'B4', '8': 'C5'
      };
      if (keyMap[e.key]) {
        play(keyMap[e.key]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="w-full">
      <div className="flex justify-between px-2 mb-1 text-[8px] font-sans uppercase tracking-[0.2em] opacity-40 font-bold">
         {KEYS.map(k => <span key={k.note}>{k.label}</span>)}
      </div>
      <div className="flex justify-between gap-1.5 md:gap-3">
        {KEYS.map((k) => (
          <div key={k.note} className="group relative flex flex-col items-center flex-1">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => play(k.note)}
              className={`
                w-full aspect-square max-w-[44px] rounded-full border border-[#1A1A1A] 
                flex items-center justify-center font-bold font-sans text-[10px] md:text-sm 
                hover:bg-[#1A1A1A] hover:text-[#F5F2ED] transition-colors
                relative overflow-hidden
              `}
            >
              {k.key}
            </motion.button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TongueDrum;
