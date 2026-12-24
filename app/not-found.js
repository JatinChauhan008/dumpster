import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <h1>Page not found</h1>
      <p className="lead">It may have moved, or its semester may still be locked. <Link href="/">See all subjects</Link></p>
    </>
  );
}
