import { useEffect, useState } from "react";
import { ChevronLeft, ExternalLink, ShieldCheck } from "lucide-react";

// The hiking tour is sold through Bokun. Instead of drawing Bokun's widget piece by piece, the whole
// Bokun booking page (tour, passengers, calendar, checkout) is opened as ONE page, so every step stays
// in the same page and keeps its own session. The colours and fonts are Bokun's (set in the Bokun account).
// Channel and experience ids come from the live site's Bokun script.
const CHANNEL = "ed004582-f6e4-4e97-937f-928052e2c972";
const EXPERIENCE = "696275";
export const BOKUN_PAGE = `https://widgets.bokun.io/online-sales/${CHANNEL}/experience/${EXPERIENCE}`;

type CapBrowser = { open: (o: { url: string }) => Promise<void> };
type CapWindow = Window & { Capacitor?: { isNativePlatform?: () => boolean; Plugins?: { Browser?: CapBrowser } } };

// In the installed phone app (Capacitor) the page opens in the in-app browser (Android Custom Tabs,
// iPhone SFSafariViewController) over the app, with a Done button back. On the web there is no such
// thing, so the page is framed inside the app instead.
function nativeBrowser(): CapBrowser | null {
  const c = (window as CapWindow).Capacitor;
  return c?.isNativePlatform?.() && c.Plugins?.Browser ? c.Plugins.Browser : null;
}

export function HikingSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [loaded, setLoaded] = useState(false);
  const [native, setNative] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoaded(false);
    const nb = nativeBrowser();
    setNative(!!nb);
    if (nb) nb.open({ url: BOKUN_PAGE }).catch(() => undefined).finally(onClose);
  }, [open, onClose]);

  if (!open || native) return null;
  return (
    <div className="anim-fade absolute inset-0 z-50 flex flex-col bg-ground">
      <div role="dialog" aria-modal="true" aria-label="Hiking tour booking" className="anim-sheet flex min-h-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center gap-2 border-b border-line bg-paper px-3 py-2">
          <button type="button" onClick={onClose} aria-label="Close" className="tap inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-ok"><ChevronLeft size={22} /></button>
          <div className="min-w-0 flex-1"><p className="truncate font-display text-[17px] font-bold leading-tight">Hiking Tour</p><p className="flex items-center gap-1 text-[12px] text-mute"><ShieldCheck size={12} className="shrink-0" />Secure booking by Bokun</p></div>
        </div>
        <div className="relative min-h-0 flex-1 bg-paper">
          <iframe
            data-testid="bokun-frame"
            title="Book the hiking tour"
            src={BOKUN_PAGE}
            onLoad={() => setLoaded(true)}
            allow="payment *; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full border-0"
          />
          {!loaded && <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col gap-3 bg-paper p-4"><span className="skeleton h-40 w-full" /><span className="skeleton h-5 w-2/3" /><span className="skeleton h-12 w-full" /><span className="skeleton h-5 w-1/2" /></div>}
        </div>
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-line bg-paper px-4 py-2 text-[12.5px] text-mute">
          <span>A booking made here is a real booking.</span>
          <a data-testid="bokun-newtab" href={BOKUN_PAGE} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1 font-semibold text-forest underline">Form not showing? Open <ExternalLink size={12} /></a>
        </div>
      </div>
    </div>
  );
}
