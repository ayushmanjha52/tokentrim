import { ASSUMPTIONS, LEVER_ORDER, analyseWorkload } from "../lib/engine";
import { MODELS, PRICES_CHECKED_ON, PROVIDER_NAMES, getModel } from "../lib/pricing";
import { parseWorkloadLines } from "../lib/validate";
import type { LeverId, ReportSummary, TaskType, QualityRequirement, WorkloadLine } from "../lib/types";

const STORAGE_KEY = "tokentrim.workload.v1";

const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};
const QUALITY_LABELS: Record<QualityRequirement, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};
const LEVER_LABELS: Record<LeverId, string> = {
  downgrade: "Model downgrade",
  routing: "Routing",
  caching: "Prompt caching",
  batch: "Batch pricing",
  committed: "Meterline committed capacity",
};

const EXAMPLE: WorkloadLine[] = [
  {
    id: "l1", label: "Support chatbot", modelId: "gpt-6.3-astra", requestsPerMonth: 40000,
    avgInputTokens: 3500, avgOutputTokens: 400, task: "chat", quality: "good_enough",
    cachedPrefixShare: 0.7, batchableShare: 0,
  },
  {
    id: "l2", label: "Nightly ticket tagging", modelId: "claude-opus-5-5", requestsPerMonth: 200000,
    avgInputTokens: 900, avgOutputTokens: 30, task: "classification", quality: "cheapest",
    cachedPrefixShare: 0.5, batchableShare: 1,
  },
];

const $ = <T extends HTMLElement>(sel: string): T => {
  const el = document.querySelector<T>(sel);
  if (!el) throw new Error(`Missing element ${sel}`);
  return el;
};

const money = (n: number): string =>
  n >= 100 ? `$${Math.round(n).toLocaleString("en-US")}` : `$${n.toFixed(2)}`;

let lines: WorkloadLine[] = loadInitial();
let nextId = lines.length + 1;

function loadInitial(): WorkloadLine[] {
  const fromHash = readShareHash();
  if (fromHash) return fromHash;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = parseWorkloadLines(JSON.parse(raw));
      if (parsed.ok) return parsed.lines;
    }
  } catch {
    /* storage unavailable or corrupt: start from the example */
  }
  return structuredClone(EXAMPLE);
}

function save(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  } catch {
    /* private mode: the form still works, it just won't persist */
  }
}

/** Share links carry only models and volumes (never email or company), base64url-encoded in the hash. */
function encodeShare(ls: WorkloadLine[]): string {
  const json = JSON.stringify(ls.map((l) => ({ ...l, id: undefined })));
  const b64 = btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `${location.origin}${location.pathname}#r=${b64}`;
}

function readShareHash(): WorkloadLine[] | null {
  const m = location.hash.match(/^#r=([A-Za-z0-9_-]+)$/);
  if (!m || !m[1]) return null;
  try {
    const b64 = m[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(escape(atob(b64)));
    const parsed = parseWorkloadLines(JSON.parse(json));
    return parsed.ok ? parsed.lines : null;
  } catch {
    return null;
  }
}

function modelOptions(selected: string): string {
  const groups = new Map<string, string[]>();
  for (const m of MODELS) {
    const g = PROVIDER_NAMES[m.provider];
    const opts = groups.get(g) ?? [];
    opts.push(`<option value="${m.id}"${m.id === selected ? " selected" : ""}>${m.name}</option>`);
    groups.set(g, opts);
  }
  return [...groups].map(([g, opts]) => `<optgroup label="${g}">${opts.join("")}</optgroup>`).join("");
}

function selectOptions<T extends string>(labels: Record<T, string>, selected: T): string {
  return (Object.keys(labels) as T[])
    .map((k) => `<option value="${k}"${k === selected ? " selected" : ""}>${labels[k]}</option>`)
    .join("");
}

function renderForm(): void {
  const host = $("#lines");
  host.innerHTML = lines
    .map(
      (l, i) => `
    <fieldset class="line" data-i="${i}">
      <legend>Workload line ${i + 1}</legend>
      <div class="grid">
        <label>Name<input data-k="label" value="${escapeHtml(l.label)}" maxlength="60"></label>
        <label>Current model<select data-k="modelId">${modelOptions(l.modelId)}</select></label>
        <label>Requests / month<input data-k="requestsPerMonth" type="number" min="0" step="1000" value="${l.requestsPerMonth}"></label>
        <label>Avg input tokens<input data-k="avgInputTokens" type="number" min="0" step="100" value="${l.avgInputTokens}"></label>
        <label>Avg output tokens<input data-k="avgOutputTokens" type="number" min="0" step="50" value="${l.avgOutputTokens}"></label>
        <label>Task type<select data-k="task">${selectOptions(TASK_LABELS, l.task)}</select></label>
        <label>Quality requirement<select data-k="quality">${selectOptions(QUALITY_LABELS, l.quality)}</select></label>
        <label>Repeated prefix share: <output>${Math.round(l.cachedPrefixShare * 100)}%</output>
          <input data-k="cachedPrefixShare" type="range" min="0" max="1" step="0.05" value="${l.cachedPrefixShare}"></label>
        <label>Can wait 24h: <output>${Math.round(l.batchableShare * 100)}%</output>
          <input data-k="batchableShare" type="range" min="0" max="1" step="0.05" value="${l.batchableShare}"></label>
      </div>
      <div class="row">
        <label class="check"><input data-k="alreadyCaching" type="checkbox"${l.alreadyCaching ? " checked" : ""}> Already caching</label>
        <label class="check"><input data-k="alreadyBatching" type="checkbox"${l.alreadyBatching ? " checked" : ""}> Already batching</label>
        ${lines.length > 1 ? `<button type="button" class="link" data-remove="${i}">Remove line</button>` : ""}
      </div>
    </fieldset>`,
    )
    .join("");
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
}

function onInput(e: Event): void {
  const t = e.target as HTMLInputElement | HTMLSelectElement;
  const fs = t.closest<HTMLElement>("fieldset.line");
  const key = t.dataset.k as keyof WorkloadLine | undefined;
  if (!fs || !key) return;
  const line = lines[Number(fs.dataset.i)];
  if (!line) return;
  const rec = line as unknown as Record<string, unknown>;
  if (t instanceof HTMLInputElement && t.type === "checkbox") rec[key] = t.checked;
  else if (t instanceof HTMLInputElement && (t.type === "number" || t.type === "range")) {
    rec[key] = Math.max(0, Number(t.value) || 0);
    const out = t.parentElement?.querySelector("output");
    if (out && t.type === "range") out.textContent = `${Math.round(Number(t.value) * 100)}%`;
  } else rec[key] = t.value;
  save();
  renderReport();
}

function renderReport(): void {
  const parsed = parseWorkloadLines(lines);
  const host = $("#report");
  if (!parsed.ok) {
    host.innerHTML = `<div class="notice">Fix these inputs to see your report:<ul>${parsed.errors.map((e) => `<li>${escapeHtml(e)}</li>`).join("")}</ul></div>`;
    return;
  }
  const r = analyseWorkload(parsed.lines);
  host.innerHTML = headline(r) + verdictBlock(r) + leverChart(r) + lineBlocks(r) + shareBlock();
  const btn = document.querySelector<HTMLButtonElement>("#copy-share");
  btn?.addEventListener("click", () => {
    const url = encodeShare(parsed.lines);
    void navigator.clipboard?.writeText(url).then(
      () => (btn.textContent = "Link copied"),
      () => window.prompt("Copy this link", url),
    );
  });
}

function headline(r: ReportSummary): string {
  return `
  <section class="kpis" aria-label="Headline numbers">
    <div><span>Current monthly spend</span><strong>${money(r.currentMonthly)}</strong></div>
    <div><span>Optimised monthly spend</span><strong>${money(r.optimisedMonthly)}</strong></div>
    <div class="good"><span>Annual savings</span><strong>${money(r.annualSavings)}</strong></div>
  </section>`;
}

function verdictBlock(r: ReportSummary): string {
  const own = r.monthlySavings - r.leverTotals.committed;
  if (r.verdict === "high_savings")
    return `<section class="cta"><h3>You could save ${money(own)}/month on your own, and ${money(r.monthlySavings)}/month with Meterline.</h3>
      <p>Meterline's routing gateway applies these levers automatically and adds committed-capacity pricing on top.</p>
      <p class="muted">Booking a call needs the lead form, which is not connected in this build.</p></section>`;
  if (r.verdict === "already_efficient")
    return `<section class="notice"><h3>Your setup is already efficient.</h3>
      <p>We found less than ${money(ASSUMPTIONS.lowSavingsThreshold)}/month to save without Meterline, so we won't pretend otherwise.</p></section>`;
  return `<section class="notice"><h3>About ${money(own)}/month to save by changing models and using caching and batch pricing.</h3></section>`;
}

function leverChart(r: ReportSummary): string {
  const max = Math.max(1, ...LEVER_ORDER.map((l) => r.leverTotals[l]));
  const bars = LEVER_ORDER.map((l) => {
    const v = r.leverTotals[l];
    return `<div class="bar"><span>${LEVER_LABELS[l]}</span>
      <div class="track" role="img" aria-label="${LEVER_LABELS[l]}: ${money(v)} per month"><div class="fill lever-${l}" style="width:${(v / max) * 100}%"></div></div>
      <b>${money(v)}/mo</b></div>`;
  }).join("");
  return `<section><h3>Savings by lever <small>(applied in this order, each on top of the previous)</small></h3>${bars}</section>`;
}

function lineBlocks(r: ReportSummary): string {
  return r.lines
    .map((l) => {
      const cur = getModel(l.currentModelId).name;
      const rec = getModel(l.recommendedModelId).name;
      const opts = l.topOptions
        .map((o) => `<tr><td>${o.name}</td><td>${money(o.monthlyCost)}</td><td>Tier ${o.qualityTier}</td><td>${o.tradeOff}</td></tr>`)
        .join("");
      return `<section class="line-result"><h3>${escapeHtml(l.label)}</h3>
        <p><b>${cur}</b> ${money(l.currentMonthlyCost)}/mo → <b>${rec}</b> ${money(l.optimisedBeforeCommitted)}/mo
        <span class="save">saves ${money(l.currentMonthlyCost - l.optimisedBeforeCommitted)}/mo</span></p>
        <p class="muted">${escapeHtml(l.reason)}</p>
        <table><caption>Top three options for this line</caption><thead><tr><th>Model</th><th>Monthly cost*</th><th>Quality</th><th>Trade-off</th></tr></thead><tbody>${opts}</tbody></table>
        <p class="muted small">*With caching and batch applied where the provider offers them.</p></section>`;
    })
    .join("");
}

function shareBlock(): string {
  return `<section class="share"><h3>Share this report</h3>
    <p class="muted">The link contains only models and volumes — no email or company name.</p>
    <button type="button" id="copy-share">Copy shareable link</button></section>`;
}

function init(): void {
  $("#prices-date").textContent = PRICES_CHECKED_ON;
  renderForm();
  renderReport();
  const form = $("#lines");
  form.addEventListener("input", onInput);
  form.addEventListener("change", onInput);
  form.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>("[data-remove]");
    if (!b) return;
    lines.splice(Number(b.dataset.remove), 1);
    save();
    renderForm();
    renderReport();
  });
  $("#add-line").addEventListener("click", () => {
    if (lines.length >= 10) return;
    lines.push({
      id: `l${nextId++}`, label: `Line ${lines.length + 1}`, modelId: "claude-sonnet-5-5", requestsPerMonth: 10000,
      avgInputTokens: 1500, avgOutputTokens: 300, task: "chat", quality: "good_enough", cachedPrefixShare: 0.3, batchableShare: 0,
    });
    save();
    renderForm();
    renderReport();
  });
  $("#reset").addEventListener("click", () => {
    lines = structuredClone(EXAMPLE);
    history.replaceState(null, "", location.pathname);
    save();
    renderForm();
    renderReport();
  });
}

init();
