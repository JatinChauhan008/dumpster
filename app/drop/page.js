import { Suspense } from "react";
import { SITE } from "../../lib/site";
import DropForm from "../../components/DropForm";

export const metadata = { title: "Drop material" };

export default function DropPage() {
  const open = SITE.upload?.url && SITE.upload?.key;
  return (
    <>
      <h1>Drop material</h1>
      {open ? (
        <>
          <p className="lead">Share notes, papers or anything useful. No login needed. Files are checked before they appear on the site.</p>
          <Suspense><DropForm /></Suspense>
        </>
      ) : <p className="lead">Uploads aren&apos;t open yet. Please check back soon.</p>}
    </>
  );
}
