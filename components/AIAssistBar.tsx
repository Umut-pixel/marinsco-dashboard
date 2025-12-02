"use client";

import { motion } from "motion/react";
import { Sparkles } from "lucide-react";
import { InteractiveHoverButton } from "@/components/ui/interactive-hover-button";
import { cn } from "@/lib/utils";
import { useState, type ReactNode } from "react";

interface AIAssistBarProps {
  onMatchClick?: () => void;
  extraActions?: ReactNode;
}

export function AIAssistBar({ onMatchClick, extraActions }: AIAssistBarProps) {
  const [isRippling, setIsRippling] = useState(false);

  const handleMatch = () => {
    setIsRippling(true);
    setTimeout(() => setIsRippling(false), 1000);
    onMatchClick?.();
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t bg-card/95 backdrop-blur-sm border-border">
      <div className="flex items-center justify-between px-6 py-3">
        <div className="flex items-center gap-3">
          <Sparkles className="h-4 w-4 text-sea-green" />
          <span className="text-sm text-muted-foreground">
            AI-powered matching available
          </span>
        </div>
        <div className="flex items-center gap-2">
          {extraActions}
          <div className="relative">
            <InteractiveHoverButton
              onClick={handleMatch}
              className={cn(
                "w-32 shadow-lg shadow-sea-green/20",
                isRippling && "scale-95 transition-transform"
              )}
            >
              Match
            </InteractiveHoverButton>
          </div>
        </div>
      </div>
    </div>
  );
}
