"use client";

import { useMemo, useState } from "react";

type Crop = "maize" | "tomato" | "cocoa";
type Symptom =
  | "leaf-spots"
  | "yellowing"
  | "wilting"
  | "holes"
  | "mold"
  | "stem-damage";

type Diagnosis = {
  name: string;
  confidence: number;
  likelyCause: string;
  immediateActions: string[];
  evidenceChecklist: string[];
  complianceNote: string;
  escalation: string;
};

type FormState = {
  farmerName: string;
  farmOrSite: string;
  location: string;
  crop: Crop;
  symptom: Symptom;
  notes: string;
  actionTaken: string;
};

const cropOptions: { value: Crop; label: string }[] = [
  { value: "maize", label: "Maize" },
  { value: "tomato", label: "Tomato" },
  { value: "cocoa", label: "Cocoa" },
];

const symptomOptions: { value: Symptom; label: string }[] = [
  { value: "leaf-spots", label: "Leaf spots" },
  { value: "yellowing", label: "Yellowing leaves" },
  { value: "wilting", label: "Wilting" },
  { value: "holes", label: "Chewed holes / feeding damage" },
  { value: "mold", label: "Mold or fuzzy growth" },
  { value: "stem-damage", label: "Stem or branch damage" },
];

const diagnosisMatrix: Record<Crop, Record<Symptom, Diagnosis>> = {
  maize: {
    "leaf-spots": {
      name: "Northern corn leaf blight",
      confidence: 82,
      likelyCause: "Fungal infection encouraged by humid field conditions.",
      immediateActions: [
        "Mark affected rows and avoid moving wet plant material across the field.",
        "Remove heavily damaged leaves where practical.",
        "Escalate to local agronomy guidance before spraying.",
      ],
      evidenceChecklist: [
        "Photo of affected leaves",
        "Field block or row location",
        "Weather conditions noted",
        "Any prior fungicide application logged",
      ],
      complianceNote: "Record observations before treatment so the buyer or auditor can trace why action was taken.",
      escalation: "If more than 20% of the block shows lesions, escalate for field review within 24 hours.",
    },
    yellowing: {
      name: "Nitrogen stress or early disease pressure",
      confidence: 61,
      likelyCause: "Likely nutrient stress, but disease cannot be ruled out without closer inspection.",
      immediateActions: [
        "Check whether yellowing is uniform or patchy.",
        "Compare affected plants with a healthy row nearby.",
        "Do not start treatment until pattern is confirmed.",
      ],
      evidenceChecklist: ["Photo of full plant", "Photo of soil condition", "Recent fertilizer history", "Affected block count"],
      complianceNote: "Low-confidence result. Keep the record as an observation and request confirmation before applying treatment.",
      escalation: "Escalate if yellowing spreads rapidly or appears with leaf lesions.",
    },
    wilting: {
      name: "Root stress or stalk damage",
      confidence: 58,
      likelyCause: "Could be root damage, poor drainage, or severe pest pressure.",
      immediateActions: [
        "Inspect root zone moisture and drainage first.",
        "Check for stalk boring or stem weakness.",
        "Separate environmental stress from pest symptoms before acting.",
      ],
      evidenceChecklist: ["Photo at plant base", "Soil moisture note", "Weather in last 48h", "Number of plants affected"],
      complianceNote: "Document why no pesticide action was taken if the issue appears environmental.",
      escalation: "Escalate same day if wilting appears across multiple rows.",
    },
    holes: {
      name: "Fall armyworm damage",
      confidence: 86,
      likelyCause: "Chewing damage consistent with armyworm feeding.",
      immediateActions: [
        "Inspect the whorl and underside of leaves for larvae.",
        "Isolate the affected area and assess spread before treatment.",
        "Follow approved local treatment guidance and log product details.",
      ],
      evidenceChecklist: ["Photo of feeding damage", "Photo of larvae if found", "Area affected", "Treatment product + dose"],
      complianceNote: "If treatment is applied, capture product, dose, operator, and timestamp for buyer-ready proof.",
      escalation: "Escalate immediately if larvae are present across multiple plants.",
    },
    mold: {
      name: "Storage or moisture-related fungal growth",
      confidence: 73,
      likelyCause: "Moisture retention likely created fungal conditions.",
      immediateActions: ["Separate affected material.", "Reduce moisture exposure.", "Get agronomic confirmation before disposal or treatment."],
      evidenceChecklist: ["Close photo of growth", "Humidity or rainfall note", "Storage or field condition", "Containment action logged"],
      complianceNote: "Evidence should show both the issue and the containment step.",
      escalation: "Escalate if mold affects harvested material or post-harvest storage.",
    },
    "stem-damage": {
      name: "Stalk borer or mechanical damage",
      confidence: 69,
      likelyCause: "Damage could be insect-related or caused by handling/weather.",
      immediateActions: ["Inspect inside the stem where possible.", "Mark the area and compare nearby plants.", "Avoid broad treatment until cause is clearer."],
      evidenceChecklist: ["Photo of damaged stem", "Pattern of spread", "Weather note", "Nearby pest signs"],
      complianceNote: "This should remain a flagged observation until the cause is confirmed.",
      escalation: "Escalate if structural damage is rising across the block.",
    },
  },
  tomato: {
    "leaf-spots": {
      name: "Early blight",
      confidence: 84,
      likelyCause: "Fungal spotting consistent with early blight pressure.",
      immediateActions: ["Remove affected leaves where practical.", "Improve airflow around plants.", "Log any approved fungicide treatment with timing and dose."],
      evidenceChecklist: ["Close-up leaf photo", "Row location", "Recent irrigation/rain note", "Treatment log if used"],
      complianceNote: "Keep pre-treatment evidence attached to the case record.",
      escalation: "Escalate if lesions are appearing on fruit as well as leaves.",
    },
    yellowing: {
      name: "Nutrient stress or root issue",
      confidence: 63,
      likelyCause: "Symptoms suggest stress, but no strong disease signal yet.",
      immediateActions: ["Inspect watering pattern.", "Check if lower leaves are affected first.", "Use observation-only record until confirmed."],
      evidenceChecklist: ["Whole-plant photo", "Watering note", "Soil/media note", "Spread estimate"],
      complianceNote: "Low-confidence diagnosis: record as provisional.",
      escalation: "Escalate if fruit quality starts dropping or yellowing accelerates.",
    },
    wilting: {
      name: "Bacterial wilt risk",
      confidence: 78,
      likelyCause: "Rapid wilting without recovery suggests wilt pressure.",
      immediateActions: ["Isolate affected plants.", "Avoid moving tools between rows without cleaning.", "Request field verification urgently."],
      evidenceChecklist: ["Photo morning and afternoon", "Affected plant count", "Irrigation condition", "Isolation step recorded"],
      complianceNote: "Containment measures are part of the compliance story, not just the diagnosis.",
      escalation: "Escalate within 12 hours for possible removal protocol.",
    },
    holes: {
      name: "Caterpillar feeding damage",
      confidence: 81,
      likelyCause: "Likely feeding from tomato pests such as fruitworm/caterpillars.",
      immediateActions: ["Inspect underside of leaves and fruit clusters.", "Record severity by row.", "Only treat with approved product and log exactly what was used."],
      evidenceChecklist: ["Damage photo", "Pest photo if visible", "Severity estimate", "Treatment details if applied"],
      complianceNote: "Treatment logging is mandatory if crop is headed into a compliance-sensitive buyer chain.",
      escalation: "Escalate if fruit damage is already visible.",
    },
    mold: {
      name: "Late blight or mold pressure",
      confidence: 76,
      likelyCause: "Moisture-linked disease pressure is likely.",
      immediateActions: ["Reduce leaf wetness exposure.", "Separate visibly affected material.", "Escalate for confirmation before spraying."],
      evidenceChecklist: ["Leaf/fruit photo", "Weather note", "Affected zone", "Containment action"],
      complianceNote: "Show containment and assessment timing clearly in the record.",
      escalation: "Escalate same day if fruit is affected.",
    },
    "stem-damage": {
      name: "Physical break or boring damage",
      confidence: 62,
      likelyCause: "Could be handling, wind, or pest entry.",
      immediateActions: ["Support damaged plants where possible.", "Inspect for pest entry marks.", "Log as provisional unless pest evidence is visible."],
      evidenceChecklist: ["Stem photo", "Weather note", "Nearby pest signs", "Support action taken"],
      complianceNote: "Observation record is still useful even if no treatment follows.",
      escalation: "Escalate if damage pattern repeats across multiple rows.",
    },
  },
  cocoa: {
    "leaf-spots": {
      name: "Fungal leaf spot pressure",
      confidence: 74,
      likelyCause: "Likely fungal spotting from humid canopy conditions.",
      immediateActions: ["Prune lightly for airflow where appropriate.", "Remove heavily affected material.", "Confirm treatment route before applying chemicals."],
      evidenceChecklist: ["Leaf photo", "Tree/location", "Canopy humidity note", "Pruning/treatment log"],
      complianceNote: "Tree-level traceability matters for exporter trust.",
      escalation: "Escalate if spotting is widespread across the plot.",
    },
    yellowing: {
      name: "Stress or nutrient deficiency",
      confidence: 57,
      likelyCause: "Weak signal. Could be nutrient stress or environmental pressure.",
      immediateActions: ["Check shade and moisture conditions.", "Record as observation first.", "Request agronomic review if spread increases."],
      evidenceChecklist: ["Tree photo", "Shade/moisture note", "Recent input history", "Spread estimate"],
      complianceNote: "No-treatment observations should still be logged for auditability.",
      escalation: "Escalate if yellowing is combined with pod symptoms.",
    },
    wilting: {
      name: "Root or vascular stress",
      confidence: 64,
      likelyCause: "Potential root stress or disease pressure requiring field check.",
      immediateActions: ["Inspect around root zone.", "Mark affected trees.", "Do not treat broadly without confirmation."],
      evidenceChecklist: ["Root-zone note", "Tree count", "Weather note", "Marked area recorded"],
      complianceNote: "Decision trail matters: note why treatment was delayed.",
      escalation: "Escalate within 24 hours if multiple trees are involved.",
    },
    holes: {
      name: "Chewing pest damage",
      confidence: 72,
      likelyCause: "Likely insect feeding on leaves or pods.",
      immediateActions: ["Inspect pods and leaves for active pests.", "Record damage extent.", "Use approved treatment only with full logging."],
      evidenceChecklist: ["Damage photo", "Pest evidence", "Affected trees", "Treatment log if used"],
      complianceNote: "Exporter-facing records should capture operator, product, and timing.",
      escalation: "Escalate if pod quality is at risk.",
    },
    mold: {
      name: "Black pod or fungal rot risk",
      confidence: 88,
      likelyCause: "High probability of fungal pod disease pressure.",
      immediateActions: ["Isolate affected pods immediately.", "Avoid moving infected material through the plot.", "Get rapid field verification and log containment."],
      evidenceChecklist: ["Pod photo", "Tree location", "Containment action", "Moisture/weather note"],
      complianceNote: "Containment proof is essential for downstream trust.",
      escalation: "Escalate immediately for field intervention.",
    },
    "stem-damage": {
      name: "Branch/stem injury",
      confidence: 60,
      likelyCause: "May be physical damage or pest entry point.",
      immediateActions: ["Inspect for pest signs.", "Record tree ID/location.", "Use observation record until confirmed."],
      evidenceChecklist: ["Branch/stem photo", "Tree ID", "Pattern note", "Nearby pest evidence"],
      complianceNote: "Keep a record even if this remains an inspection case only.",
      escalation: "Escalate if the tree canopy is declining.",
    },
  },
};

const defaultState: FormState = {
  farmerName: "",
  farmOrSite: "",
  location: "",
  crop: "maize",
  symptom: "leaf-spots",
  notes: "",
  actionTaken: "",
};

function buildExportText(form: FormState, diagnosis: Diagnosis) {
  return [
    "EDGE PEST DIAGNOSTICS + COMPLIANCE RECORD",
    `Farmer / operator: ${form.farmerName || "Not recorded"}`,
    `Farm / site: ${form.farmOrSite || "Not recorded"}`,
    `Location: ${form.location || "Not recorded"}`,
    `Crop / area: ${form.crop}`,
    `Observed symptom: ${form.symptom}`,
    `Likely diagnosis: ${diagnosis.name}`,
    `Confidence: ${diagnosis.confidence}%`,
    `Likely cause: ${diagnosis.likelyCause}`,
    `Action taken: ${form.actionTaken || "Pending"}`,
    `Field notes: ${form.notes || "None"}`,
    `Compliance note: ${diagnosis.complianceNote}`,
    "Evidence checklist:",
    ...diagnosis.evidenceChecklist.map((item) => `- ${item}`),
    "Recommended next actions:",
    ...diagnosis.immediateActions.map((item) => `- ${item}`),
    `Escalation: ${diagnosis.escalation}`,
    `Recorded at: ${new Date().toLocaleString()}`,
  ].join("\n");
}

export default function Home() {
  const [form, setForm] = useState<FormState>(defaultState);
  const [started, setStarted] = useState(false);
  const [showCompliance, setShowCompliance] = useState(false);
  const diagnosis = useMemo(() => diagnosisMatrix[form.crop][form.symptom], [form.crop, form.symptom]);
  const exportText = useMemo(() => buildExportText(form, diagnosis), [form, diagnosis]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function copyRecord() {
    try {
      await navigator.clipboard.writeText(exportText);
      window.alert("Compliance record copied.");
    } catch {
      window.alert("Could not copy automatically. Use the export box below.");
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-8 sm:px-6 lg:px-8">
        <header className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20">
          <p className="text-xs uppercase tracking-[0.28em] text-emerald-300">DOG-49 · Agriculture · Rebuild</p>
          <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">Edge Pest Diagnostics + Compliance Assistant</h1>
              <p className="mt-3 max-w-3xl text-sm text-slate-300 sm:text-base">
                Diagnose likely field issues fast, then turn the next action into buyer-ready proof. This rebuild is focused on the actual product flow, not just the launch shell.
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
              Offline-first framing · diagnosis + evidence capture wedge
            </div>
          </div>
        </header>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-300">Field intake</p>
                <p className="mt-1 text-sm text-slate-400">Start with the minimum needed to diagnose and document the case.</p>
              </div>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">Step 1</span>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm">
                <span className="text-slate-300">Farmer / operator</span>
                <input value={form.farmerName} onChange={(e) => update("farmerName", e.target.value)} className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 outline-none ring-0 placeholder:text-slate-500 focus:border-emerald-400" placeholder="Amina Yusuf" />
              </label>
              <label className="space-y-2 text-sm">
                <span className="text-slate-300">Farm / site</span>
                <input value={form.farmOrSite} onChange={(e) => update("farmOrSite", e.target.value)} className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 outline-none placeholder:text-slate-500 focus:border-emerald-400" placeholder="North Block B" />
              </label>
              <label className="space-y-2 text-sm">
                <span className="text-slate-300">Location</span>
                <input value={form.location} onChange={(e) => update("location", e.target.value)} className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 outline-none placeholder:text-slate-500 focus:border-emerald-400" placeholder="Kumasi district" />
              </label>
              <label className="space-y-2 text-sm">
                <span className="text-slate-300">Crop / area</span>
                <select value={form.crop} onChange={(e) => update("crop", e.target.value as Crop)} className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 outline-none focus:border-emerald-400">
                  {cropOptions.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-2 text-sm sm:col-span-2">
                <span className="text-slate-300">Observed symptom</span>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {symptomOptions.map((option) => {
                    const selected = form.symptom === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => update("symptom", option.value)}
                        className={`rounded-2xl border px-4 py-3 text-left text-sm transition ${selected ? "border-emerald-400 bg-emerald-400/10 text-white" : "border-white/10 bg-white/5 text-slate-300 hover:border-white/20"}`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </label>
              <label className="space-y-2 text-sm sm:col-span-2">
                <span className="text-slate-300">Field notes</span>
                <textarea value={form.notes} onChange={(e) => update("notes", e.target.value)} className="min-h-28 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 outline-none placeholder:text-slate-500 focus:border-emerald-400" placeholder="Weak signal, issue first seen this morning, damage concentrated on east edge…" />
              </label>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={() => { setStarted(true); setShowCompliance(false); }} className="rounded-2xl bg-emerald-400 px-5 py-3 font-medium text-slate-950 transition hover:bg-emerald-300">
                Run likely diagnosis
              </button>
              <button type="button" onClick={() => { setForm(defaultState); setStarted(false); setShowCompliance(false); }} className="rounded-2xl border border-white/10 px-5 py-3 text-slate-300 transition hover:border-white/20 hover:text-white">
                Reset case
              </button>
            </div>
          </section>

          <section className="rounded-[2rem] border border-white/10 bg-white/5 p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-300">Diagnosis</p>
                <p className="mt-1 text-sm text-slate-400">Built to stay useful even when confidence is imperfect.</p>
              </div>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">Step 2</span>
            </div>

            {!started ? (
              <div className="mt-10 rounded-3xl border border-dashed border-white/10 bg-slate-950/60 p-6 text-sm text-slate-400">
                Fill in the intake, then run diagnosis. This rebuild turns the product brief into a usable field flow instead of a static launch page.
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="rounded-3xl border border-emerald-500/20 bg-emerald-500/10 p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs uppercase tracking-[0.24em] text-emerald-300">Likely issue</div>
                      <h2 className="mt-2 text-2xl font-semibold">{diagnosis.name}</h2>
                      <p className="mt-2 text-sm text-emerald-50/90">{diagnosis.likelyCause}</p>
                    </div>
                    <div className="rounded-2xl bg-slate-950/60 px-4 py-3 text-center">
                      <div className="text-xs uppercase tracking-[0.2em] text-slate-400">Confidence</div>
                      <div className="mt-1 text-2xl font-semibold text-white">{diagnosis.confidence}%</div>
                    </div>
                  </div>
                  {diagnosis.confidence < 70 ? (
                    <div className="mt-4 rounded-2xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
                      Low-confidence result. Keep this as a provisional case and escalate before treatment.
                    </div>
                  ) : null}
                </div>

                <div className="grid gap-4 xl:grid-cols-2">
                  <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
                    <div className="text-sm font-medium text-white">Recommended next actions</div>
                    <ul className="mt-3 space-y-3 text-sm text-slate-300">
                      {diagnosis.immediateActions.map((item) => (
                        <li key={item} className="flex gap-3"><span className="mt-1 h-2.5 w-2.5 rounded-full bg-emerald-300" /> <span>{item}</span></li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
                    <div className="text-sm font-medium text-white">Evidence to capture</div>
                    <ul className="mt-3 space-y-3 text-sm text-slate-300">
                      {diagnosis.evidenceChecklist.map((item) => (
                        <li key={item} className="flex gap-3"><span className="mt-1 h-2.5 w-2.5 rounded-full bg-sky-300" /> <span>{item}</span></li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-medium text-white">Escalation guidance</div>
                      <p className="mt-1 text-sm text-slate-300">{diagnosis.escalation}</p>
                    </div>
                    <button type="button" onClick={() => setShowCompliance(true)} className="rounded-2xl bg-white px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-slate-200">
                      Prepare compliance record
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>

        <section className="mt-6 rounded-[2rem] border border-white/10 bg-slate-900/80 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-emerald-300">Compliance record</p>
              <p className="mt-1 text-sm text-slate-400">Turn the diagnosis into something a buyer, agronomist, or auditor can actually review.</p>
            </div>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">Step 3</span>
          </div>

          {!showCompliance ? (
            <div className="mt-5 rounded-3xl border border-dashed border-white/10 bg-slate-950/60 p-6 text-sm text-slate-400">
              Run diagnosis first, then continue into the compliance draft.
            </div>
          ) : (
            <div className="mt-5 grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
              <div className="space-y-4">
                <label className="space-y-2 text-sm">
                  <span className="text-slate-300">Action taken or planned</span>
                  <textarea value={form.actionTaken} onChange={(e) => update("actionTaken", e.target.value)} className="min-h-28 w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 outline-none placeholder:text-slate-500 focus:border-emerald-400" placeholder="Inspected 2 rows, isolated affected plants, requested agronomy review before treatment…" />
                </label>
                <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-5 text-sm text-slate-300">
                  <div className="font-medium text-white">Compliance note</div>
                  <p className="mt-2">{diagnosis.complianceNote}</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button type="button" onClick={copyRecord} className="rounded-2xl bg-emerald-400 px-5 py-3 font-medium text-slate-950 transition hover:bg-emerald-300">
                    Copy record
                  </button>
                  <button type="button" onClick={() => window.print()} className="rounded-2xl border border-white/10 px-5 py-3 text-slate-300 transition hover:border-white/20 hover:text-white">
                    Print / save as PDF
                  </button>
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-slate-950 p-4">
                <div className="mb-3 text-sm font-medium text-white">Export-ready record</div>
                <textarea readOnly value={exportText} className="min-h-[24rem] w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 font-mono text-xs text-slate-200 outline-none" />
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
