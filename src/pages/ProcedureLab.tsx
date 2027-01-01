import { Helmet } from "react-helmet-async";
import { Link, useLocation } from "react-router-dom";

const modules = new Set(["knee-asp", "elbow-asp", "hip-asp", "shoulder-asp", "ankle-asp", "wrist-asp", "finger-asp", "toe-asp", "abscess", "ian", "infraorbital", "mental", "hip-red", "knee-red", "patella-red", "elbow-red", "shoulder-red", "ankle-red", "finger-red", "wrist-red", "nursemaid", "lp", "rsi", "ng", "iv", "blood", "rabies", "special-ac", "special-sc", "special-druj", "special-mid", "special-cmc", "special-sub", "special-tn", "special-cc", "special-tmt", "special-tmj", "special-pub", "special-si", "special-facet", "wound-care"]);
const pages = {
  "/procedure-lab": { title: "Procedure Lab — Emergency Medicine", defaultView: "knee-asp", description: "Interactive emergency medicine procedure anatomy, specialist joints, synthetic ultrasound localization and wound care for trained clinicians. Educational diagrams, not diagnostic scans or procedural depth guides." },
  "/joint-aspiration-lab": { title: "Joint Aspiration & Ultrasound Lab", defaultView: "knee-asp", description: "Explore joint aspiration anatomy, specialist joint compartments and synthetic ultrasound localization. For trained clinicians; not live imaging or a procedural depth guide." },
  "/wound-care-lab": { title: "Wound Dressing & Hemostasis Lab", defaultView: "wound-care", description: "Compare wound dressings, hemostasis mechanisms and literature summaries with interactive educational diagrams. Not a substitute for clinical assessment or institutional protocols." },
};

export default function ProcedureLab() {
  const location = useLocation();
  const page = pages[location.pathname as keyof typeof pages] || pages["/procedure-lab"];
  const requested = new URLSearchParams(location.search).get("view") || location.hash.slice(1);
  const view = modules.has(requested) ? requested : page.defaultView;
  return (
    <main id="main-content" style={{ position: "fixed", inset: 0, background: "#091118", display: "flex", flexDirection: "column" }}>
      <Helmet>
        <title>{page.title} | Jefney Ongeri, PA-C</title>
        <meta name="description" content={page.description} />
        <link rel="canonical" href={`https://jeffongeri.com${location.pathname}`} />
      </Helmet>
      <div className="bg-background text-foreground px-3 py-1 text-sm"><Link to="/professional">← Clinical Resources</Link></div>
      <iframe title={page.title} src={`/embeds/procedure-lab/index.html#${view}`} style={{ display: "block", width: "100%", flex: 1, minHeight: 0, border: 0 }} allowFullScreen />
    </main>
  );
}
