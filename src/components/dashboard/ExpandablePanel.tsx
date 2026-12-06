import { useEffect, useRef, useState, ReactNode } from "react";
import { Maximize2, X, type LucideIcon } from "lucide-react";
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

/** Inside the bar, a click on one of these is a use of the control, not a request to fold the bar. */
const INTERACTIVE = "a, button, input, select, textarea, label, [role='button']";

/**
 * A panel whose title bar is folded away until the panel is used, and which
 * can fill the screen.
 *
 * One tree in both states, only the classes change: the children used to sit
 * at a different position when expanded, so React remounted them and every
 * live TV stream restarted and every scroll position was lost.
 *
 * The header row carries the class `panel-header`. At rest it is folded to
 * nothing (see `.panel-shell` in index.css) and the body has the whole card:
 * no reserved band, and no control floating over the content. A click or a
 * touch anywhere on the panel, or keyboard focus arriving in it, slides the
 * bar open inside the card: title, status and controls, with the full-screen
 * button in the space the bar keeps for it at its end. A click outside the
 * panel, or on an empty part of the bar, folds it again.
 *
 * The bar answers to `click`, not `pointerdown`: opening it moves the body
 * down, and moving it between press and release would carry the link under
 * the pointer away before the click landed.
 *
 * Full screen always shows the bar: the close button lives in it.
 * The expanded root carries `panel-expanded`, which a panel can style against.
 */
export const ExpandablePanel = ({ children }: ExpandablePanelProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [headerOpen, setHeaderOpen] = useState(false);
  const { t } = useLanguage();
  const rootRef = useRef<HTMLDivElement>(null);
  // Set by the panel's own click handler, read by the document's: a click in a
  // menu the panel portals to <body> is still a click in the panel.
  const clickedInside = useRef(false);

  const barShown = headerOpen || isExpanded;

  useEffect(() => {
    if (!headerOpen) return;
    const onDocumentClick = () => {
      if (clickedInside.current) {
        clickedInside.current = false;
        return;
      }
      setHeaderOpen(false);
    };
    document.addEventListener("click", onDocumentClick);
    return () => document.removeEventListener("click", onDocumentClick);
  }, [headerOpen]);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    clickedInside.current = true;
    if (!headerOpen) {
      setHeaderOpen(true);
      return;
    }
    const target = e.target as Element;
    if (target.closest?.(".panel-header") && !target.closest(INTERACTIVE)) setHeaderOpen(false);
  };

  // Only focus that came from the keyboard opens the bar. A mouse press also
  // focuses what it lands on, and opening then would move the body before the
  // click was released; the click handler opens it for the pointer instead.
  const handleFocus = (e: React.FocusEvent<HTMLDivElement>) => {
    let fromKeyboard = false;
    try {
      fromKeyboard = (e.target as Element).matches(":focus-visible");
    } catch {
      // A browser without :focus-visible: the click handler still opens the bar.
    }
    if (fromKeyboard) setHeaderOpen(true);
  };

  const handleBlur =(e: React.FocusEvent<HTMLDivElement>) => {
    const next = e.relatedTarget as Node | null;
    if (next && !rootRef.current?.contains(next)) setHeaderOpen(false);
  };

  const expandLabel = t(isExpanded ? "panel.collapse" : "panel.expand");

  return (
    <div
      ref={rootRef}
      data-header={barShown ? "open" : "closed"}
      onClick={handleClick}
      onFocus={handleFocus}
      onBlur={handleBlur}
      className={`panel-shell ${
        isExpanded
          ? "panel-expanded fixed inset-0 bg-background flex flex-col p-2 lg:p-3 [&_.panel-header]:pe-14"
          : "relative h-full [&_.panel-header]:pe-11"
      }`}
      style={isExpanded ? { zIndex: 9999, isolation: "isolate" } : undefined}
    >
      {/* Belongs to the bar: it appears with it and sits in the space the bar
          keeps at its end. Folded, it is invisible and takes no pointer, but
          stays in the tab order so the keyboard can reach a panel and open it. */}
      <button
        type="button"
        onClick={() => setIsExpanded((v) => !v)}
        className={`absolute z-10 flex items-center justify-center border border-[hsl(var(--brand-accent))] bg-[hsl(var(--brand-accent)/0.15)] text-[hsl(var(--brand-accent))] transition-[opacity,background-color] duration-200 hover:bg-[hsl(var(--brand-accent)/0.3)] motion-reduce:transition-none ${
          isExpanded ? "top-4 end-5 h-8 w-8 rounded-lg lg:top-5 lg:end-6" : "top-[10px] end-2.5 h-7 w-7 rounded-md"
        } ${barShown ? "opacity-100" : "pointer-events-none opacity-0"}`}
        title={expandLabel}
        aria-label={expandLabel}
      >
        {isExpanded ? <X className="h-4 w-4" /> : <Maximize2 className="h-3.5 w-3.5" />}
      </button>
      <div className={isExpanded ? "flex-1 overflow-hidden" : "h-full"}>{children}</div>
    </div>
  );
};
