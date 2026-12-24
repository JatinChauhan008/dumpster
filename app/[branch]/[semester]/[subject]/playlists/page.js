import { subjectParams, findSubject } from "../../../../../lib/subject-params";
import { SubjectPlaylists } from "../../../../../components/SubjectView";

export const dynamicParams = false;
export const generateStaticParams = subjectParams;
export const generateMetadata = async ({ params }) => ({ title: (await findSubject(params)).name });

export default async function PlaylistsPage({ params }) {
  return <SubjectPlaylists subject={await findSubject(params)} />;
}
