
"use client";

import React, { useState, useEffect, useRef } from 'react';
import DOTS from 'vanta/dist/vanta.dots.min';
import * as THREE from 'three';

const VantaBackground = ({ children }: { children: React.ReactNode }) => {
  const vantaRef = useRef<HTMLDivElement>(null);
  const [vantaEffect, setVantaEffect] = useState<any>(null);

  useEffect(() => {
    if (!vantaEffect && vantaRef.current) {
      setVantaEffect(DOTS({
        el: vantaRef.current,
        THREE: THREE,
        mouseControls: true,
        touchControls: true,
        gyroControls: false,
        minHeight: 200.00,
        minWidth: 200.00,
        scale: 1.00,
        scaleMobile: 1.00,
        color: 0xac6221,
        color2: 0x4d33d1,
        size: 6.70,
        spacing: 40.00,
        showLines: false
      }));
    }

    return () => {
      if (vantaEffect) vantaEffect.destroy();
    };
  }, [vantaEffect]);

  return (
    <div ref={vantaRef} className="relative">
        <div className="relative z-10">
            {children}
        </div>
    </div>
  );
};

export default VantaBackground;
