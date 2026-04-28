import { Show } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { Bell, FileText, MapPin, Plus, Settings, Sprout, UserRound } from "lucide-react";

const dashboardActions = [
  { label: "Profile", icon: UserRound },
  { label: "My Farms", icon: MapPin },
  { label: "Add Farm", icon: Plus },
  { label: "Notifications", icon: Bell },
  { label: "Settings", icon: Settings },
  { label: "Reports", icon: FileText }
];

export default async function DashboardPage() {
  const { userId } = await auth();

  return (
    <main className="dashboard-shell">
      <section className="dashboard-hero">
        <p className="panel-label">User Dashboard</p>
        <h1>Farm command center</h1>
        <p className="muted">Manage farms, reports, notifications, and profile settings from one place.</p>
      </section>

      <Show when="signed-out">
        <section className="dashboard-card">
          <h2>Sign in required</h2>
          <p className="muted">Use the sign-in button in the navbar to access saved farms and reports.</p>
          <Link className="primary-button dashboard-link" href="/">Back to AgriSmart</Link>
        </section>
      </Show>

      <Show when="signed-in">
        <section className="dashboard-grid">
          <article className="dashboard-card">
            <Sprout size={26} aria-hidden="true" />
            <h2>Active profile</h2>
            <p className="muted">Clerk user ID</p>
            <strong>{userId}</strong>
          </article>
          {dashboardActions.map(({ label, icon: Icon }) => (
            <article className="dashboard-card" key={label}>
              <Icon size={24} aria-hidden="true" />
              <h2>{label}</h2>
              <p className="muted">Ready for Supabase-backed records in the next backend phase.</p>
            </article>
          ))}
        </section>
      </Show>
    </main>
  );
}
