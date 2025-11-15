"use client";

import {
  Building2,
  Users,
  DollarSign,
  LayoutDashboard,
  Bell,
  CheckSquare,
  Mail,
  FileText,
  Workflow,
  Zap,
  Star,
  Package,
  Ship,
  ChevronDown,
  Search,
  FileIcon,
  Play,
  Folder,
  Grid3x3,
  Heart,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { Sidebar as SidebarComponent, SidebarBody, SidebarLink } from "@/components/ui/sidebar";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";

interface SidebarItem {
  label: string;
  icon: React.ElementType;
  active?: boolean;
  badge?: string;
  shortcut?: string;
}

interface SidebarSection {
  title?: string;
  items: SidebarItem[];
  collapsible?: boolean;
}

type ExpandedSectionsKey = "automations" | "favorites" | "records";

const getSectionKey = (title: string): ExpandedSectionsKey | null => {
  const key = title.toLowerCase().replace(" ", "") as ExpandedSectionsKey;
  if (key === "automations" || key === "favorites" || key === "records") {
    return key;
  }
  return null;
};

export function Sidebar() {
  const [activeItem, setActiveItem] = useState("cargo");
  const [expandedSections, setExpandedSections] = useState<Record<ExpandedSectionsKey, boolean>>({
    automations: false,
    favorites: true,
    records: true,
  });

  const sections: SidebarSection[] = [
    {
      items: [
        { label: "Notifications", icon: Bell },
        { label: "Tasks", icon: CheckSquare },
        { label: "Emails", icon: Mail },
        { label: "Reports", icon: FileText },
      ],
    },
    {
      title: "Automations",
      items: [
        { label: "Workflows", icon: Workflow },
        { label: "Sequences", icon: Zap },
      ],
      collapsible: true,
    },
    {
      title: "Favorites",
      items: [
        { label: "Onboarding pipeline", icon: Star },
        { label: "Top of funnel", icon: LayoutDashboard },
        { label: "RevOps workflows", icon: Workflow },
      ],
      collapsible: true,
    },
    {
      title: "Records",
      items: [
        { label: "Companies", icon: Building2 },
        { label: "People", icon: Users },
        { label: "Deals", icon: DollarSign, active: activeItem === "deals" },
        { label: "Workspaces", icon: Grid3x3 },
        { label: "Partnerships", icon: Heart },
        { label: "Cargo", icon: Package, active: activeItem === "cargo" },
        { label: "Fleet", icon: Ship, active: activeItem === "fleet" },
      ],
      collapsible: true,
    },
  ];

  const toggleSection = (sectionTitle: string) => {
    const key = getSectionKey(sectionTitle);
    if (key) {
      setExpandedSections((prev) => ({
        ...prev,
        [key]: !prev[key],
      }));
    }
  };

  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <SidebarComponent open={sidebarOpen} setOpen={setSidebarOpen}>
      <SidebarBody
        className="justify-between gap-10 border-r bg-card"
      >
        <div className="flex flex-1 flex-col overflow-x-hidden overflow-y-auto">
          {/* Header */}
          <div className="flex h-14 items-center justify-between border-b px-4 mb-4">
            {sidebarOpen ? (
              <>
                <div className="flex items-center gap-2">
                  <div className="h-5 w-5 shrink-0 rounded bg-black dark:bg-white flex items-center justify-center">
                    <FileIcon className="h-3 w-3 text-white dark:text-black" />
                  </div>
                  <span className="font-bold text-base text-gray-900">Marinsco</span>
                  <ChevronDown className="h-4 w-4 text-gray-500" />
                </div>
                <Plus className="h-4 w-4 text-gray-500 cursor-pointer" />
              </>
            ) : (
              <div className="h-5 w-5 shrink-0 rounded bg-black dark:bg-white flex items-center justify-center">
                <FileIcon className="h-3 w-3 text-white dark:text-black" />
              </div>
            )}
          </div>

          {/* Quick Actions */}
          {sidebarOpen && (
            <div className="mb-6 px-2">
              <Button
                variant="outline"
                className="w-full justify-between h-9 text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 border-gray-200"
              >
                <div className="flex items-center gap-2">
                  <Search className="h-5 w-5 font-bold" />
                  <span>Quick actions</span>
                </div>
                <span className="text-xs text-gray-400 font-medium">⌘K</span>
              </Button>
            </div>
          )}

          <div className="flex flex-col gap-1 px-2">
            {sections.map((section, sectionIndex) => {
              const sectionKey = section.title ? getSectionKey(section.title) : null;
              const isExpanded =
                !section.collapsible ||
                (sectionKey ? expandedSections[sectionKey] : true);

              return (
                <div key={sectionIndex} className="mb-3">
                  {section.title && (
                    <button
                      onClick={() =>
                        section.collapsible && section.title
                          ? toggleSection(section.title)
                          : undefined
                      }
                      className="flex w-full items-center gap-2 px-2 py-1.5 text-[11px] font-semibold text-gray-500 uppercase tracking-wider hover:text-gray-700"
                    >
                      <ChevronDown
                        className={cn(
                          "h-3 w-3 transition-transform",
                          !isExpanded && "-rotate-90"
                        )}
                      />
                      {sidebarOpen && <span>{section.title}</span>}
                    </button>
                  )}

                  {isExpanded && (
                    <div className="space-y-0.5">
                      {section.items.map((item, itemIndex) => {
                        const Icon = item.icon;
                        const isActive =
                          item.active ||
                          (item.label.toLowerCase() === activeItem);

                        return (
                          <SidebarLink
                            key={itemIndex}
                            link={{
                              label: item.label,
                              href: "#",
                              icon: (
                                <div className="shrink-0 flex items-center justify-center w-5 h-5">
                                  <Icon
                                    className={cn(
                                      "h-5 w-5 font-bold",
                                      isActive
                                        ? "text-gray-900"
                                        : "text-gray-700"
                                    )}
                                  />
                                </div>
                              ),
                            }}
                            className={cn(
                              "px-2 py-1.5 text-[14px] transition-colors rounded-md font-semibold",
                              sidebarOpen ? "" : "justify-center",
                              isActive
                                ? "bg-gray-100 text-gray-900 font-semibold"
                                : "text-gray-800 hover:bg-gray-50 font-semibold"
                            )}
                            onClick={(e) => {
                              e.preventDefault();
                              if (item.label === "Cargo" || item.label === "Fleet" || item.label === "Deals") {
                                setActiveItem(item.label.toLowerCase());
                              }
                            }}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </SidebarBody>
    </SidebarComponent>
  );
}


