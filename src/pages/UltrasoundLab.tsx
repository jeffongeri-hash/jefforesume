import { useEffect, useRef } from "react";
import { Helmet } from "react-helmet-async";
import { useLocation, useNavigate } from "react-router-dom";

const windows = new Set([
  "ruq", "luq", "pelvis", "transverse", "cardiac", "plax", "psax", "a4c", "rbase", "lbase",
  "rlung", "llung", "piv", "ij", "ax", "fem",
  "cuff", "biceps", "joint", "cfv", "fv", "pop", "gsv", "ef", "motion", "stenosis", "regurg",
]);

export default function UltrasoundLab() {
  const location = useLocation();
  const navigate = useNavigate();
  const frame = useRef<HTMLIFrameElement>(null);
  const requested = new URLSearchParams(location.search).get("view") || location.hash.slice(1);
  const view = windows.has(requested) ? requested : "ruq";
  const initialView = useRef(view);
  const initialCompare = useRef(new URLSearchParams(location.search).get("compare") === "1");

  useEffect(() => {
    const onView = (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== frame.current?.contentWindow) return;
      if (event.data?.type === "sonolab:compare" && typeof event.data.enabled === "boolean") {
        const search = new URLSearchParams(location.search);
        if ((search.get("compare") === "1") === event.data.enabled) return;
        if (event.data.enabled) search.set("compare", "1");
        else search.delete("compare");
        navigate({ pathname: location.pathname, search: search.toString(), hash: location.hash }, { replace: true });
        return;
      }
      if (event.data?.type !== "sonolab:view" || !windows.has(event.data.view)) return;
      if (event.data.view === view) return;
      const params = new URLSearchParams(location.search);
      params.set("view", event.data.view);
      navigate({ pathname: location.pathname, search: params.toString() }, { replace: true });
    };
    window.addEventListener("message", onView);
    frame.current?.contentWindow?.postMessage({ type: "sonolab:select", view }, window.location.origin);
    return () => window.removeEventListener("message", onView);
  }, [view, location.search, location.pathname, location.hash, navigate]);

  return (
    <main id="main-content" style={{ position: "fixed", inset: 0, background: "#091118" }}>
      <Helmet>
        <title>SonoLab · 3D Ultrasound Lab | Jefney Ongeri, PA-C</title>
        <meta name="description" content="Explore the shoulder, leg veins, cardiac function, FAST and eFAST, peripheral IV access and central line anatomy with linked 3D models, simulated ultrasound and published clinical scans." />
        <link rel="canonical" href="https://jeffongeri.com/ultrasound-lab" />
      </Helmet>
      <iframe
        ref={frame}
        title="SonoLab interactive 3D ultrasound atlas"
        src={`/embeds/sonolab/index.html${initialCompare.current ? "?compare=1" : ""}#${initialView.current}`}
        style={{ display: "block", width: "100%", height: "100%", border: 0 }}
        allowFullScreen
      />
    </main>
  );
}
