
import React from 'react';
import { motion } from 'framer-motion';

const StartScreen: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-gradient-to-b from-stone-900 to-black">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center"
      >
        <h1 className="text-3xl md:text-5xl font-handwriting text-rose-200 mb-8 px-4">
          Para el amor de mi vida...
        </h1>
        <motion.div
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-stone-400 font-sans text-xs tracking-[0.4em] uppercase"
        >
          Presiona para abrir mi corazón
        </motion.div>
      </motion.div>
    </div>
  );
};

export default StartScreen;
