import { Mail, Phone, MailOpen } from "lucide-react";
import PageTitle from "@/components/admin/PageTitle";
import { DeleteButton } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { deleteMessageAction, toggleMessageReadAction } from "../../actions";

type Msg = { id: number; name: string; email: string; phone: string | null; message: string; locale: string; is_read: boolean; created_at: Date };

export default async function MessagesAdmin() {
  await requireAdmin();
  const msgs = await query<Msg>("SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 200");
  return (
    <>
      <PageTitle title="Messages" sub="Messages sent from the contact form." />
      <div className="space-y-3">
        {msgs.map((m) => (
          <article key={m.id} className={`rounded-2xl bg-white p-6 shadow-sm ${m.is_read ? "opacity-75" : "border-s-4 border-brand-500"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold" dir="auto">{m.name} <span className="ms-2 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-semibold uppercase text-slate-500">{m.locale}</span></p>
                <div className="mt-1 flex flex-wrap gap-x-4 text-sm text-brand-600">
                  <a href={`mailto:${m.email}`} className="inline-flex items-center gap-1 hover:underline"><Mail className="h-3.5 w-3.5" />{m.email}</a>
                  {m.phone && <a href={`tel:${m.phone}`} className="inline-flex items-center gap-1 hover:underline"><Phone className="h-3.5 w-3.5" />{m.phone}</a>}
                </div>
              </div>
              <div className="flex items-center gap-1">
                <span className="me-2 text-xs text-muted">{new Date(m.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
                <form action={toggleMessageReadAction}><input type="hidden" name="id" value={m.id} />
                  <button className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"><MailOpen className="h-4 w-4" />{m.is_read ? "Mark unread" : "Mark read"}</button>
                </form>
                <DeleteButton action={deleteMessageAction} id={m.id} />
              </div>
            </div>
            <p className="mt-4 whitespace-pre-line leading-relaxed text-slate-700" dir="auto">{m.message}</p>
          </article>
        ))}
        {msgs.length === 0 && <p className="rounded-2xl bg-white p-12 text-center text-muted shadow-sm">No messages yet.</p>}
      </div>
    </>
  );
}
