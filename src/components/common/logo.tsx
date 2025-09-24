import React from 'react';
import { ShieldCheck } from 'lucide-react';

interface LogoProps {
  className?: string;
  iconSize?: number;
  textSize?: string;
}

export function Logo({ className, iconSize = 32, textSize = "text-2xl" }: LogoProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <ShieldCheck size={iconSize} className="text-primary" />
      <span className={`font-sans font-semibold ${textSize} text-foreground`}>
        <span className="text-primary">RAK</span>-Site Safety Services
      </span>
    </div>
  );
}
