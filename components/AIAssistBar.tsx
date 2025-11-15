"use client";

import { motion } from "motion/react";
import { Sparkles, Waves } from "lucide-react";
import { Button } from "@/components/ui/button";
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
            <motion.div
              animate={
                isRippling
                  ? {
                      scale: [1, 1.2, 1.4],
                      opacity: [0.8, 0.4, 0],
                    }
                  : {}
              }
              transition={{ duration: 1, ease: "easeOut" }}
              className="absolute inset-0 rounded-lg bg-sea-green/30"
            />
            <Button
              onClick={handleMatch}
              className={cn(
                "relative bg-sea-green hover:bg-sea-green/90 text-white px-6 py-2 rounded-lg font-medium shadow-lg shadow-sea-green/20",
                "transition-all duration-200"
              )}
            >
              <motion.span
                animate={isRippling ? { scale: [1, 1.1, 1] } : {}}
                className="flex items-center gap-2"
              >
                <Waves className="h-4 w-4" />
                Match via AI
              </motion.span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
