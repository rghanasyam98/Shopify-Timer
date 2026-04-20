import { render } from "preact";
import { Countdown } from "./Countdown";
import "./widget.css";

type Mount = HTMLElement & { __shpyMounted?: boolean };

function mountAll() {
  const mounts = document.querySelectorAll<Mount>(".shpy-countdown-mount");
  mounts.forEach((el) => {
    if (el.__shpyMounted) return;
    el.__shpyMounted = true;
    const proxyUrl = el.dataset.proxyUrl;
    if (!proxyUrl) return;
    render(<Countdown proxyUrl={proxyUrl} />, el);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mountAll);
} else {
  mountAll();
}

// Re-mount on Shopify theme editor block changes
document.addEventListener("shopify:section:load", mountAll);
