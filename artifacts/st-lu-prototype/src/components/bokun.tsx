import { useEffect, useRef, useState } from "react";
import { Sheet } from "@/components/bits";

// The hiking tour is sold through Bokun, so the booking form is Bokun's own widget. Everything here
// comes from the live site's script: the channel id, the experience id and the loader address.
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

export function HikingSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "failed">("loading");
  useEffect(() => {
    if (!open) return;
    setState("loading");
    loadBokun().catch(() => setState("failed"));
    // the script can load fine and the form still never draw (an ad blocker, a blocked frame)
    const t = window.setTimeout(() => { if (!box.current?.querySelector("iframe")) setState("failed"); }, 8000);
    return () => window.clearTimeout(t);
  }, [open]);
  return (
    <Sheet open={open} onClose={onClose} title="Hiking tour">
      <p className="-mt-2 mb-3 text-[13.5px] leading-snug text-mute">Private guided hike with pickup. This form is Bokun's live booking form, so a booking made here is a real booking.</p>
      <div ref={box} className="min-h-[320px]">
        <div className="bokunWidget" data-src={`https://widgets.bokun.io/online-sales/${CHANNEL}/experience/${EXPERIENCE}`} />
      </div>
      {state === "failed" && <p role="status" className="mt-3 rounded-lg bg-warn px-3 py-2.5 text-[13.5px] font-medium text-warn-ink">The booking form did not load. It may be blocked by the browser or an ad blocker.</p>}
      {state === "loading" && <p className="mt-3 text-center text-[13px] text-mute">Loading the booking form...</p>}
      <button type="button" onClick={onClose} className="tap mt-4 min-h-12 w-full rounded-lg border border-line-strong bg-paper font-semibold">Close</button>
    </Sheet>
  );
}
