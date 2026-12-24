import { Suspense } from "react";
import Reader from "../../components/Reader";

export const metadata = { title: "Reader" };

// One page for every file. Which one to open is in the address: /read/?file=se/sem-4/...
export default function ReadPage() {
  return <Suspense><Reader /></Suspense>;
}
