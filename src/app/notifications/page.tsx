import type { Metadata } from "next";
import { Breadcrumbs, PageHeader } from "@/components/ui";
import { NotificationPrefs } from "@/components/Governance";

export const metadata = {
  title: "Notification Preferences",
  description: "Choose which events notify you and how: in-app now, email and WhatsApp with accounts launch. Deadline, newly-opened and digest controls.",
  alternates: { canonical: "/notifications" },
};

export default function NotificationsPage() {
  return (
    <div className="gv-container py-10">
      <Breadcrumbs items={[{ label: "Notifications" }]} />
      <PageHeader title="Notifications & communication"
        intro="Useful, controllable messages — never spam, never private data in notifications. In-app inbox works today; email/WhatsApp delivery activates with the backend." />
      <NotificationPrefs />
    </div>
  );
}
