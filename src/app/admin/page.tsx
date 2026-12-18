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
      <p className="section-sub">
        Website se aanay walay tamam orders yahan nazar aate hain — customer ki
        details ke sath. Status badal kar order ko Confirmed / Delivered mark karen.
      </p>
      <AdminClient />
    </div>
  );
}
