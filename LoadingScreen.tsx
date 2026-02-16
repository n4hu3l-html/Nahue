
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart } from 'lucide-react';

const MESSAGES = [
  "Buscando las palabras perfectas...",
  "Capturando cada latido...",
  "Sellando este sentimiento...",
  "Casi listo para ti..."
];

const LoadingScreen: React.FC = () => {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % MESSAGES.length);
    }, 1100);
    
    // Se ha eliminado playIntroSound para cumplir con "Elimina el sonido de fondo"
    
    return () => clearInterval(interval);
  }, []);

  const particles = Array.from({ length: 12 });

  return (
    <div className="relative flex flex-col items-center justify-center w-full h-full bg-black overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(244,63,94,0.15)_0%,rgba(0,0,0,1)_70%)]" />

      {particles.map((_, i) => (
        <motion.div
          key={i}
          initial={{ x: Math.random() * 200 - 100, y: Math.random() * 200 - 100, opacity: 0 }}
          animate={{ y: [null, Math.random() * -300 - 50], opacity: [0, 0.8, 0], scale: [0, 1, 0] }}
          transition={{ duration: 3 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 2, ease: "easeInOut" }}
          className="absolute w-1 h-1 bg-rose-400 rounded-full blur-[1px]"
        />
      ))}

      <div className="relative mb-12">
        <motion.div
          animate={{ scale: [1, 1.8, 1], opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 bg-rose-600 rounded-full blur-[40px]"
        />
        
        <motion.div
          animate={{ scale: [1, 1.15, 1], filter: ["drop-shadow(0 0 10px rgba(244,63,94,0.4))", "drop-shadow(0 0 30px rgba(244,63,94,0.8))", "drop-shadow(0 0 10px rgba(244,63,94,0.4))"] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="relative z-10"
        >
          <Heart size={64} fill="#f43f5e" className="text-rose-500" />
        </motion.div>
      </div>

      <div className="relative h-6 flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={messageIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.5 }}
            className="text-rose-200/60 font-sans tracking-[0.3em] text-[10px] uppercase font-medium text-center px-4"
          >
            {MESSAGES[messageIndex]}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="absolute bottom-0 left-0 w-full h-[2px] bg-stone-900 overflow-hidden">
        <motion.div
          initial={{ x: "-100%" }}
          animate={{ x: "0%" }}
          transition={{ duration: 4.5, ease: "linear" }}
          className="w-full h-full bg-gradient-to-r from-transparent via-rose-500 to-transparent"
        />
      </div>
    </div>
  );
};

export default LoadingScreen;
