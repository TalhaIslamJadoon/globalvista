import type { Metadata } from "next";
import { courses } from "@/lib/data/universities";
import { CourseFinder } from "@/components/filters";
import { Breadcrumbs, PageHeader, WhatsAppCTA } from "@/components/ui";

export const metadata: Metadata = {
  title: "Course Finder",
  description: "Search verified programmes by level, subject and country, with official programme links.",
  alternates: { canonical: "/courses" },
};

export default function CoursesPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Courses" }]} />
      <PageHeader title="Course finder"
        intro="Programmes we have verified context for, including Erasmus Mundus joint masters with their scholarships. Every course links to its official programme page for current fees, requirements and deadlines." />
      <CourseFinder items={courses} />
      <div className="mt-12"><WhatsAppCTA context="courses" /></div>
    </div>
  );
}
