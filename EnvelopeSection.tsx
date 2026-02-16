
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Heart, MailOpen, Volume2 } from 'lucide-react';

interface Props {
  prose: string;
  onComplete: () => void;
}

enum Step {
  CLOSED,
  SHATTERING,
  OPENING_FLAP,
  SHOWING_LETTER,
  FOLDING_EXIT
}

const EnvelopeSection: React.FC<Props> = ({ prose, onComplete }) => {
  const [currentStep, setCurrentStep] = useState<Step>(Step.CLOSED);
  const [hasReachedEnd, setHasReachedEnd] = useState(false);
  const [isAudioStarted, setIsAudioStarted] = useState(false);
  const [showCascade, setShowCascade] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const currentNodes = useRef<AudioNode[]>([]);
  const heartbeatTimer = useRef<number | null>(null);

  const stopAllAudio = () => {
    currentNodes.current.forEach(node => {
      try { (node as any).stop?.(); } catch(e) {}
    });
    currentNodes.current = [];
    if (heartbeatTimer.current) {
      window.clearInterval(heartbeatTimer.current);
      heartbeatTimer.current = null;
    }
  };

  const playHeartbeatTick = (ctx: AudioContext) => {
    const playPulse = (freq: number, startTime: number, volume: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + startTime);
      osc.frequency.exponentialRampToValueAtTime(freq / 2, ctx.currentTime + startTime + 0.1);
      
      gain.gain.setValueAtTime(0, ctx.currentTime + startTime);
      gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startTime + 0.15);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + startTime);
      osc.stop(ctx.currentTime + startTime + 0.2);
    };

    playPulse(70, 0, 0.012);
    playPulse(60, 0.15, 0.01);
  };

  const startHeartbeat = (ctx: AudioContext) => {
    if (heartbeatTimer.current) return;
    heartbeatTimer.current = window.setInterval(() => {
      playHeartbeatTick(ctx);
    }, 1500); 
  };

  const initAmbientAudio = (ctx: AudioContext) => {
    startHeartbeat(ctx);
  };

  const playPaperRustleSound = (ctx: AudioContext) => {
    const bufferSize = ctx.sampleRate * 0.3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(2000, ctx.currentTime);
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  };

  const playPaperSlideSound = (ctx: AudioContext) => {
    const bufferSize = ctx.sampleRate * 1.5;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(3000, ctx.currentTime + 1.2);
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.02, ctx.currentTime + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  };

  const playFoldSnapSound = (ctx: AudioContext) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.08);
  };

  const playClosingSound = (ctx: AudioContext) => {
    stopAllAudio();
    const notes = [440, 329.63, 277.18, 220]; 
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.1);
      gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.1);
      gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + i * 0.1 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.1);
      osc.stop(ctx.currentTime + i * 0.1 + 1);
    });
  };

  useEffect(() => {
    const initAudio = () => {
      try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioContext();
        audioContextRef.current = ctx;
        if (ctx.state !== 'suspended') initAmbientAudio(ctx);
        setIsAudioStarted(true);
      } catch (e) {}
    };
    initAudio();
    return () => stopAllAudio();
  }, []);

  const playShatterSound = () => {
    if (!audioContextRef.current) return;
    const ctx = audioContextRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(130, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.1);
  };

  const handleOpen = () => {
    if (currentStep === Step.CLOSED) {
      if (audioContextRef.current) playPaperRustleSound(audioContextRef.current);
      playShatterSound();
      if ("vibrate" in navigator) navigator.vibrate([10, 50, 10]);
      setCurrentStep(Step.SHATTERING);
      setTimeout(() => {
        setCurrentStep(Step.OPENING_FLAP);
        if (audioContextRef.current) playPaperSlideSound(audioContextRef.current);
        setTimeout(() => {
          setCurrentStep(Step.SHOWING_LETTER);
          setShowCascade(true);
          stopAllAudio(); 
          setTimeout(() => setShowCascade(false), 5000);
        }, 1300); 
      }, 500);
    }
  };

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    if (scrollTop + clientHeight >= scrollHeight - 35) setHasReachedEnd(true);
  };

  const handleClose = () => {
    if (audioContextRef.current) playFoldSnapSound(audioContextRef.current);
    if ("vibrate" in navigator) navigator.vibrate(50);
    if (audioContextRef.current) playClosingSound(audioContextRef.current);
    setCurrentStep(Step.FOLDING_EXIT);
    setTimeout(() => {
      if (audioContextRef.current) audioContextRef.current.close();
      onComplete();
    }, 1200);
  };

  const matrixShatterParticles = Array.from({ length: 24 });
  const cascadeHearts = Array.from({ length: 20 });

  return (
    <div className="relative w-full h-full flex items-center justify-center perspective-2000 overflow-hidden bg-[#0a0a0a]">
      
      <AnimatePresence>
        {showCascade && (
          <div className="absolute inset-0 z-[60] pointer-events-none overflow-hidden">
            {cascadeHearts.map((_, i) => (
              <motion.div
                key={i}
                initial={{ y: -50, x: `${Math.random() * 100}%`, opacity: 0, scale: 0.5, rotate: 0 }}
                animate={{ 
                  y: '110vh', 
                  opacity: [0, 1, 1, 0], 
                  scale: [0.5, 1, 1.2, 0.8],
                  x: [`${Math.random() * 100}%`, `${(Math.random() * 100) + (Math.random() * 20 - 10)}%`],
                  rotate: [0, 180, 360]
                }}
                transition={{ 
                  duration: 3 + Math.random() * 2, 
                  delay: Math.random() * 2,
                  ease: "linear"
                }}
                className="absolute text-rose-400"
              >
                <Heart size={16 + Math.random() * 24} fill="currentColor" className="drop-shadow-[0_0_8px_rgba(244,63,94,0.6)]" />
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {(currentStep === Step.CLOSED || currentStep === Step.OPENING_FLAP || currentStep === Step.SHATTERING) && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.5 }} 
            animate={{ 
              opacity: currentStep === Step.CLOSED ? [0.1, 0.2, 0.1] : 0.15, 
              scale: currentStep === Step.CLOSED ? [0.9, 1.1, 0.9] : 1 
            }} 
            exit={{ opacity: 0, scale: 1.2 }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-[20%] w-64 h-8 bg-rose-900/40 blur-3xl rounded-full"
          />
        )}
      </AnimatePresence>
      
      <AnimatePresence>
        {(currentStep !== Step.SHOWING_LETTER) && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0, y: 50 }}
            animate={{ 
              scale: currentStep === Step.CLOSED ? [1, 1.04, 1] : 1, 
              opacity: (currentStep === Step.OPENING_FLAP || currentStep === Step.SHATTERING) ? 0.9 : 1,
              y: currentStep === Step.CLOSED ? [0, -4, 0] : (currentStep === Step.OPENING_FLAP || currentStep === Step.SHATTERING) ? -20 : 0
            }}
            exit={{ scale: 1.5, opacity: 0, y: -200 }}
            transition={{ 
              scale: currentStep === Step.CLOSED ? { duration: 2.5, repeat: Infinity, ease: "easeInOut" } : { duration: 0.6 },
              y: currentStep === Step.CLOSED ? { duration: 2.5, repeat: Infinity, ease: "easeInOut" } : { duration: 0.8, type: "spring", stiffness: 60 }
            }}
            className="relative w-80 h-56 md:w-[520px] md:h-[340px] z-10"
          >
            <div className="absolute inset-0 bg-[#fdfaf5] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.7)] rounded-sm overflow-hidden border border-stone-200/50">
              <div className="absolute inset-0 bg-stone-300 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/linen-paper.png')]" />
              
              {currentStep === Step.OPENING_FLAP && (
                <motion.div
                  initial={{ y: 0, opacity: 0, scale: 0.9 }}
                  animate={{ y: -160, opacity: 1, scale: 0.96 }}
                  transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute left-[5%] right-[5%] h-[90%] bg-white shadow-md z-10"
                >
                  <div className="w-full h-full bg-[#fffdfa] border border-stone-100 p-6 opacity-30 flex flex-col gap-3">
                    <div className="h-2 w-3/4 bg-stone-200 rounded" />
                    <div className="h-2 w-1/2 bg-stone-200 rounded" />
                    <div className="h-2 w-2/3 bg-stone-200 rounded" />
                  </div>
                </motion.div>
              )}

              <div className="absolute inset-0 z-20 pointer-events-none">
                <div className="absolute bottom-0 w-full h-full bg-gradient-to-t from-[#f5f0e8] to-[#eee7da] shadow-inner" style={{ clipPath: 'polygon(0% 100%, 50% 50%, 100% 100%)' }} />
                <div className="absolute left-0 w-full h-full bg-gradient-to-r from-[#eee7da] to-[#e4ddd0]" style={{ clipPath: 'polygon(0% 0%, 50% 50%, 0% 100%)' }} />
                <div className="absolute right-0 w-full h-full bg-gradient-to-l from-[#eee7da] to-[#e4ddd0]" style={{ clipPath: 'polygon(100% 0%, 50% 50%, 100% 100%)' }} />
              </div>

              <motion.div
                initial={{ rotateX: 0 }}
                animate={{ rotateX: currentStep === Step.OPENING_FLAP || currentStep === Step.FOLDING_EXIT ? 160 : 0 }}
                transition={{ duration: 1.1, ease: [0.65, 0, 0.35, 1] }}
                style={{ transformOrigin: "top", zIndex: 30, backfaceVisibility: 'hidden' }}
                className="absolute top-0 w-full h-full bg-[#e8e2d6] cursor-pointer"
                onClick={handleOpen}
              >
                <div className="w-full h-full shadow-lg bg-gradient-to-b from-[#eee7da] to-[#dcd4c6]" style={{ clipPath: 'polygon(0% 0%, 50% 55%, 100% 0%)' }}>
                   <div className="absolute inset-0 opacity-15 bg-[url('https://www.transparenttextures.com/patterns/linen-paper.png')]" />
                </div>
                
                <div className="absolute top-[40%] left-1/2 -translate-x-1/2 w-32 h-32 flex items-center justify-center pointer-events-none z-40">
                  <AnimatePresence>
                    {currentStep === Step.SHATTERING && matrixShatterParticles.map((_, i) => (
                      <motion.div 
                        key={i} 
                        initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                        animate={{ 
                          x: (Math.random() - 0.5) * 250, 
                          y: [0, -60, 180],
                          opacity: [1, 1, 0],
                          rotate: Math.random() * 360,
                          scale: [1, 1.2, 0.8]
                        }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        className="absolute text-rose-500 font-hacker text-[10px] select-none font-bold"
                        style={{ textShadow: '0 0 5px rgba(244,63,94,0.6)' }}
                      >
                        {Math.random() > 0.5 ? '1' : '0'}
                      </motion.div>
                    ))}
                  </AnimatePresence>

                  <AnimatePresence mode="wait">
                    {currentStep === Step.CLOSED ? (
                      <motion.div key="seal" whileHover={{ scale: 1.15 }}
                        animate={{ scale: [1, 1.1, 1], boxShadow: ["0 0 0px rgba(244,63,94,0)", "0 0 40px rgba(244,63,94,0.2)", "0 0 0px rgba(244,63,94,0)"] }}
                        transition={{ duration: 3, repeat: Infinity }}
                        className="relative w-16 h-16 bg-rose-700 rounded-full flex items-center justify-center shadow-2xl border-[3px] border-rose-800/80 pointer-events-auto"
                        onClick={(e) => { e.stopPropagation(); handleOpen(); }}
                      >
                         <Heart fill="white" size={28} className="text-white drop-shadow-md" />
                      </motion.div>
                    ) : (currentStep === Step.SHATTERING && (
                      <div className="relative w-16 h-16">
                        <motion.div initial={{ x: 0 }} animate={{ x: -140, rotate: -120, opacity: 0 }} transition={{ duration: 0.8 }}
                          className="absolute inset-0 bg-rose-700 rounded-full border-[3px] border-rose-800/80 overflow-hidden"
                          style={{ clipPath: 'polygon(0% 0%, 50% 0%, 45% 100%, 0% 100%)' }}
                        />
                        <motion.div initial={{ x: 0 }} animate={{ x: 140, rotate: 120, opacity: 0 }} transition={{ duration: 0.8 }}
                          className="absolute inset-0 bg-rose-700 rounded-full border-[3px] border-rose-800/80 overflow-hidden"
                          style={{ clipPath: 'polygon(50% 0%, 100% 0%, 100% 100%, 55% 100%)' }}
                        />
                      </div>
                    ))}
                  </AnimatePresence>
                </div>
              </motion.div>
            </div>
            {currentStep === Step.CLOSED && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: [0.3, 0.7, 0.3] }} transition={{ duration: 3, repeat: Infinity }}
                className="absolute -bottom-16 w-full text-center text-rose-200/30 font-sans text-[10px] tracking-[0.8em] uppercase font-light"
              >
                Toca mi sello para entrar
              </motion.p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {currentStep === Step.SHOWING_LETTER && (
          <motion.div
            initial={{ 
              scale: 0.6, 
              y: 250, 
              opacity: 0, 
              rotateX: -45, 
              scaleY: 0.1 
            }}
            animate={{ 
              scale: 1, 
              y: 0, 
              opacity: 1, 
              rotateX: 0, 
              scaleY: 1 
            }}
            exit={{ scale: 0.9, y: -100, opacity: 0 }}
            transition={{ 
              type: "spring", 
              damping: 15, 
              stiffness: 40, 
              mass: 1.2,
              duration: 1.8 
            }}
            style={{ originY: 1 }}
            className="absolute z-50 w-[94%] max-w-2xl h-[92vh] bg-[#fffdfa] rounded-sm shadow-[0_80px_200px_-50px_rgba(0,0,0,1)] flex flex-col border border-stone-200"
          >
            <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/paper-fibers.png')]" />
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-rose-50 via-rose-500 to-rose-50" />
            
            <div ref={scrollRef} onScroll={handleScroll} className="flex-1 overflow-y-auto p-12 md:p-24 custom-scrollbar z-10 relative">
              <div className="absolute top-8 right-8 opacity-5">
                <Heart size={180} className="text-rose-900 rotate-12" />
              </div>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ delay: 0.8, duration: 1.5 }} 
                className="prose-container relative"
              >
                <p className="font-decorative text-stone-900 text-4xl md:text-6xl leading-[1.8] md:leading-[1.7] whitespace-pre-wrap">{prose}</p>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 40 }}
                animate={hasReachedEnd ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
                transition={{ duration: 2.5, delay: 0.5, ease: "easeOut" }}
                className="mt-32 pt-16 border-t border-stone-100/40 flex justify-end"
              >
                <div className="text-right relative">
                  <p className="font-sans text-rose-600 text-xl font-semibold">Tuyo por siempre,</p>
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={hasReachedEnd ? { opacity: 1 } : { opacity: 0 }}
                    transition={{ delay: 0.8, duration: 1 }}
                    className="font-sans text-stone-800 text-xl mt-1 pr-1 font-bold"
                  >
                    Nahuel
                  </motion.p>
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={hasReachedEnd ? { width: "120%" } : { width: 0 }}
                    transition={{ delay: 1.4, duration: 1.2, ease: "easeInOut" }}
                    className="absolute -bottom-2 right-0 h-[2px] bg-gradient-to-l from-rose-400 to-transparent rounded-full"
                  />
                  <p className="font-sans text-[10px] tracking-[0.5em] uppercase text-stone-400 mt-8 font-bold opacity-60">Tu compañero eterno</p>
                </div>
              </motion.div>
              <div className="h-24" />

              {hasReachedEnd && (
                <>
                  <motion.div 
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute bottom-0 right-0 w-24 h-24 pointer-events-none"
                    style={{ 
                      background: 'linear-gradient(135deg, transparent 50%, rgba(255,255,255,0.8) 50%, rgba(0,0,0,0.05) 55%)',
                      boxShadow: '-10px -10px 20px rgba(0,0,0,0.05)'
                    }}
                  />
                   <motion.div 
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute bottom-0 left-0 w-24 h-24 pointer-events-none"
                    style={{ 
                      background: 'linear-gradient(225deg, transparent 50%, rgba(255,255,255,0.8) 50%, rgba(0,0,0,0.05) 55%)',
                      boxShadow: '10px -10px 20px rgba(0,0,0,0.05)'
                    }}
                  />
                </>
              )}
            </div>
            
            <AnimatePresence>
              {hasReachedEnd && (
                <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 }}
                  className="p-10 bg-white/20 backdrop-blur-3xl border-t border-stone-100/20 z-20 flex justify-center"
                >
                  <motion.button whileHover={{ scale: 1.05, y: -6, boxShadow: "0 30px 80px -20px rgba(244,63,94,0.7)" }} whileTap={{ scale: 0.98 }} onClick={handleClose}
                    className="relative w-full max-sm:px-4 py-7 rounded-full overflow-hidden group border border-white/20 shadow-2xl"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-black via-[#310411] to-black transition-all group-hover:brightness-150" />
                    <motion.div animate={{ x: ['-100%', '300%'] }} transition={{ duration: 3.5, repeat: Infinity, ease: "linear", repeatDelay: 1 }}
                      className="absolute inset-0 w-1/4 bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-[45deg]"
                    />
                    <div className="relative flex items-center justify-center gap-6 text-rose-50 font-sans text-[11px] tracking-[1em] uppercase font-light">
                      Cerrar con Amor 
                      <div className="relative">
                        <Heart fill="white" size={18} className="text-white group-hover:scale-150 transition-transform duration-500" />
                        <motion.div animate={{ scale: [1, 2.5, 1], opacity: [0, 0.4, 0] }} transition={{ duration: 2, repeat: Infinity }}
                          className="absolute inset-0 bg-white rounded-full blur-2xl"
                        />
                      </div>
                    </div>
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(244,63,94,0.08); border-radius: 10px; }
        .perspective-2000 { perspective: 2000px; }
        .prose-container p {
          background: linear-gradient(180deg, #1c1917 0%, #78716c 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          filter: drop-shadow(0 2px 2px rgba(0,0,0,0.03));
        }
      `}</style>
    </div>
  );
};

export default EnvelopeSection;
