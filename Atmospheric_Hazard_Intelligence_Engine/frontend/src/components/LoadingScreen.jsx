import { useEffect, useState } from 'react';

export default function LoadingScreen({ onComplete }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(onComplete, 500);
          return 100;
        }
        return prev + 5;
      });
    }, 40);
    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[100] bg-[var(--bg-base)] flex flex-col items-center justify-center">
      <div className="relative">
        {/* Animated pulsing ring */}
        <div className="absolute inset-0 w-24 h-24 -m-4 border-2 border-[var(--accent-green)] rounded-full animate-ping opacity-20"></div>
        <div className="w-16 h-16 rounded-xl bg-[var(--accent-green)] flex items-center justify-center text-[var(--bg-base)] font-black text-3xl shadow-lg shadow-emerald-500/20">
          A
        </div>
      </div>
      
      <div className="mt-8 text-center space-y-3">
        <h3 className="text-[var(--text-primary)] font-bold text-lg tracking-widest uppercase">AHIE</h3>
        <p className="text-[var(--text-muted)] text-[10px] font-bold uppercase tracking-[0.2em] pulse-dot">Initializing Systems...</p>
      </div>

      <div className="mt-12 w-48 h-1 bg-[var(--bg-surface)] rounded-full overflow-hidden border border-[var(--border)]">
        <div 
          className="h-full bg-gradient-to-r from-emerald-500 to-blue-500 transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        ></div>
      </div>
    </div>
  );
}
