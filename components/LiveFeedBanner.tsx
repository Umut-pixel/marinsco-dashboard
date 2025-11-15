"use client";

import { motion, AnimatePresence } from "motion/react";
import { AlertCircle, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { gsap } from "gsap";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface LiveFeedItem {
  id: string;
  message: string;
  timestamp: string;
}

interface LiveFeedBannerProps {
  items?: LiveFeedItem[];
}

export function LiveFeedBanner({ items = [] }: LiveFeedBannerProps) {
  const [visibleItems, setVisibleItems] = useState<LiveFeedItem[]>([]);
  const [dismissedItems, setDismissedItems] = useState<Set<string>>(
    new Set()
  );

  useEffect(() => {
    if (items.length > 0) {
      const latestItem = items[items.length - 1];
      if (!dismissedItems.has(latestItem.id)) {
        setVisibleItems([latestItem]);
        
        // GSAP fade-in animation after item is added
        const timer = setTimeout(() => {
          const bannerElement = document.querySelector(`[data-banner-id="${latestItem.id}"]`);
          if (bannerElement) {
            gsap.fromTo(
              bannerElement,
              { opacity: 0, y: -50 },
              { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }
            );
          }
        }, 10);
        
        const autoHideTimer = setTimeout(() => {
          const bannerElement = document.querySelector(`[data-banner-id="${latestItem.id}"]`);
          if (bannerElement) {
            gsap.to(bannerElement, {
              opacity: 0,
              y: -50,
              duration: 0.3,
              ease: "power2.in",
              onComplete: () => setVisibleItems([]),
            });
          } else {
            setVisibleItems([]);
          }
        }, 5000);
        return () => {
          clearTimeout(timer);
          clearTimeout(autoHideTimer);
        };
      }
    }
  }, [items, dismissedItems]);

  const handleDismiss = (id: string) => {
    setDismissedItems((prev) => new Set(prev).add(id));
    setVisibleItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
      <AnimatePresence>
        {visibleItems.map((item) => (
          <div
            key={item.id}
            data-banner-id={item.id}
            className="pointer-events-auto"
          >
            <div className="mx-auto max-w-7xl px-6 pt-4">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    className="flex items-center justify-between gap-4 rounded-lg border border-sea-green/30 bg-card/95 backdrop-blur-sm p-4 shadow-lg cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sea-green/10">
                        <AlertCircle className="h-4 w-4 text-sea-green" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {item.message}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.timestamp}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDismiss(item.id);
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </motion.div>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>New Cargo Available</AlertDialogTitle>
                    <AlertDialogDescription>
                      {item.message}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Dismiss</AlertDialogCancel>
                    <AlertDialogAction>View Details</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
