import type { Metadata } from "next";
import AdminClient from "@/components/AdminClient";

export const metadata: Metadata = {
  title: "Admin — Orders",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="container section">
      <h1>Admin — Orders</h1>
      <p className="admin-warning" role="note">
        ⚠️ Front-end demo admin: orders below are saved only in this browser
        (localStorage). Real order notifications and a database are the next
        roadmap step and must be connected before running real ads.
      </p>
      <AdminClient />
    </div>
  );
}
