import s from "./home.module.css";

// Each figure is true of the product today: the six step types in the builder,
// the providers in lib/models.ts, and the tool registry (152 at last count).
const FACTS = [
  { n: "6", label: "Kinds of step", body: "Start, agent, tool, condition, approval and end." },
  { n: "3", label: "Model providers", body: "OpenAI, Anthropic and Google, chosen for each agent." },
  { n: "150", pre: "About", label: "Built-in tools", body: "For files, PDFs, data cleaning, SQL, maps, git and Google Cloud." },
];

/** A band of plain numbers about the product, in very large type. */
export default function Facts() {
  return (
    <section className={s.facts} aria-label="Sydiqa in numbers">
      <div className={s.wrap}>
        <dl className={s.factGrid}>
          {FACTS.map((f) => (
            <div key={f.label} className={s.fact}>
              <dt className={`${s.mono} ${s.factLabel}`}>{f.label}</dt>
              <dd>
                <span className={s.factNum}>
                  {f.pre && <span className={s.factPre}>{f.pre}</span>}
                  {f.n}
                </span>
                <span className={s.factBody}>{f.body}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
