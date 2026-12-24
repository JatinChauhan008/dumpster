import { subjectParams, findSubject } from "../../../../lib/subject-params";
import { SubjectFiles } from "../../../../components/SubjectView";

export const dynamicParams = false;
export const generateStaticParams = subjectParams;
export const generateMetadata = async ({ params }) => ({ title: (await findSubject(params)).name });

export default async function SubjectPage({ params }) {
  return <SubjectFiles subject={await findSubject(params)} />;
}
