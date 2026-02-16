
import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

const MatrixHeart: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const chars = '0123456789'.split('');
    const fontSize = 14;
    const columns = Math.floor(canvas.width / fontSize);
    const drops: number[] = new Array(columns).fill(1);

    const isInHeart = (x: number, y: number) => {
      const nx = (x - canvas.width / 2) / (Math.min(canvas.width, canvas.height) / 4);
      const ny = -(y - canvas.height / 2) / (Math.min(canvas.width, canvas.height) / 4) + 0.2;
      return Math.pow(Math.pow(nx, 2) + Math.pow(ny, 2) - 1, 3) - Math.pow(nx, 2) * Math.pow(ny, 3) < 0;
    };

    const draw = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `${fontSize}px JetBrains Mono`;

      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        const x = i * fontSize;
        const y = drops[i] * fontSize;

        const isHeart = isInHeart(x, y);
        
        if (isHeart) {
          ctx.fillStyle = '#f43f5e'; 
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#f43f5e';
        } else {
          ctx.fillStyle = '#0f172a';
          ctx.shadowBlur = 0;
        }

        ctx.fillText(text, x, y);

        if (y > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    };

    const interval = setInterval(draw, 33);

    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className="w-full h-full relative">
      <canvas ref={canvasRef} className="absolute inset-0" />
      
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="text-center z-10 px-4"
        >
          <h2 className="text-rose-100 font-hacker text-4xl md:text-6xl font-bold tracking-tighter drop-shadow-[0_0_15px_rgba(244,63,94,0.8)]">
            TE AMO, MI AMOR
          </h2>
          <p className="text-rose-400 font-hacker mt-4 tracking-[0.5em] text-xs md:text-sm uppercase">
            Sist. Status: Eternal Connection Established
          </p>
        </motion.div>
      </div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.6 }}
        transition={{ duration: 2, delay: 2.5 }}
        className="absolute bottom-8 left-0 w-full flex justify-center items-center pointer-events-none z-20"
      >
        <p className="font-sans text-[10px] tracking-[0.3em] uppercase text-rose-300 flex items-center gap-2">
          Hecho con <span className="text-rose-500 animate-pulse">❤</span> solo para ti
        </p>
      </motion.div>
    </div>
  );
};

export default MatrixHeart;
