import React, { useEffect, useState } from 'react';
import { MousePointer2 } from 'lucide-react';
import { cn } from '../lib/utils';

export function VirtualCursor() {
  const [pos, setPos] = useState({ x: 0.5, y: 0.5 });
  const [gesture, setGesture] = useState('Scanning...');
  
  // Smoothing state
  const targetPos = React.useRef({ x: 0.5, y: 0.5 });
  const currentPos = React.useRef({ x: 0.5, y: 0.5 });

  const gestureRef = React.useRef('Scanning...');
  const lastClickTime = React.useRef(0);

  useEffect(() => {
    const handleMove = (e: any) => {
      const { x, y, gesture: newGesture } = e.detail;
      targetPos.current = { x, y };
      setGesture(newGesture);
      
      const isNowClicking = newGesture.includes('Pinch');
      const wasClicking = gestureRef.current.includes('Pinch');
      
      if (isNowClicking && !wasClicking && Date.now() - lastClickTime.current > 500) {
         // Trigger click
         const screenX = x * window.innerWidth;
         const screenY = y * window.innerHeight;
         const elem = document.elementFromPoint(screenX, screenY) as HTMLElement | null;
         if (elem) {
            // Emulate click
            elem.click();
            // Show some visual feedback or log
            console.log("Virtual click on", elem.tagName, elem.className);
         }
         lastClickTime.current = Date.now();
      }
      
      gestureRef.current = newGesture;
    };

    window.addEventListener('handCursorMove', handleMove);
    return () => window.removeEventListener('handCursorMove', handleMove);
  }, []);

  useEffect(() => {
    let animationFrameId: number;
    
    // Smooth easing
    const ease = 0.3; // Higher = faster
    
    const updateCursor = () => {
      currentPos.current.x += (targetPos.current.x - currentPos.current.x) * ease;
      currentPos.current.y += (targetPos.current.y - currentPos.current.y) * ease;
      
      setPos({ x: currentPos.current.x, y: currentPos.current.y });
      animationFrameId = requestAnimationFrame(updateCursor);
    };
    
    updateCursor();
    return () => cancelAnimationFrame(animationFrameId);
  }, []);

  // Screen bounds calculation
  const screenX = pos.x * (typeof window !== 'undefined' ? window.innerWidth : 1000);
  const screenY = pos.y * (typeof window !== 'undefined' ? window.innerHeight : 800);

  const isClicking = gesture.includes('Pinch');
  const isMoving = gesture.includes('Move') || gesture.includes('Tracking...');

  // Render outside of normal react tree if doing it globally
  return (
    <div 
      className={cn(
        "fixed pointer-events-none z-[9999] transition-transform duration-75",
        isClicking ? "scale-90 text-primary" : "scale-100 text-accent"
      )}
      style={{
        left: `${screenX}px`,
        top: `${screenY}px`,
        transform: `translate(-50%, -50%)`,
        opacity: gesture === "No Hand Detected" || gesture === "Scanning..." ? 0 : 1
      }}
    >
      <div className="relative">
        <MousePointer2 className={cn("w-8 h-8 drop-shadow-lg", isClicking ? "fill-primary text-primary" : "fill-accent/20 text-accent")} />
        <div className={cn(
            "absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded text-[10px] uppercase font-bold",
            isClicking ? "bg-primary/20 text-primary border border-primary/30" : "bg-black/50 text-white backdrop-blur-md"
        )}>
          {gesture.split('(')[0].trim()}
        </div>
      </div>
    </div>
  );
}
