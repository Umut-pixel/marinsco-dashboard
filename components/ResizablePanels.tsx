"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { GripVertical } from "lucide-react";

interface ResizablePanelsProps {
  leftPanel: React.ReactNode;
  rightPanel: React.ReactNode;
  defaultLeftWidth?: number;
  minLeftWidth?: number;
  minRightWidth?: number;
}

export function ResizablePanels({
  leftPanel,
  rightPanel,
  defaultLeftWidth = 50,
  minLeftWidth = 30,
  minRightWidth = 30,
}: ResizablePanelsProps) {
  const [leftWidth, setLeftWidth] = useState(defaultLeftWidth);
  const [isResizing, setIsResizing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback(() => {
    setIsResizing(true);
  }, []);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isResizing || !containerRef.current) return;

      const container = containerRef.current;
      const rect = container.getBoundingClientRect();
      const newLeftWidth =
        ((e.clientX - rect.left) / rect.width) * 100;

      if (
        newLeftWidth >= minLeftWidth &&
        newLeftWidth <= 100 - minRightWidth
      ) {
        setLeftWidth(newLeftWidth);
      }
    },
    [isResizing, minLeftWidth, minRightWidth]
  );

  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
    
    // Snap to nearest point: 20%, 50%, 80%
    const snapPoints = [20, 50, 80];
    const closest = snapPoints.reduce((prev, curr) => 
      Math.abs(curr - leftWidth) < Math.abs(prev - leftWidth) ? curr : prev
    );
    
    if (Math.abs(leftWidth - closest) < 10) {
      setLeftWidth(closest);
    }
  }, [leftWidth]);

  useEffect(() => {
    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";

      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      };
    }
  }, [isResizing, handleMouseMove, handleMouseUp]);

  return (
    <div ref={containerRef} className="flex h-full w-full gap-0">
      <div
        className="h-full overflow-hidden flex flex-col"
        style={{ 
          flex: leftWidth === 50 ? "1 1 0" : "0 0 auto",
          width: leftWidth === 50 ? "auto" : `${leftWidth}%`,
          minWidth: 0,
        }}
      >
        {leftPanel}
      </div>
      <div
        className="group relative flex h-full w-[1px] shrink-0 cursor-col-resize items-center justify-center transition-colors hover:bg-primary/50 bg-gray-200 border-l border-gray-200 drop-shadow-[0_0_8px_rgba(0,0,0,0.03)] dark:bg-border z-10"
        onMouseDown={handleMouseDown}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <GripVertical className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
      <div
        className="h-full overflow-hidden flex flex-col"
        style={{ 
          flex: leftWidth === 50 ? "1 1 0" : "0 0 auto",
          width: leftWidth === 50 ? "auto" : `${100 - leftWidth}%`,
          minWidth: 0,
        }}
      >
        {rightPanel}
      </div>
    </div>
  );
}

