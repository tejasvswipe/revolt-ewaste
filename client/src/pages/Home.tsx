// Evidence Brutalism: left-anchored rails, hard ink borders, signal teal proof states, and physical-to-digital storytelling.
import { useRef, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { trpc } from "@/lib/trpc";
import { ArrowDownRight, ArrowRight, Check, ChevronDown, FileText, Menu, ScanLine, ShieldCheck, UploadCloud, X } from "lucide-react";

import { Link } from "wouter";

const kioskVisual = "/manus-storage/revolt-kiosk-ad_c15a79f8.png";
const mark = "/manus-storage/revolt-logo-black-white-transparent_03e12a00.png";

const stages = [
  { id: "01", title: "Identify", text: "Serial-level registration begins at intake.", meta: "ASSET ID / QR / METADATA" },
  { id: "02", title: "Custody", text: "Timestamped handoffs keep the chain visible.", meta: "HANDOFF / LOCATION / OWNER" },
  { id: "03", title: "Verify", text: "Sanitization status is recorded against the asset.", meta: "WIPE / CHECK / EXCEPTION" },
  { id: "04", title: "Evidence", text: "A certificate and recovery record close the loop.", meta: "CERTIFICATE / HANDOFF / REPORT" },
];

const triggers = [
  ["01", "Employee offboarding", "A departing employee leaves behind hardware requiring controlled disposition."],
  ["02", "Hardware refresh", "Fleet refresh cycles can create a batch of retired assets with no clear chain."],
  ["03", "Office consolidation", "Closures and relocations trigger concentrated disposal events."],
  ["04", "Audit pressure", "Teams need defensible evidence after an asset leaves their control."],
];

function EvidenceVault() {
  const { user, loading } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string>("");
  const filesQuery = trpc.evidenceFiles.list.useQuery(undefined, { enabled: Boolean(user) });
  const upload = trpc.evidenceFiles.upload.useMutation({
    onSuccess: () => { setStatus("Stored in evidence vault"); filesQuery.refetch(); },
    onError: (error) => setStatus(error.message || "Upload failed"),
  });
  const handleFile = (file?: File) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { setStatus("Maximum file size is 10 MB"); return; }
    const allowed = ["application/pdf", "image/png", "image/jpeg", "image/webp", "text/plain", "text/csv"];
    if (!allowed.includes(file.type)) { setStatus("Use PDF, PNG, JPEG, WEBP, TXT, or CSV files"); return; }
    setStatus("Preparing secure upload…");
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const dataBase64 = result.includes(",") ? result.split(",")[1] : result;
      upload.mutate({ fileName: file.name, mimeType: file.type as "application/pdf", sizeBytes: file.size, dataBase64 });
    };
    reader.onerror = () => setStatus("Could not read that file");
    reader.readAsDataURL(file);
  };
  return <section className="border-b-2 border-[#101313] bg-[#18d7c1] py-20"><div className="container"><div className="grid gap-10 lg:grid-cols-[.75fr_1.25fr] lg:items-start"><div><div className="eyebrow mb-5">09 / File Storage</div><h2 className="display text-5xl md:text-7xl">PUT PROOF<br /><span className="text-[#f3f0e8]">IN THE</span><br />VAULT.</h2><p className="mt-7 max-w-[350px] text-sm leading-relaxed">A private evidence drop for pilot documents, certificates, and asset records. Files are stored as secure objects; the database keeps only metadata and storage references.</p></div><div className="border-2 border-[#101313] bg-[#f3f0e8] p-5 shadow-[9px_9px_0_#101313]"><div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#101313] pb-4"><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center border-2 border-[#101313] bg-[#101313] text-[#18d7c1]"><UploadCloud size={19} /></span><div><div className="text-sm font-extrabold uppercase">Evidence vault</div><div className="mono text-[9px] uppercase tracking-[.1em] text-[#149f92]">Private / authenticated / max 10 MB</div></div></div>{user && <span className="mono text-[9px] font-bold uppercase text-[#149f92]">{user.email || "SIGNED IN"}</span>}</div>{loading ? <div className="py-10 text-sm">Checking session…</div> : !user ? <div className="flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between"><p className="max-w-[420px] text-sm leading-relaxed">Sign in to upload pilot evidence and view the files connected to your account.</p><button onClick={() => startLogin()} className="pressable inline-flex items-center justify-center gap-2 border-2 border-[#101313] bg-[#e8f05a] px-5 py-3 text-xs font-bold uppercase shadow-[5px_5px_0_#101313]">Sign in to continue <ArrowRight size={15} /></button></div> : <><button type="button" onClick={() => inputRef.current?.click()} disabled={upload.isPending} className="pressable mt-6 flex w-full items-center justify-between border-2 border-[#101313] bg-[#fffdf7] p-5 text-left shadow-[5px_5px_0_#101313] disabled:opacity-60"><span><span className="block text-sm font-extrabold uppercase">{upload.isPending ? "Uploading securely…" : "Choose evidence file"}</span><span className="mono mt-2 block text-[9px] uppercase tracking-[.08em] text-[#4f5753]">PDF / image / text · max 10 MB</span></span><UploadCloud size={22} /></button><input ref={inputRef} type="file" className="hidden" accept=".pdf,.png,.jpg,.jpeg,.webp,.txt,.csv" onChange={(event) => handleFile(event.target.files?.[0])} />{status && <div className={`mono mt-4 border-2 border-[#101313] p-3 text-[10px] font-bold uppercase ${status.includes("Stored") ? "bg-[#18d7c1]" : "bg-[#e8f05a]"}`}>{status}</div>}<div className="mt-7"><div className="eyebrow mb-3">Stored files / your account</div>{filesQuery.isLoading ? <div className="text-sm">Loading file index…</div> : filesQuery.data?.length ? <div className="space-y-2">{filesQuery.data.map((file) => <a key={file.id} href={file.storageUrl} target="_blank" rel="noreferrer" className="flex items-center justify-between border-t border-[#101313]/30 py-3 text-sm hover:text-[#149f92]"><span className="flex min-w-0 items-center gap-3"><FileText size={15} /><span className="truncate font-bold">{file.fileName}</span></span><span className="mono ml-4 shrink-0 text-[9px] uppercase text-[#149f92]">Open</span></a>)}</div> : <div className="border-t border-[#101313]/30 pt-3 text-sm text-[#4f5753]">No evidence files stored yet.</div>}</div></>}</div></div></div></section>;
}

function CTA({ children, inverted = false, onClick }: { children: React.ReactNode; inverted?: boolean; onClick?: () => void }) {
  return <button onClick={onClick} className={`pressable inline-flex items-center gap-3 border-2 border-[#101313] px-5 py-3 text-[13px] font-bold uppercase tracking-[.08em] ${inverted ? "bg-[#101313] text-[#f3f0e8] shadow-[6px_6px_0_#18d7c1]" : "bg-[#18d7c1] text-[#101313] shadow-[6px_6px_0_#101313]"}`}>{children}<ArrowRight size={16} /></button>;
}

export default function Home() {
  // The useAuth hook provides authentication state.
  // To implement login/logout, call logout(), or start login from an event
  // handler: onClick={() => startLogin()} (imported from "@/const"). Never call
  // startLogin() during render (no href={startLogin()}) — it mints a one-time
  // nonce cookie and must run only at the moment of navigation.
  let { user, loading, error, isAuthenticated, logout } = useAuth();

  const [activeStage, setActiveStage] = useState(1);
  const [menuOpen, setMenuOpen] = useState(false);
  const [faq, setFaq] = useState<number | null>(0);
  const scrollTo = (id: string) => { document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); setMenuOpen(false); };
  const pilot = () => window.location.assign("/contact#pilot");

  return <main className="noise min-h-screen bg-[#f3f0e8]">
    <header className="sticky top-0 z-50 border-b-2 border-[#101313] bg-[#f3f0e8]/95 backdrop-blur-sm">
      <div className="container flex h-[72px] items-center justify-between gap-6">
        <button className="flex items-center gap-3" onClick={() => scrollTo("top")} aria-label="Back to top">
          <img src={mark} alt="" className="h-9 w-9 object-contain" /><span className="text-[17px] font-extrabold tracking-[-.06em]">ReVolt<span className="text-[#149f92]">.ai</span></span>
        </button>
<nav className="hidden items-center gap-7 md:flex">
          {[['01', 'Why now', 'problem'], ['02', 'Workflow', 'workflow'], ['03', 'Evidence', 'evidence'], ['04', 'Kiosk', 'kiosk']].map(([n, label, id]) => <button key={id} onClick={() => scrollTo(id)} className="pressable nav-index mono text-[10px] font-bold uppercase tracking-[.14em] transition-colors hover:text-[#149f92]"><span className="mr-2 text-[#149f92]">{n}</span>{label}</button>)}
          <Link href="/contact" className="brutal-chip">Contact</Link>
        </nav>
        <div className="flex items-center gap-4"><button className="pressable hidden border-2 border-[#101313] bg-[#e8f05a] px-4 py-2 text-[11px] font-bold uppercase tracking-[.1em] shadow-[4px_4px_0_#101313] transition-transform hover:translate-x-[2px] hover:translate-y-[2px] sm:block" onClick={pilot}>Request a pilot</button><button className="pressable md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen}>{menuOpen ? <X /> : <Menu />}</button></div>
      </div>
      {menuOpen && <div className="container border-t-2 border-[#101313] py-4 md:hidden">{[["01", "Why now", "problem"], ["02", "Workflow", "workflow"], ["03", "Evidence", "evidence"], ["04", "Kiosk", "kiosk"]].map(([n, label, id]) => <button key={id} onClick={() => scrollTo(id)} className="pressable mono block border-b border-[#101313]/30 py-3 text-left text-xs font-bold uppercase"><span className="mr-3 text-[#149f92]">{n}</span>{label}</button>)}</div>}
    </header>

    <section id="top" className="border-b-2 border-[#101313] bg-[#101313] text-[#f3f0e8]">
      <div className="container grid  items-center gap-10 py-16 lg:grid-cols-[.84fr_1.16fr] lg:py-20">
        <div className="relative z-10 max-w-[620px]">
          <p className="mb-5 font-semibold text-[#18d7c1]">IT asset retirement · Pilot prototype</p>
          <h1 className="text-[clamp(2.6rem,5vw,5rem)] font-bold leading-[1.02] tracking-tight">What happened to this laptop after pickup?</h1>
          <p className="my-6 max-w-lg text-lg text-[#d8dedb]">A retired laptop can still have a useful life. Our pilot tracks custody and erasure so teams can assess reuse, repair or responsible material recovery.</p>
          <CTA onClick={pilot}>Discuss a pilot</CTA>
        </div>
        <article className="border-l-4 border-[#18d7c1] bg-[#f3f0e8] p-6 text-[#101313] sm:p-10">
          <p className="mono text-sm">Sample record · RV-2026-000184</p>
          <h2 className="my-4 text-3xl font-bold">Retired laptop</h2>
          <dl className="space-y-3 border-y border-black/20 py-5">
            <dt>Last recorded handoff</dt><dd className="font-bold">Processing team received the device</dd>
            <dt>Erasure review</dt><dd className="font-bold">Verification recorded · Certificate planned</dd>
          </dl>
          <details className="mt-4"><summary className="cursor-pointer py-2 font-bold">Inspect custody event</summary><p className="py-2">Sample event EVD-003 records the transfer from collection to processing on 14 August. The certificate is a separate step.</p></details>
          <button className="mt-3 underline" onClick={() => scrollTo("evidence")}>View full sample timeline</button>
        </article>
      </div>
    </section>

    <section id="problem" className="relative border-b-2 border-[#101313] bg-[#f3f0e8] py-20"><div className="section-rail">01 / TRIGGER EVENT / RISK REGISTER</div><div className="container"><div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr]"><div><div className="eyebrow mb-5">01 / The moment the problem happens</div><h2 className="display text-5xl md:text-7xl">RETIRED<br />DEVICES<br /><span className="text-[#149f92]">STILL RISK.</span></h2></div><div><p className="max-w-[560px] text-2xl font-bold leading-tight">Retired devices don't stop being a risk when they leave the desk.</p><Link href="/contact" className="brutal-cta mt-7 inline-flex w-fit items-center gap-3 bg-[#101313] px-5 py-3 text-xs font-extrabold uppercase tracking-[.1em] text-[#f3f0e8] shadow-[6px_6px_0_#18d7c1]">Contact the team <ArrowRight size={16} className="text-[#18d7c1]" /></Link><div className="mt-10 grid gap-3 sm:grid-cols-2">{triggers.map(([num, title, text]) => <article key={num} className="pressable border-2 border-[#101313] bg-[#f3f0e8] p-5 shadow-[5px_5px_0_#101313]"><div className="mono mb-8 text-xs font-bold text-[#149f92]">{num} / TRIGGER</div><h3 className="text-lg font-extrabold uppercase leading-tight">{title}</h3><p className="mt-3 text-sm leading-relaxed text-[#4f5753]">{text}</p></article>)}</div></div></div></div></section>

    <section id="workflow" className="relative border-b-2 border-[#101313] bg-[#f3f0e8] py-24"><div className="section-rail">02 / CONTROLLED WORKFLOW / ACTIVE RECORD</div><div className="container"><div className="mb-14 flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><div className="eyebrow mb-5 text-[#149f92]">02 / Controlled workflow</div><h2 className="display max-w-[700px] text-5xl md:text-7xl">DISPOSAL<br />BECOMES<br /><span className="text-[#149f92]">CONTROL.</span></h2></div><p className="max-w-[290px] text-sm leading-relaxed">From collection and custody to verified erasure and compliant recovery, every step is structured.</p></div><div className="grid border-l-2 border-t-2 border-[#101313] md:grid-cols-4">{stages.map((stage, i) => <button key={stage.id} onClick={() => setActiveStage(i)} className={`pressable border-b-2 border-r-2 border-[#101313] p-5 text-left transition-colors ${activeStage === i ? "bg-[#18d7c1]" : "bg-[#fffdf7] hover:bg-[#e8f05a]"}`}><div className="flex items-start justify-between"><span className="mono text-sm font-bold">{stage.id}</span><ArrowDownRight size={18} /></div><h3 className="mt-16 text-xl font-extrabold uppercase">{stage.title}</h3><p className="mt-3 min-h-[54px] text-sm leading-relaxed">{stage.text}</p><div className="mono mt-8 border-t border-[#101313]/40 pt-3 text-[9px] font-bold tracking-[.08em]">{stage.meta}</div></button>)}</div><div className="mt-10 grid gap-6 lg:grid-cols-[1fr_1.2fr]"><div className="border-2 border-[#101313] bg-[#101313] p-7 text-[#f3f0e8] shadow-[8px_8px_0_#18d7c1]"><div className="eyebrow text-[#18d7c1]">Active step / {stages[activeStage].id}</div><div className="mt-12 flex items-end justify-between"><div><div className="display text-5xl">{stages[activeStage].title}</div><p className="mt-4 max-w-[340px] text-sm text-[#c8cbc2]">{stages[activeStage].text}</p></div><ScanLine className="h-16 w-16 text-[#18d7c1]" /></div></div><div className="grid-paper flex items-center border-2 border-[#101313] p-7"><div className="max-w-[500px]"><div className="eyebrow mb-4">The operating principle</div><p className="text-3xl font-extrabold leading-tight">Secure <span className="text-[#149f92]">→</span> Serialize <span className="text-[#149f92]">→</span> Verify <span className="text-[#149f92]">→</span> Recover</p><p className="mt-5 text-sm leading-relaxed text-[#4f5753]">ReVolt turns retired hardware from an uncontrolled risk into an auditable workflow.</p></div></div></div></div></section>

    <section id="evidence" className="relative border-b-2 border-[#101313] bg-[#101313] py-24 text-[#f3f0e8]"><div className="section-rail section-rail-dark">03 / EVIDENCE LAYER / SERIAL TRAIL</div><div className="container"><div className="grid gap-12 lg:grid-cols-[.75fr_1.25fr]"><div><div className="eyebrow mb-5 text-[#18d7c1]">03 / Product — the evidence layer</div><h2 className="display text-5xl md:text-7xl">EVERY ASSET<br />LEAVES AN<br /><span className="text-[#18d7c1]">EVIDENCE TRAIL.</span></h2><p className="mt-8 max-w-[390px] text-sm leading-relaxed text-[#c8cbc2]">The physical asset creates the event. The evidence layer preserves the proof.</p></div><div className="border-2 border-[#f3f0e8] bg-[#f3f0e8] text-[#101313] shadow-[10px_10px_0_#e8f05a]"><div className="flex items-center justify-between border-b-2 border-[#101313] px-5 py-4"><span className="flex items-center gap-2 mono text-[10px] font-bold uppercase tracking-[.12em]"><img src={mark} alt="" className="h-4 w-4 object-contain" /> Asset timeline / simulated</span><span className="flex items-center gap-2 mono text-[10px] text-[#149f92]"><Check size={14} /> VERIFIED</span></div><div className="p-6">{["Device identified", "Custody event 01", "Custody event 02", "Erasure verification", "Certificate generated", "Recovery / handoff"].map((event, i) => <div key={event} className="relative flex gap-5 pb-7 last:pb-0"><div className="relative flex w-4 justify-center"><div className={`z-10 mt-1 h-4 w-4 border-2 border-[#101313] ${i < 4 ? "bg-[#18d7c1]" : "bg-[#e8f05a]"}`} />{i < 5 && <div className="absolute top-5 h-full w-[2px] bg-[#101313]" />}</div><div className="flex-1 border-b border-[#101313]/20 pb-4 last:border-0"><div className="flex items-center justify-between gap-4"><h3 className="text-sm font-extrabold uppercase">{event}</h3><span className="mono text-[9px] text-[#149f92]">{i < 4 ? "RECORDED" : "PLANNED"}</span></div><div className="mono mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[9px] uppercase tracking-[.08em] text-[#4f5753]"><span>RV-2026-000184</span><span>2026-08-{12 + i} / 14:2{i}</span><span>REF / EVD-{String(i + 1).padStart(3, "0")}</span></div></div></div>)}</div></div></div></div></section>

    <section id="kiosk" className="relative border-b-2 border-[#101313] bg-[#f3f0e8] py-24"><div className="section-rail">04 / PHYSICAL CONTROL POINT / PROTOTYPE</div><div className="container"><div className="grid items-center gap-12 lg:grid-cols-[1.15fr_.85fr]"><div className="order-2 lg:order-1"><div className="overflow-hidden border-2 border-[#101313] bg-[#101313] shadow-[10px_10px_0_#e8f05a]"><img src={kioskVisual} alt="ReVolt AI smart e-waste recycling kiosk" className="h-auto max-h-[520px] w-full object-contain" /></div><p className="mono mt-5 text-[10px] font-bold uppercase tracking-[.12em]">Prototype direction / smart kiosk / physical control point</p></div><div className="order-1 lg:order-2"><div className="eyebrow mb-5">04 / Scaling hook</div><h2 className="display text-5xl md:text-7xl">THE<br /><span className="text-[#e8f05a]">SMART</span><br />KIOSK</h2><p className="mt-8 max-w-[420px] text-xl font-bold leading-tight">The proposed kiosk records a device at drop-off so its next handler can trace where it came from.</p><div className="mt-8 space-y-4">{[["DECENTRALIZED INTAKE", "Assets collected at the point of origin."], ["INSTANT IDENTIFICATION", "Device scanned and registered immediately."], ["DIGITAL TWIN", "Every asset receives a digital record."], ["LOWER FRICTION", "A shorter path from drop-off to evidence."]].map(([title, text]) => <div key={title} className="border-t-2 border-[#101313] pt-3"><div className="text-xs font-extrabold uppercase">{title}</div><div className="mt-1 text-sm">{text}</div></div>)}</div></div></div></div></section>

    <section className="bg-[#fffdf7] py-14"><div className="container max-w-3xl"><h2 className="text-3xl font-bold">When the erasure report is missing</h2><p className="mt-4">In the proposed pilot, the device stays open for review. A reviewer checks the serial against the report before marking erasure verified. A recorded pickup alone cannot close the case.</p></div></section>

    <section className="border-b-2 border-[#101313] bg-[#101313] py-20 text-[#f3f0e8]"><div className="container grid gap-10 lg:grid-cols-[.8fr_1.2fr]"><div><div className="eyebrow mb-5 text-[#18d7c1]">07 / Frequently asked</div><h2 className="display text-5xl md:text-6xl">NO BLIND<br /><span className="text-[#18d7c1]">SPOTS.</span></h2><p className="mt-7 max-w-[350px] text-sm leading-relaxed text-[#aeb4ac]">A few clear answers before the first pilot.</p></div><div>{[["What is ReVolt AI?", "An AI-enabled ITAD workflow for secure collection, verified data erasure, and serialized compliance evidence."], ["Is the kiosk already deployed?", "The kiosk is a prototype direction and scaling hook. The initial validation focus is a lean secure intake, custody, sanitization, certificate, and recycler workflow."], ["Are the asset records real?", "No. The asset record and timeline on this page are simulated interface examples, clearly labeled for demonstration."], ["What is the next step?", "ReVolt is focused on enterprise pilot validation: trace real devices, document erasure and record which units are reused or sent for material recovery."]].map(([q, a], i) => <div key={q} className="border-b border-[#f3f0e8]/30"><button onClick={() => setFaq(faq === i ? null : i)} className="flex w-full items-center justify-between py-5 text-left text-lg font-bold uppercase"><span>{q}</span><ChevronDown className={`transition-transform ${faq === i ? "rotate-180 text-[#18d7c1]" : ""}`} /></button>{faq === i && <p className="max-w-[650px] pb-6 text-sm leading-relaxed text-[#c8cbc2]">{a}</p>}</div>)}</div></div></section>

    <section className="relative border-b-2 border-[#101313] bg-[#101313] py-20 text-[#f3f0e8]"><div className="section-rail section-rail-dark">08 / VALIDATION OBJECTIVE / NEXT STEP</div><div className="container"><div className="flex flex-col justify-between gap-10 md:flex-row md:items-end"><div><div className="eyebrow mb-5">08 / Validation objective</div><h2 className="display max-w-[700px] text-5xl md:text-8xl">MAKE THE<br /><span className="text-[#f3f0e8]">LAST MILE</span><br />AUDITABLE.</h2></div><div className="max-w-[320px]"><p className="text-lg font-bold leading-tight">ReVolt is building toward the first controlled proof cohort: 100 assets, documented handoffs, and a recorded destination for each device.</p><div className="mt-8"><CTA inverted onClick={pilot}>Discuss a pilot</CTA></div></div></div></div></section>

    <EvidenceVault />

    <footer className="bg-[#101313] py-10 text-[#f3f0e8]"><div className="container flex flex-col justify-between gap-6 md:flex-row md:items-end"><div><div className="flex items-center gap-3"><img src={mark} alt="" className="h-8 w-8 object-contain" /><span className="text-lg font-extrabold tracking-[-.06em]">ReVolt<span className="text-[#18d7c1]">.ai</span></span></div><p className="mt-4 max-w-[360px] text-xs leading-relaxed text-[#8d938d]">The evidence layer for e-waste. Secure collection, verified erasure, serialized proof.</p></div><div className="flex flex-col items-start gap-3 md:items-end"><Link href="/contact" className="text-xs font-bold uppercase tracking-[.1em] text-[#18d7c1] hover:underline">Contact us <ArrowRight className="ml-1 inline" size={13} /></Link><div className="mono text-[10px] uppercase tracking-[.12em] text-[#8d938d]">Prototype / Pilot phase / Source-grounded</div></div></div></footer>
  </main>;
}
