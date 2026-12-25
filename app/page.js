import { SITE, branches, only } from "../lib/site";
import { BranchTile } from "../components/rows";
import BranchView from "../components/BranchView";
import Stats from "../components/Stats";

// "Dumpster" alone is hard to find in a search, so the home page says what it is.
export const metadata = { title: { absolute: `${SITE.title}: DTU Software Engineering notes and PYQs` } };

export default function Home() {
  if (only) return <><BranchView branch={only} /><Stats /></>;
  return (
    <>
      <div className="intro">
        <h1>Study material <span>for every branch</span></h1>
        <p className="lead">{SITE.tagline}</p>
      </div>
      <ul className="branches">{branches.map((b) => <BranchTile key={b.code} branch={b} />)}</ul>
      <Stats />
    </>
  );
}
