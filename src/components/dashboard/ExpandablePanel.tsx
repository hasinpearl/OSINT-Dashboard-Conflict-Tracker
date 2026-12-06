import { useState, ReactNode } from "react";
import { ChevronDown, Maximize2, X, type LucideIcon } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";

interface ExpandablePanelProps {
  children: ReactNode;
}

interface PanelTitleProps {
  icon: LucideIcon;
  title: string;
}

export const PanelTitle = ({ icon: Icon, title }: PanelTitleProps) => (
  <div className="flex items-center gap-2">
    <Icon className="h-3.5 w-3.5 shrink-0" />
    <span>{title}</span>
  </div>
);

const HEADER_FADE =
  "[&_.panel-header]:animate-in [&_.panel-header]:fade-in-0 [&_.panel-header]:duration-150 motion-reduce:[&_.panel-header]:animate-none";

export const ExpandablePanel = ({ children }: ExpandablePanelProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [headerOpen, setHeaderOpen] = useState(false);
  const { t } = useLanguage();

  const headerLabel = t(headerOpen ? "panel.hideHeader" : "panel.showHeader");
  const headerHidden = headerOpen ? "" : "[&_.panel-header]:hidden";

  // Lives outside .panel-header, so hiding the bar cannot hide the way back.
  const headerToggle = (position: string) => (
    <button
      type="button"
      aria-expanded={headerOpen}
      aria-label={headerLabel}
      title={headerLabel}
      onClick={() => setHeaderOpen((o) => !o)}
      className={`absolute ${position} flex h-6 w-6 items-center justify-center rounded-sm bg-black/20 hover:bg-black/40 text-white transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-[hsl(var(--brand-accent))]`}
    >
      <ChevronDown
        className={`h-3.5 w-3.5 transition-transform duration-150 ease-out motion-reduce:transition-none ${
          headerOpen ? "rotate-180" : ""
        }`}
      />
    </button>
  );

  if (isExpanded) {
    return (
      <div
        className={`fixed inset-0 bg-background flex flex-col [&_.panel-header]:pe-[88px] ${HEADER_FADE} ${headerHidden}`}
        style={{ zIndex: 9999, isolation: "isolate" }}
      >
        {/* z-20: in RTL the close wrapper spans the whole top edge at z-10 */}
        {headerToggle("top-1 end-14 z-20")}
        <div className="absolute top-3 right-3 z-10 ltr:right-3 rtl:left-3">
          <button
            onClick={() => setIsExpanded(false)}
            className="p-2 rounded-sm bg-card border border-border hover:bg-muted transition-colors"
            title={t("panel.collapse")}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-hidden">{children}</div>
      </div>
    );
  }

  return (
    // LTR reserves 58px: the expand button is physical right-8, so it shares the chevron's side there.
    <div
      className={`relative group h-full ltr:[&_.panel-header]:pe-[58px] rtl:[&_.panel-header]:pe-9 ${HEADER_FADE} ${headerHidden}`}
    >
      {headerToggle("top-1 end-1 z-10")}
      <button
        onClick={() => setIsExpanded(true)}
        className="absolute top-2 right-8 z-10 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-sm bg-black/20 hover:bg-black/40 text-white"
        title={t("panel.expand")}
      >
        <Maximize2 className="h-3.5 w-3.5" />
      </button>
      {children}
    </div>
  );
};
