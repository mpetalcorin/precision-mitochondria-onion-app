import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  Atom,
  BarChart3,
  Biohazard,
  Brain,
  CheckCircle2,
  ChevronRight,
  Dna,
  Download,
  FlaskConical,
  Layers,
  Microscope,
  Network,
  Play,
  RefreshCw,
  Shield,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const sigmoid = (x) => 1 / (1 + Math.exp(-x));

const defaultDesign = {
  particleSize: 145,
  ionizableLipid: 48,
  tppDensity: 7.5,
  tfamRatio: 4.0,
  nucleoidSize: 123,
  nucleaseResistance: 68,
  cardiolipin: 22,
  opa1Activity: 63,
  mofStability: 95,
  mofLogic: 62,
  fusogenicScore: 60,
  endosomalEscape: 50,
  mitochondrialAccumulation: 13.6,
  ommFusion: 62,
  immMixing: 56,
  viability: 86,
  reporter: "mtNanoLuc",
};

const layerData = [
  {
    title: "Layer 1, Ionizable LNP",
    icon: Layers,
    role: "Cell entry and endosomal escape",
    detail: "Protects cargo during uptake and promotes escape after endosomal acidification.",
  },
  {
    title: "Layer 2, TPP Targeting",
    icon: Target,
    role: "Mitochondrial enrichment",
    detail: "Uses membrane-potential-guided triphenylphosphonium accumulation logic.",
  },
  {
    title: "Layer 3, Fusogenic Outer Membrane Lipid",
    icon: Network,
    role: "Outer mitochondrial membrane interaction",
    detail: "Models docking, membrane contact, and productive outer membrane fusion.",
  },
  {
    title: "Layer 4, MOF Protective Shell",
    icon: Shield,
    role: "Staged protection and uncoating",
    detail: "Maintains cytosolic stability while allowing controlled release near mitochondria.",
  },
  {
    title: "Layer 5, Cardiolipin/OPA1 Vesicle",
    icon: Zap,
    role: "Inner membrane content mixing",
    detail: "Represents cardiolipin-enriched, OPA1-inspired traversal of the inner membrane.",
  },
  {
    title: "Layer 6, TFAM-condensed mtDNA",
    icon: Dna,
    role: "Synthetic nucleoid cargo",
    detail: "Delivers engineered mitochondrial DNA in a nucleoid-like, protected state.",
  },
];

const reporterOffsets = {
  mtNanoLuc: 2.6,
  mCherry: 0.8,
  sfGFP: 0.2,
};

function scoreDesign(d) {
  const nucleoidQuality = sigmoid(
    0.8 * (d.tfamRatio - 3.2) - 0.035 * Math.abs(d.nucleoidSize - 115) + 0.035 * (d.nucleaseResistance - 60)
  );

  const cytosolicIntegrity = clamp(
    100 * sigmoid(-3.4 + 0.028 * d.nucleaseResistance + 0.012 * d.mofStability + 0.018 * d.mofLogic + 0.01 * d.endosomalEscape),
    0,
    100
  );

  const accumulation = clamp(
    Math.exp(1.45 + 0.075 * d.tppDensity + 0.008 * d.endosomalEscape - 0.003 * Math.abs(d.particleSize - 140)),
    1,
    30
  );

  const omm = clamp(
    100 * sigmoid(-3.1 + 0.032 * d.fusogenicScore + 0.025 * d.endosomalEscape + 0.035 * accumulation),
    0,
    100
  );

  const imm = clamp(
    100 * sigmoid(-4.0 + 0.055 * d.cardiolipin + 0.032 * d.opa1Activity + 0.014 * omm),
    0,
    100
  );

  const matrixDelivery = clamp(
    100 * sigmoid(-3.2 + 0.018 * d.nucleaseResistance + 0.029 * imm + 0.01 * omm + 0.014 * d.mofLogic),
    0,
    100
  );

  const reporterSignal = clamp(
    4.1 + 0.1 * matrixDelivery + 0.028 * d.nucleaseResistance + 0.02 * imm + reporterOffsets[d.reporter],
    0,
    30
  );

  const persistence = clamp(8 + 0.42 * matrixDelivery + 0.45 * reporterSignal + 0.08 * d.nucleaseResistance, 0, 72);

  const viability = clamp(
    d.viability - 0.08 * Math.max(d.tppDensity - 9, 0) - 0.06 * Math.max(d.ionizableLipid - 55, 0) - 0.08 * Math.max(d.fusogenicScore - 75, 0),
    0,
    100
  );

  const milestones = [
    { key: "M1", label: "Synthetic nucleoid", value: nucleoidQuality * 100, pass: nucleoidQuality * 100 >= 50 },
    { key: "M2", label: "Cytosolic stability", value: cytosolicIntegrity, pass: cytosolicIntegrity >= 55 },
    { key: "M3", label: "OMM fusion", value: omm, pass: omm >= 45 },
    { key: "M4", label: "IMM content mixing", value: imm, pass: imm >= 48 },
    { key: "M5", label: "Matrix delivery", value: matrixDelivery, pass: matrixDelivery >= 50 },
    { key: "M6", label: "Reporter expression", value: reporterSignal * 4, pass: reporterSignal >= 10.5 },
  ];

  const overallSuccess = milestones.every((m) => m.pass) && viability >= 70;
  const composite = clamp(
    0.35 * (matrixDelivery / 100) + 0.25 * (reporterSignal / 25) + 0.25 * (viability / 100) + 0.15 * (overallSuccess ? 1 : 0),
    0,
    1
  );

  const bottlenecks = [...milestones]
    .sort((a, b) => a.value - b.value)
    .slice(0, 2)
    .map((m) => m.label);

  return {
    nucleoidQuality: nucleoidQuality * 100,
    cytosolicIntegrity,
    accumulation,
    omm,
    imm,
    matrixDelivery,
    reporterSignal,
    persistence,
    viability,
    milestones,
    overallSuccess,
    composite,
    bottlenecks,
  };
}

function simulatePopulation(n = 650) {
  const reporters = ["mtNanoLuc", "mCherry", "sfGFP"];
  return Array.from({ length: n }, (_, i) => {
    const d = {
      particleSize: 80 + Math.random() * 160,
      ionizableLipid: 15 + Math.random() * 60,
      tppDensity: 1 + Math.random() * 13,
      tfamRatio: 0.3 + Math.random() * 17.7,
      nucleoidSize: 65 + Math.random() * 125,
      nucleaseResistance: 15 + Math.random() * 84,
      cardiolipin: 5 + Math.random() * 35,
      opa1Activity: 5 + Math.random() * 95,
      mofStability: 20 + Math.random() * 160,
      mofLogic: 20 + Math.random() * 80,
      fusogenicScore: 10 + Math.random() * 90,
      endosomalEscape: 5 + Math.random() * 90,
      mitochondrialAccumulation: 1 + Math.random() * 25,
      ommFusion: 20 + Math.random() * 75,
      immMixing: 10 + Math.random() * 90,
      viability: 65 + Math.random() * 34,
      reporter: reporters[i % reporters.length],
    };
    const s = scoreDesign(d);
    return { id: i + 1, ...d, ...s };
  });
}

function MetricCard({ icon: Icon, label, value, suffix = "", hint }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="flex items-center gap-2 text-slate-500">
        <Icon className="h-4 w-4" />
        <span className="text-sm">{label}</span>
      </div>
      <div className="mt-2 text-2xl font-semibold text-slate-900">
        {value}
        <span className="text-base font-medium text-slate-500">{suffix}</span>
      </div>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </motion.div>
  );
}

function Slider({ label, min, max, step = 1, value, onChange, unit = "" }) {
  return (
    <label className="block rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="mb-2 flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-700">{label}</span>
        <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
          {Number(value).toFixed(step < 1 ? 1 : 0)}{unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-slate-900"
      />
    </label>
  );
}

export default function App() {
  const [design, setDesign] = useState(defaultDesign);
  const [populationSeed, setPopulationSeed] = useState(1);
  const result = useMemo(() => scoreDesign(design), [design]);
  const population = useMemo(() => simulatePopulation(700), [populationSeed]);

  const milestoneChart = result.milestones.map((m) => ({ name: m.key, value: Math.round(m.value), pass: m.pass }));
  const scatterData = population.map((p) => ({ x: Number(p.imm.toFixed(1)), y: Number(p.matrixDelivery.toFixed(1)), z: p.overallSuccess ? 1 : 0 }));
  const reporterData = population.map((p) => ({ x: Number(p.matrixDelivery.toFixed(1)), y: Number(p.reporterSignal.toFixed(1)), reporter: p.reporter }));
  const deliveryCurve = Array.from({ length: 11 }, (_, i) => {
    const modified = { ...design, immMixing: 25 + i * 7 };
    const s = scoreDesign(modified);
    return { imm: Math.round(s.imm), matrix: Number(s.matrixDelivery.toFixed(1)), reporter: Number(s.reporterSignal.toFixed(1)) };
  });

  const update = (key, value) => setDesign((prev) => ({ ...prev, [key]: value }));

  const reset = () => setDesign(defaultDesign);
  const exportJson = () => {
    const payload = { design, result, generatedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "precision-mitochondria-onion-nanocarrier-design.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700">
              <Sparkles className="h-4 w-4" /> Precision Mitochondria Design Studio
            </div>
            <h1 className="max-w-4xl text-3xl font-bold tracking-tight text-slate-950 md:text-5xl">
              Layered Onion Nanocarrier Simulator for Engineered Human mtDNA Delivery
            </h1>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
              Explore a six-layer mitochondrial matrix-delivery concept, tune design variables, inspect milestone gates,
              and rank candidate architectures by delivery, expression, and viability.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setPopulationSeed((x) => x + 1)}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-700"
            >
              <Play className="h-4 w-4" /> Simulate designs
            </button>
            <button
              onClick={reset}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-4 w-4" /> Reset
            </button>
            <button
              onClick={exportJson}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Download className="h-4 w-4" /> Export JSON
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8">
        <section className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <MetricCard icon={CheckCircle2} label="Overall success" value={result.overallSuccess ? "Pass" : "Fail"} hint="Requires M1-M6 plus viability ≥70%." />
          <MetricCard icon={Target} label="Matrix delivery" value={result.matrixDelivery.toFixed(1)} suffix="%" hint="Integrated output of cargo integrity and membrane traversal." />
          <MetricCard icon={Activity} label="Reporter signal" value={result.reporterSignal.toFixed(1)} suffix="×" hint={`${design.reporter} fold over background.`} />
          <MetricCard icon={Shield} label="Cell viability" value={result.viability.toFixed(1)} suffix="%" hint="Tolerability-adjusted estimate." />
          <MetricCard icon={BarChart3} label="Composite score" value={result.composite.toFixed(2)} hint="Balanced ranking score." />
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-950">Design controls</h2>
                <p className="text-sm text-slate-500">Tune the nanocarrier architecture and expression readout.</p>
              </div>
              <FlaskConical className="h-6 w-6 text-indigo-600" />
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <Slider label="Particle size" min={60} max={240} value={design.particleSize} onChange={(v) => update("particleSize", v)} unit=" nm" />
              <Slider label="Ionizable lipid" min={15} max={75} value={design.ionizableLipid} onChange={(v) => update("ionizableLipid", v)} unit="%" />
              <Slider label="TPP density" min={1} max={14} step={0.1} value={design.tppDensity} onChange={(v) => update("tppDensity", v)} />
              <Slider label="TFAM:mtDNA ratio" min={0.3} max={18} step={0.1} value={design.tfamRatio} onChange={(v) => update("tfamRatio", v)} />
              <Slider label="Nucleoid size" min={64} max={190} value={design.nucleoidSize} onChange={(v) => update("nucleoidSize", v)} unit=" nm" />
              <Slider label="Nuclease resistance" min={15} max={99} value={design.nucleaseResistance} onChange={(v) => update("nucleaseResistance", v)} unit="%" />
              <Slider label="Cardiolipin content" min={5} max={40} value={design.cardiolipin} onChange={(v) => update("cardiolipin", v)} unit="%" />
              <Slider label="OPA1-mimic activity" min={5} max={100} value={design.opa1Activity} onChange={(v) => update("opa1Activity", v)} unit="%" />
              <Slider label="MOF cytosolic stability" min={20} max={180} value={design.mofStability} onChange={(v) => update("mofStability", v)} unit=" min" />
              <Slider label="MOF logic score" min={20} max={100} value={design.mofLogic} onChange={(v) => update("mofLogic", v)} />
              <Slider label="Fusogenic LNP score" min={10} max={100} value={design.fusogenicScore} onChange={(v) => update("fusogenicScore", v)} />
              <Slider label="Endosomal escape" min={1} max={95} value={design.endosomalEscape} onChange={(v) => update("endosomalEscape", v)} unit="%" />
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <label className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
                <span className="mb-2 block text-sm font-medium text-slate-700">Reporter system</span>
                <select
                  value={design.reporter}
                  onChange={(e) => update("reporter", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                >
                  <option>mtNanoLuc</option>
                  <option>mCherry</option>
                  <option>sfGFP</option>
                </select>
              </label>
              <Slider label="Baseline cell viability" min={60} max={100} value={design.viability} onChange={(v) => update("viability", v)} unit="%" />
            </div>
          </div>

          <div className="grid gap-6">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-950">Milestone gates</h2>
                  <p className="text-sm text-slate-500">Sequential TA1-TA2 delivery-expression cascade.</p>
                </div>
                <ChevronRight className="h-5 w-5 text-slate-400" />
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={milestoneChart} margin={{ top: 12, right: 12, bottom: 0, left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip formatter={(v) => [`${v}%`, "Score"]} />
                    <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                      {milestoneChart.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.pass ? "#4f46e5" : "#cbd5e1"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-4 grid gap-2 md:grid-cols-2">
                {result.milestones.map((m) => (
                  <div key={m.key} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm">
                    <span className="font-medium text-slate-700">{m.key}, {m.label}</span>
                    <span className={m.pass ? "font-semibold text-indigo-700" : "font-semibold text-slate-500"}>
                      {m.pass ? "Pass" : "Fail"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="rounded-2xl bg-amber-50 p-3 text-amber-700">
                  <Biohazard className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-950">Predicted bottlenecks</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    The current design is most constrained by <strong>{result.bottlenecks.join(" and ")}</strong>.
                    Improve these before increasing more aggressive targeting or fusogenic components.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <Atom className="h-6 w-6 text-indigo-600" />
            <div>
              <h2 className="text-xl font-bold text-slate-950">Six-layer onion architecture</h2>
              <p className="text-sm text-slate-500">Each layer solves one barrier in the ordered mitochondrial delivery pathway.</p>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {layerData.map((layer, idx) => {
              const Icon = layer.icon;
              return (
                <motion.div
                  key={layer.title}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="mb-3 flex items-center gap-3">
                    <div className="rounded-xl bg-white p-2 text-indigo-600 shadow-sm"><Icon className="h-5 w-5" /></div>
                    <h3 className="font-bold text-slate-950">{layer.title}</h3>
                  </div>
                  <p className="text-sm font-semibold text-slate-700">{layer.role}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{layer.detail}</p>
                </motion.div>
              );
            })}
          </div>
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-xl font-bold text-slate-950">IMM content mixing versus matrix delivery</h2>
            <p className="mt-1 text-sm text-slate-500">Simulated population, inner membrane traversal acts as a delivery bottleneck.</p>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 12, right: 12, bottom: 10, left: -12 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" dataKey="x" name="IMM mixing" unit="%" domain={[0, 100]} />
                  <YAxis type="number" dataKey="y" name="Matrix delivery" unit="%" domain={[0, 100]} />
                  <Tooltip cursor={{ strokeDasharray: "3 3" }} />
                  <Scatter data={scatterData} fill="#4f46e5" opacity={0.45} />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-xl font-bold text-slate-950">Reporter output versus matrix delivery</h2>
            <p className="mt-1 text-sm text-slate-500">Orthogonal reporter systems should rise with matrix-localised cargo delivery.</p>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 12, right: 12, bottom: 10, left: -12 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" dataKey="x" name="Matrix delivery" unit="%" domain={[0, 100]} />
                  <YAxis type="number" dataKey="y" name="Reporter signal" unit="×" domain={[0, 30]} />
                  <Tooltip cursor={{ strokeDasharray: "3 3" }} />
                  <Scatter data={reporterData} fill="#0f766e" opacity={0.45} />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <Brain className="h-6 w-6 text-indigo-600" />
              <div>
                <h2 className="text-xl font-bold text-slate-950">Design interpretation</h2>
                <p className="text-sm text-slate-500">Human-readable decision support for experimental prioritisation.</p>
              </div>
            </div>
            <div className="mt-5 space-y-3 text-sm leading-6 text-slate-700">
              <p>
                <strong>Best next improvement:</strong> raise cargo integrity and staged uncoating before further increasing aggressive fusogenic or cationic components.
              </p>
              <p>
                <strong>Experimental readouts:</strong> test matrix delivery with mitochondrial fractionation, protease protection, nuclease protection, and orthogonal reporter expression.
              </p>
              <p>
                <strong>Decision rule:</strong> prioritize designs with matrix delivery above 65%, reporter signal above 13×, and viability above 80%.
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-xl font-bold text-slate-950">Partial-dependence style curve</h2>
            <p className="mt-1 text-sm text-slate-500">Predicted reporter output rises as inner membrane content mixing improves matrix delivery.</p>
            <div className="mt-4 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={deliveryCurve} margin={{ top: 12, right: 12, bottom: 10, left: -12 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="imm" label={{ value: "IMM content mixing (%)", position: "insideBottom", offset: -5 }} />
                  <YAxis yAxisId="left" domain={[0, 100]} />
                  <YAxis yAxisId="right" orientation="right" domain={[0, 30]} />
                  <Tooltip />
                  <Line yAxisId="left" type="monotone" dataKey="matrix" name="Matrix delivery (%)" stroke="#4f46e5" strokeWidth={3} dot={false} />
                  <Line yAxisId="right" type="monotone" dataKey="reporter" name="Reporter signal (×)" stroke="#0f766e" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <footer className="mt-8 rounded-3xl border border-slate-200 bg-slate-950 p-6 text-white shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <div className="flex items-center gap-2 text-indigo-200">
                <Microscope className="h-5 w-5" />
                <span className="font-semibold">Research-use computational prototype</span>
              </div>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">
                This app is a design-prioritisation interface, not experimental proof of mitochondrial genome delivery.
                It turns the six-layer onion nanocarrier concept into an interactive model for hypothesis generation,
                milestone gating, and rational architecture down-selection.
              </p>
            </div>
            <div className="rounded-2xl bg-white/10 px-4 py-3 text-sm text-slate-200">
              aAidea scientific software concept
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
