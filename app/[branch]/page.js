import { branches, only } from "../../lib/site";
import BranchView from "../../components/BranchView";

export const dynamicParams = false;
export const generateStaticParams = () => branches.map((b) => ({ branch: b.slug }));
const find = async (params) => { const { branch } = await params; return branches.find((b) => b.slug === branch); };

export async function generateMetadata({ params }) {
  return only ? {} : { title: (await find(params)).name };
}

export default async function BranchPage({ params }) {
  return <BranchView branch={await find(params)} />;
}
