import { subjects } from "./site";

// Subjects in locked semesters get no page.
export const subjectParams = () => subjects.filter((s) => !s.closed).map((s) => {
  const [branch, semester, subject] = s.key.split("/");
  return { branch, semester, subject };
});

export async function findSubject(params) {
  const { branch, semester, subject } = await params;
  return subjects.find((s) => s.key === `${branch}/${semester}/${subject}`);
}
