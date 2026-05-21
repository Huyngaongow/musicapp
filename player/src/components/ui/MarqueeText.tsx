import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface MarqueeTextProps {
  text: string;
  className?: string;
  style?: React.CSSProperties;
}

export function MarqueeText({ text, className = '', style = {} }: MarqueeTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [contentWidth, setContentWidth] = useState(0);

  useEffect(() => {
    const checkOverflow = () => {
      if (containerRef.current && textRef.current) {
        const containerWidth = containerRef.current.clientWidth;
        const textWidth = textRef.current.scrollWidth;
        setIsOverflowing(textWidth > containerWidth);
        setContentWidth(textWidth);
      }
    };
    
    // Check after a tiny delay to ensure font is loaded/rendered
    const timer = setTimeout(checkOverflow, 50);
    window.addEventListener('resize', checkOverflow);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', checkOverflow);
    };
  }, [text]);

  return (
    <div 
      ref={containerRef} 
      className={`overflow-hidden whitespace-nowrap w-full ${className}`}
      style={{ ...style, position: 'relative' }}
    >
      <motion.div
        animate={isOverflowing ? { x: [0, -contentWidth - 32] } : { x: 0 }}
        transition={isOverflowing ? {
          duration: (contentWidth + 32) / 30, // speed based on width
          repeat: Infinity,
          ease: 'linear',
        } : {}}
        className="inline-flex items-center"
        style={{ width: isOverflowing ? 'max-content' : '100%' }}
      >
        <span ref={textRef} className={isOverflowing ? "pr-8" : "w-full text-center truncate"}>
          {text}
        </span>
        {isOverflowing && (
          <span className="pr-8">
            {text}
          </span>
        )}
      </motion.div>
    </div>
  );
}
