import PageTitle from "@/components/admin/PageTitle";
import { ChangePasswordForm, NewAdminForm } from "@/components/admin/AccountForms";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";

export default async function AccountPage() {
  const s = await requireAdmin();
  const admins = await query<{ id: number; email: string; name: string }>("SELECT id, email, name FROM admin_users ORDER BY id");
  return (
    <>
      <PageTitle title="Account" sub={`Signed in as ${s.email}`} />
      <div className="grid gap-6 xl:grid-cols-3">
        <section className="rounded-2xl bg-white p-6 shadow-sm"><h2 className="mb-4 font-semibold">Change password</h2><ChangePasswordForm /></section>
        <section className="rounded-2xl bg-white p-6 shadow-sm"><h2 className="mb-4 font-semibold">Add another admin</h2><NewAdminForm /></section>
        <section className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-semibold">Admins</h2>
          <ul className="divide-y divide-slate-100 text-sm">
            {admins.map((a) => <li key={a.id} className="py-2.5"><p className="font-medium">{a.name}</p><p className="text-muted">{a.email}</p></li>)}
          </ul>
        </section>
      </div>
    </>
  );
}
