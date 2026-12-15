import type { Metadata } from "next";
import { WeekScreen } from "@/components/screens/week-screen";

export const metadata: Metadata = { title: "This week" };

// This week: next 7 days by day, then Later and No date.
export default function WeekPage() {
  return <WeekScreen />;
}
