import type { Metadata } from "next";
import { SubjectsScreen } from "@/components/screens/subjects-screen";

export const metadata: Metadata = { title: "Subjects" };

// Subjects: one card per subject with "X of Y done", progress and the next deadline.
export default function SubjectsPage() {
  return <SubjectsScreen />;
}
