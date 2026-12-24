import Stats from "../../components/Stats";

export const metadata = { title: "Stats" };

export default function StatsPage() {
  return (
    <>
      <h1>Stats</h1>
      <p className="lead">How much Dumpster is being used. No names, logins or cookies are involved.</p>
      <Stats />
    </>
  );
}
