import s from "./home.module.css";

// Each of these maps to a workflow or template that exists in the product today.
const USES = [
  {
    title: "Clean and export record sets",
    agents:
      "Load a raw export, profile it, remove duplicate rows, fill gaps and map the data to your tables.",
    people: "Review the cleaning results and approve the export.",
  },
  {
    title: "Merge files into one table",
    agents: "Line up the columns across files, combine them and drop repeated rows.",
    people: "Check the merged result before the summary is written.",
  },
  {
    title: "Index location data",
    agents:
      "Load points with latitude and longitude, build a spatial index and export it for the map.",
    people: "Review the index before it is exported.",
  },
  {
    title: "Answer questions over project files",
    agents: "Read the documents and data in a project and answer in plain English, with charts.",
    people: "Ask the questions and judge the answers.",
  },
];

export default function UseCases() {
  return (
    <section id="use-cases" className={`${s.uses} ${s.anchor}`} aria-labelledby="uses-title">
      <div className={s.wrap}>
        <div className={s.sectionHead}>
          <div>
            <span className={`${s.mono} ${s.label}`}>Where teams start</span>
            <h2 id="uses-title" className={s.h2}>
              Good first workflows.
            </h2>
          </div>
          <p className={s.sectionLead}>
            Narrow, repeated jobs where someone already checks the result. Each one uses tools
            and templates that come with Sydiqa.
          </p>
        </div>

        <ol className={s.useList}>
          {USES.map((u, i) => (
            <li key={u.title} className={s.use}>
              <span className={`${s.mono} ${s.num}`}>{String(i + 1).padStart(2, "0")}</span>
              <h3>{u.title}</h3>
              <div className={s.useCol}>
                <span className={s.mono}>Agents</span>
                <p>{u.agents}</p>
              </div>
              <div className={`${s.useCol} ${s.person}`}>
                <span className={s.mono}>Your people</span>
                <p>{u.people}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
