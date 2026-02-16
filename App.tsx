
import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import LoadingScreen from './components/LoadingScreen';
import StartScreen from './components/StartScreen';
import EnvelopeSection from './components/EnvelopeSection';
import MatrixHeart from './components/MatrixHeart';
import { generatePoeticProse } from './services/geminiService';

enum AppState {
  LOADING,
  START,
  ENVELOPE,
  HACKER_HEART
}

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.LOADING);
  const [prose, setProse] = useState<string>('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const text = await generatePoeticProse();
        setProse(text);
      } catch (error) {
        console.error("Error generating prose:", error);
        setProse('Amarte no es un evento estático... caminar a tu lado se siente como haber llegado finalmente a casa.');
      } finally {
        // Duración de carga ajustada para una mejor experiencia visual (4.5s < 5s)
        setTimeout(() => setState(AppState.START), 4500);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-black text-white selection:bg-rose-500/30">
      <AnimatePresence mode="wait">
        {state === AppState.LOADING && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50"
          >
            <LoadingScreen />
          </motion.div>
        )}

        {state === AppState.START && (
          <motion.div
            key="start"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setState(AppState.ENVELOPE)}
            className="absolute inset-0 cursor-pointer"
          >
            <StartScreen />
          </motion.div>
        )}

        {state === AppState.ENVELOPE && (
          <motion.div
            key="envelope"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.2, opacity: 0 }}
            className="absolute inset-0 z-10 flex items-center justify-center bg-stone-950"
          >
            <EnvelopeSection 
              prose={prose} 
              onComplete={() => setState(AppState.HACKER_HEART)} 
            />
          </motion.div>
        )}

        {state === AppState.HACKER_HEART && (
          <motion.div
            key="hacker"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 z-0"
          >
            <MatrixHeart />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;
