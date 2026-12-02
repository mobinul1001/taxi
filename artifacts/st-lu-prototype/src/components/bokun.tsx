import { useEffect, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { Browser } from "@capacitor/browser";
import { ChevronLeft, ExternalLink, ShieldCheck } from "lucide-react";

// The hiking tour is sold on the client's own site, which already has Bokun's booking button on it. The
// app shows that page as it is, so the button, the booking window and the checkout all behave exactly
// as they do on the live site (Bokun's script runs inside that page, where it expects to run).
export const HIKING_PAGE = "https://stluciantaxiandtours.com/hiking/";

// In the installed phone app (Capacitor) the page opens in the in-app browser (Android Custom Tabs,
// iPhone SFSafariViewController) over the app, with a Done button back. On the web it is framed instead.
const isNative = () => { try { return Capacitor.isNativePlatform(); } catch { return false; } };

export function HikingSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [loaded, setLoaded] = useState(false);
  const [native, setNative] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoaded(false);
    const nat = isNative();
    setNative(nat);
    if (nat) Browser.open({ url: HIKING_PAGE }).catch(() => undefined).finally(onClose);
  }, [open, onClose]);

  if (!open || native) return null;
  return (
    <div className="anim-fade fixed inset-0 z-[60] flex flex-col bg-ground">
      <div role="dialog" aria-modal="true" aria-label="Hiking tours" className="anim-sheet flex min-h-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center gap-2 border-b border-line bg-paper px-3 py-2">
          <button type="button" onClick={onClose} aria-label="Close" className="tap inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-ok"><ChevronLeft size={22} /></button>
          <div className="min-w-0 flex-1"><p className="truncate font-display text-[17px] font-bold leading-tight">Hiking Tours</p><p className="flex items-center gap-1 text-[12px] text-mute"><ShieldCheck size={12} className="shrink-0" />Secure booking by Bokun</p></div>
        </div>
        <div className="relative min-h-0 flex-1 bg-paper">
          <iframe
            data-testid="bokun-frame"
            title="St Lucia hiking tours"
            src={HIKING_PAGE}
            onLoad={() => setLoaded(true)}
            allow="payment *; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full border-0"
          />
          {!loaded && <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col gap-3 bg-paper p-4"><span className="skeleton h-40 w-full" /><span className="skeleton h-5 w-2/3" /><span className="skeleton h-12 w-full" /><span className="skeleton h-5 w-1/2" /></div>}
        </div>
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-line bg-paper px-4 py-2 text-[12.5px] text-mute">
          <span>A booking made here is a real booking.</span>
          <a data-testid="bokun-newtab" href={HIKING_PAGE} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1 font-semibold text-forest underline">Page blank? Open <ExternalLink size={12} /></a>
        </div>
      </div>
    </div>
  );
}
