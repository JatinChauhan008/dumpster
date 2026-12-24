import Link from "next/link";
import { SITE, subjects, only, isOpen } from "../lib/site";
import { SubjectRow, LockIcon } from "./rows";

export default function BranchView({ branch: b }) {
  return (
    <>
      {only ? (
        <div className="intro">
          <h1>Study material <span>for {b.name}</span></h1>
          <p className="lead">{SITE.tagline}</p>
        </div>
      ) : (
        <>
          <Link className="back" href="/">← All branches</Link>
          <h1>{b.name} <span>{b.code}</span></h1>
        </>
      )}
      <div className="semesters">
        {b.semesters.map((n) => {
          const list = subjects.filter((s) => s.branch === b && s.sem === n);
          const open = list.some(isOpen);
          return (
            <section key={n} className={`sem s${(n - 1) % 4 + 1}${open ? "" : " bare"}`}>
              <h2>Semester {n}{!open && <LockIcon />}</h2>
              {!open && <p className="soon">We&apos;re gathering resources for this semester. Check back soon.</p>}
              {list.length > 0 && <ul>{list.map((s) => <SubjectRow key={s.key} subject={s} />)}</ul>}
            </section>
          );
        })}
      </div>
    </>
  );
}
