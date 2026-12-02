import { useEffect, useRef, useState } from "react";
import { ChevronLeft, Mountain, ShieldCheck, Trees, Users } from "lucide-react";
import { Media } from "@/components/art";

// The hiking tour is sold through Bokun, so the booking form is Bokun's own widget. Everything here
// comes from the live site's script: the channel id, the experience id and the loader address.
// The colours and fonts inside the form are drawn by Bokun and are set in the Bokun account (Theme).
const CHANNEL = "ed004582-f6e4-4e97-937f-928052e2c972";
const EXPERIENCE = "696275";
const LOADER = `https://widgets.bokun.io/assets/javascripts/apps/build/BokunWidgetsLoader.js?bookingChannelUUID=${CHANNEL}`;

type BokunWindow = Window & { BokunWidgets?: { load: () => void } };

function loadBokun(): Promise<void> {
  const w = window as BokunWindow;
  if (w.BokunWidgets) { w.BokunWidgets.load(); return Promise.resolve(); }
  return new Promise((resolve, reject) => {
    let el = document.querySelector<HTMLScriptElement>("script[data-bokun-loader]");
    if (!el) {
      el = document.createElement("script");
      el.src = LOADER; el.async = true; el.dataset.bokunLoader = "1";
      document.head.appendChild(el);
    }
    el.addEventListener("load", () => { (window as BokunWindow).BokunWidgets?.load(); resolve(); });
    el.addEventListener("error", () => reject(new Error("blocked")));
  });
}

const drawn = (el: HTMLElement | null) => !!el?.querySelector(".bokunWidget")?.firstElementChild;
const isBokun = (u: unknown) => { try { return /(^|\.)bokun\.io$/.test(new URL(String(u), location.href).hostname); } catch { return false; } };

type CapBrowser = { open: (o: { url: string }) => Promise<void> };
type CapWindow = Window & { Capacitor?: { isNativePlatform?: () => boolean; Plugins?: { Browser?: CapBrowser } } };
// In the installed phone app (Capacitor) the whole Bokun page opens in the in-app browser (Android Custom
// Tabs, iPhone SFSafariViewController) over the app, with a Done button back. A web page has no such thing.
function nativeBrowser(): CapBrowser | null {
  const c = (window as CapWindow).Capacitor;
  return c?.isNativePlatform?.() && c.Plugins?.Browser ? c.Plugins.Browser : null;
}
const PAGE = `https://widgets.bokun.io/online-sales/${CHANNEL}/experience/${EXPERIENCE}`;

export function HikingSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  const [native, setNative] = useState(false);
  useEffect(() => {
    if (!open) return undefined;
    const nb = nativeBrowser();
    setNative(!!nb);
    if (nb) { nb.open({ url: PAGE }).catch(() => undefined).finally(onClose); return undefined; }
    setState("loading");
    loadBokun().catch(() => setState("failed"));
    const t = window.setTimeout(() => { if (!drawn(box.current)) setState("failed"); }, 8000);
    // The form draws its own frame; the moment it appears the loading note can go.
    const mo = new MutationObserver(() => { if (drawn(box.current)) setState("ready"); });
    if (box.current) mo.observe(box.current, { childList: true, subtree: true });
    // Bokun opens the checkout in a new browser tab. Squeezed into a frame inside the phone the checkout
    // loses its form (it was tried twice), so while this sheet is open the checkout takes the whole
    // window instead and the browser's back button comes back to the app.
    const toCheckout = (u: string) => { try { (window.top ?? window).location.assign(u); } catch { window.location.assign(u); } };
    const realOpen = window.open;
    window.open = ((url?: string | URL, ...rest: unknown[]) => {
      if (url && isBokun(url)) { toCheckout(String(url)); return null; }
      return (realOpen as (...a: unknown[]) => Window | null).call(window, url, ...rest);
    }) as typeof window.open;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a[target=_blank]") as HTMLAnchorElement | null;
      if (a && isBokun(a.href)) { e.preventDefault(); toCheckout(a.href); }
    };
    document.addEventListener("click", onClick, true);
    return () => { window.clearTimeout(t); mo.disconnect(); window.open = realOpen; document.removeEventListener("click", onClick, true); };
  }, [open, onClose]);

  // draw whichever Bokun widget is on screen (the calendar, or the checkout after it)
  useEffect(() => {
    if (!open) return undefined;
    const t = window.setTimeout(() => { loadBokun().catch(() => undefined); }, 50);
    return () => window.clearTimeout(t);
  }, [open]);
  if (!open || native) return null;
  const chips: [typeof Users, string][] = [[Users, "Private guided"], [Mountain, "Gros Piton"], [Trees, "Rainforest trails"]];
  return (
    <div className="anim-fade fixed inset-0 z-[60] flex flex-col bg-ground">
      <div role="dialog" aria-modal="true" aria-label="Hiking tour" className="anim-sheet flex min-h-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center gap-2 border-b border-line bg-paper px-3 py-2">
          <button type="button" onClick={onClose} aria-label="Close" className="tap inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-ok"><ChevronLeft size={22} /></button>
          <div className="min-w-0 flex-1"><p className="truncate font-display text-[17px] font-bold leading-tight">Hiking Tour</p><p className="flex items-center gap-1 text-[12px] text-mute"><ShieldCheck size={12} className="shrink-0" />Secure booking by Bokun</p></div>
        </div>
          <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">
            <div className="relative h-[132px] shrink-0 overflow-hidden">
              <div className="absolute inset-0"><Media kind="forest" /></div>
              <div className="absolute inset-0 bg-gradient-to-t from-green-night/85 via-green-night/25 to-transparent" />
              <div className="absolute inset-x-4 bottom-3 text-white">
                <p className="font-display text-[20px] font-bold leading-tight">St Lucia Hiking Tours</p>
                <ul className="mt-1.5 flex flex-wrap gap-1.5">{chips.map(([I, t]) => <li key={t} className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-[11.5px] font-semibold backdrop-blur-sm"><I size={12} />{t}</li>)}</ul>
              </div>
            </div>
            <div className="px-3 pb-6 pt-3">
              <p className="mb-2 px-1 text-[12.5px] leading-snug text-mute">Pick a date and group size. This is Bokun's live booking form, so a booking made here is a real booking.</p>
              <div className="relative overflow-hidden rounded-2xl border border-line bg-paper p-1 shadow-card">
                <div ref={box} className="min-h-[360px]">
                  <div className="bokunWidget" data-src={`https://widgets.bokun.io/online-sales/${CHANNEL}/experience/${EXPERIENCE}`} />
                </div>
                {state === "loading" && <div aria-hidden className="pointer-events-none absolute inset-1 flex flex-col gap-3 bg-paper p-4"><span className="skeleton h-5 w-1/2" /><span className="skeleton h-40 w-full" /><span className="skeleton h-5 w-2/3" /><span className="skeleton h-12 w-full" /></div>}
              </div>
              {state === "loading" && <p className="mt-3 text-center text-[12.5px] text-mute">Loading the booking form...</p>}
              {state === "failed" && <p role="status" className="mt-3 rounded-lg bg-warn px-3 py-2.5 text-[13.5px] font-medium text-warn-ink">The booking form did not load. It may be blocked by the browser or an ad blocker.</p>}
            </div>
          </div>
      </div>
    </div>
  );
}
