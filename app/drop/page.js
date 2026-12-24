import { Suspense } from "react";
import DropForm from "../../components/DropForm";

export const metadata = { title: "Drop material" };

export default function DropPage() {
  return (
    <>
      <h1>Drop material</h1>
      <p className="lead">Share notes, papers or anything useful. No login needed. Files are checked before they appear on the site.</p>
      <Suspense><DropForm /></Suspense>
    </>
  );
}
