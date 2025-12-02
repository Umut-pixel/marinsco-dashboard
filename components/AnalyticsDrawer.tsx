import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { cn } from "@/lib/utils";

export interface AnalyticsMetric {
  label: string;
  value: number;
  percentage: number;
}

export interface AnalyticsSection {
  title: string;
  helper?: string;
  metrics: AnalyticsMetric[];
}

export interface AnalyticsPayload {
  title: string;
  description: string;
  sections: AnalyticsSection[];
}

interface AnalyticsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type: "cargo" | "fleet";
  data: AnalyticsPayload | null;
}

export function AnalyticsDrawer({
  open,
  onOpenChange,
  type,
  data,
}: AnalyticsDrawerProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "fixed inset-y-0 right-0 left-auto top-0 h-full w-full max-w-md translate-x-0 translate-y-0 rounded-none border-l border-border bg-background shadow-2xl data-[state=open]:animate-in data-[state=open]:slide-in-from-right data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right"
        )}
      >
        <DialogHeader className="text-left">
          <DialogTitle className="text-lg font-semibold">
            {type === "cargo" ? "Cargo Column Insights" : "Fleet Column Insights"}
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            {data?.description ??
              "Aggregated overview of the latest rows in this panel."}
          </p>
        </DialogHeader>

        <div className="mt-4 flex h-[calc(100%-4rem)] flex-col overflow-y-auto pr-1">
          {data?.sections.map((section) => (
            <div key={section.title} className="mb-6 rounded-xl border border-border/60 p-4">
              <div className="mb-3">
                <p className="text-sm font-semibold">{section.title}</p>
                {section.helper && (
                  <p className="text-xs text-muted-foreground">{section.helper}</p>
                )}
              </div>
              {section.metrics.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">No signals yet.</p>
              ) : (
                <div className="space-y-2">
                  {section.metrics.map((metric) => (
                    <div key={metric.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{metric.label}</span>
                        <span className="font-semibold text-foreground">
                          {metric.value}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-muted/60">
                        <div
                          className="h-2 rounded-full bg-sea-green transition-all"
                          style={{ width: `${metric.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
          {(!data || data.sections.length === 0) && (
            <p className="text-sm text-muted-foreground">
              We need more rows to build analytics for this column set.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}


