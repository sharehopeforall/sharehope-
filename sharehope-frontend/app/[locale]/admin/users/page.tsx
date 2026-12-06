"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Eye, EyeOff, FilePenLine, Loader2, MailPlus, RefreshCw, ShieldCheck, UserCheck, UserRoundPlus, UserX } from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { useCurrentUser } from "@/hooks/useAuth";
import { usersApi, type AdminUserRecord, type AdminUserStatus, type InviteUserResult } from "@/lib/api/users";
import { authApi } from "@/lib/api/auth";
import type { AdminRole } from "@/types/user";
import { useRouter } from "@/i18n/navigation";

const fieldClass = "mt-2 h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-brand-navy outline-none transition focus:border-brand-green focus:ring-4 focus:ring-brand-green/10";

export default function AdminUsersPage() {
  const router = useRouter();
  const currentUser = useCurrentUser().data;
  const [role, setRole] = useState<AdminRole>("CONTENT_EDITOR");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<InviteUserResult | null>(null);
  const [resendMessage, setResendMessage] = useState("");
  const [editingEmail, setEditingEmail] = useState(false);
  const [emailChangePending, setEmailChangePending] = useState(false);
  const [emailChangeError, setEmailChangeError] = useState("");
  const [showEmailPassword, setShowEmailPassword] = useState(false);
  const [administrators, setAdministrators] = useState<AdminUserRecord[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState("");
  const [accessPending, setAccessPending] = useState<string | null>(null);

  const loadAdministrators = useCallback(async () => {
    setUsersLoading(true); setUsersError("");
    try { setAdministrators(await usersApi.list()); }
    catch (reason) { setUsersError(reason instanceof Error ? reason.message : "Administrators could not be loaded."); }
    finally { setUsersLoading(false); }
  }, []);

  useEffect(() => {
    if (currentUser?.role !== "SUPER_ADMIN") return;

    let cancelled = false;
    usersApi.list()
      .then((records) => {
        if (!cancelled) setAdministrators(records);
      })
      .catch((reason) => {
        if (!cancelled) {
          setUsersError(reason instanceof Error ? reason.message : "Administrators could not be loaded.");
        }
      })
      .finally(() => {
        if (!cancelled) setUsersLoading(false);
      });

    return () => { cancelled = true; };
  }, [currentUser?.role]);

  const changeAccess = async (administrator: AdminUserRecord, role: AdminRole, status: AdminUserStatus) => {
    setAccessPending(administrator.id); setUsersError("");
    try {
      const updated = await usersApi.updateAccess(administrator.id, role, status);
      setAdministrators((current) => current.map((item) => item.id === updated.id ? updated : item));
    } catch (reason) {
      setUsersError(reason instanceof Error ? reason.message : "Administrator access could not be updated.");
    } finally { setAccessPending(null); }
  };

  const resendExistingInvitation = async (administrator: AdminUserRecord) => {
    setAccessPending(administrator.id); setUsersError("");
    try { await usersApi.resendInvitation(administrator.id); }
    catch (reason) { setUsersError(reason instanceof Error ? reason.message : "The invitation could not be resent."); }
    finally { setAccessPending(null); }
  };

  const changeEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setEmailChangePending(true); setEmailChangeError("");
    try {
      await authApi.changeEmail(String(form.get("newEmail") ?? "").trim(), String(form.get("currentPassword") ?? ""));
      router.replace("/admin/login");
    } catch (reason) {
      setEmailChangeError(reason instanceof Error ? reason.message : "The email address could not be changed.");
      setEmailChangePending(false);
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPending(true); setError(""); setResult(null);
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      const invitation = await usersApi.invite({
        firstName: String(form.get("firstName") ?? "").trim(),
        lastName: String(form.get("lastName") ?? "").trim(),
        email: String(form.get("email") ?? "").trim(),
        role,
      });
      setResult(invitation);
      void loadAdministrators();
      formElement.reset();
      setRole("CONTENT_EDITOR");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The invitation could not be created.");
    } finally { setPending(false); }
  };

  return (
    <>
      <AdminHeader title="Administrators" />
      <main className="mx-auto grid w-full max-w-6xl gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:p-10">
        <section>
          <p className="font-mono-spaced text-[11px] font-bold uppercase tracking-[.2em] text-brand-green">Access management</p>
          <h1 className="font-serif mt-2 text-3xl font-semibold text-brand-navy">Invite an administrator</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">Add a trusted team member and assign the access level that matches their responsibilities.</p>

          <form onSubmit={submit} className="mt-8 space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-semibold text-brand-navy">First name<input name="firstName" required autoComplete="given-name" className={fieldClass} /></label>
              <label className="text-sm font-semibold text-brand-navy">Last name<input name="lastName" required autoComplete="family-name" className={fieldClass} /></label>
            </div>
            <label className="block text-sm font-semibold text-brand-navy">Email address<input name="email" type="email" required autoComplete="email" placeholder="name@sharehope.org" className={fieldClass} /></label>

            <fieldset>
              <legend className="text-sm font-semibold text-brand-navy">Role</legend>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <button type="button" onClick={() => setRole("CONTENT_EDITOR")} aria-pressed={role === "CONTENT_EDITOR"} className={`rounded-xl border p-4 text-left transition ${role === "CONTENT_EDITOR" ? "border-brand-green bg-[#EFF6FF] ring-2 ring-brand-green/10" : "border-slate-200 hover:border-slate-300"}`}><FilePenLine size={19} className="text-brand-green" aria-hidden="true" /><span className="mt-3 block text-sm font-bold text-brand-navy">Content Editor</span><span className="mt-1 block text-xs leading-5 text-slate-500">Creates and updates website content and events.</span></button>
                <button type="button" onClick={() => setRole("SUPER_ADMIN")} aria-pressed={role === "SUPER_ADMIN"} className={`rounded-xl border p-4 text-left transition ${role === "SUPER_ADMIN" ? "border-brand-orange bg-orange-50 ring-2 ring-brand-orange/10" : "border-slate-200 hover:border-slate-300"}`}><ShieldCheck size={19} className="text-brand-orange" aria-hidden="true" /><span className="mt-3 block text-sm font-bold text-brand-navy">Super Administrator</span><span className="mt-1 block text-xs leading-5 text-slate-500">Full access, including publishing and users.</span></button>
              </div>
            </fieldset>

            {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">{error}</p>}
            {result && <div role="status" className={`flex gap-3 rounded-xl border px-4 py-3 text-sm ${result.emailSent ? "border-blue-200 bg-blue-50 text-blue-900" : "border-amber-300 bg-amber-50 text-amber-950"}`}><CheckCircle2 size={19} className="mt-0.5 shrink-0" aria-hidden="true" /><div><p className="font-bold">{result.emailSent ? "Invitation sent" : "Administrator created; email delivery failed"}</p><p className="mt-0.5">{result.email} was added as {result.role === "SUPER_ADMIN" ? "a Super Administrator" : "a Content Editor"}.{!result.emailSent && " Check the Brevo sender/domain configuration, then resend."}</p><button type="button" className="mt-2 font-bold underline" onClick={async()=>{try{await usersApi.resendInvitation(result.userId);setResendMessage("A fresh invitation was sent.");}catch(reason){setResendMessage(reason instanceof Error ? reason.message : "The invitation could not be resent.");}}}>Resend invitation</button>{resendMessage&&<p className="mt-1">{resendMessage}</p>}</div></div>}

            <button type="submit" disabled={pending} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-navy px-5 text-sm font-bold text-white transition hover:bg-[#173A59] disabled:cursor-wait disabled:opacity-60">{pending ? <Loader2 className="animate-spin" size={17} aria-hidden="true" /> : <MailPlus size={17} aria-hidden="true" />}{pending ? "Creating invitation…" : "Invite administrator"}</button>
          </form>
        </section>

        <aside className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-brand-green"><UserRoundPlus size={20} aria-hidden="true" /></div>
            <h2 className="mt-4 font-semibold text-brand-navy">Signed-in administrator</h2>
            <p className="mt-3 text-sm font-bold text-slate-800">{currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : "Loading…"}</p>
            {currentUser && <><p className="mt-1 break-all text-xs text-slate-500">{currentUser.email}</p><span className="mt-4 inline-flex rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-600">{currentUser.role === "SUPER_ADMIN" ? "Super Administrator" : "Content Editor"}</span><button type="button" onClick={() => { setEditingEmail((value) => !value); setEmailChangeError(""); setShowEmailPassword(false); }} className="mt-4 block text-xs font-bold text-brand-navy underline">{editingEmail ? "Cancel email change" : "Change email address"}</button>{editingEmail && <form onSubmit={changeEmail} className="mt-4 space-y-3 border-t border-slate-200 pt-4"><label className="block text-xs font-semibold text-brand-navy">New email<input name="newEmail" type="email" required defaultValue={currentUser.email} autoComplete="email" className={fieldClass} /></label><label className="block text-xs font-semibold text-brand-navy">Current password<span className="relative mt-2 block"><input name="currentPassword" type={showEmailPassword ? "text" : "password"} required autoComplete="current-password" className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 pr-11 text-sm font-normal text-brand-navy outline-none focus:border-brand-green focus:ring-4 focus:ring-brand-green/10"/><button type="button" onClick={() => setShowEmailPassword((visible) => !visible)} aria-label={showEmailPassword ? "Hide current password" : "Show current password"} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-slate-500 hover:text-brand-navy">{showEmailPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span></label>{emailChangeError && <p role="alert" className="text-xs font-semibold text-red-700">{emailChangeError}</p>}<button disabled={emailChangePending} className="h-10 w-full rounded-lg bg-brand-navy text-xs font-bold text-white disabled:opacity-50">{emailChangePending ? "Updating…" : "Update email and sign out"}</button></form>}</>}
          </div>
          <div className="rounded-2xl bg-brand-navy p-6 text-white"><h2 className="font-semibold">Choose roles carefully</h2><p className="mt-2 text-sm leading-6 text-white/70">Only Super Administrators can invite users or publish website changes. Give this role only to trusted account owners.</p></div>
        </aside>

        <section className="lg:col-span-2">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="font-mono-spaced text-[11px] font-bold uppercase tracking-[.2em] text-brand-green">Authorized access</p><h2 className="font-serif mt-2 text-3xl font-semibold text-brand-navy">Administrators</h2><p className="mt-2 text-sm text-slate-600">People who can sign in to the ShareHope administration portal.</p></div>
            <button type="button" onClick={() => void loadAdministrators()} disabled={usersLoading} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-brand-navy shadow-sm disabled:opacity-50"><RefreshCw size={16} className={usersLoading ? "animate-spin" : ""} />Refresh</button>
          </div>
          {usersError && <p role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">{usersError}</p>}
          <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {usersLoading ? <div className="flex items-center justify-center gap-2 p-10 text-sm text-slate-500"><Loader2 className="animate-spin" size={18} />Loading administrators…</div> : administrators.length === 0 ? <p className="p-10 text-center text-sm text-slate-500">No administrator accounts were found.</p> : <div className="divide-y divide-slate-100">{administrators.map((administrator) => {
              const busy = accessPending === administrator.id;
              const date = administrator.activatedAt ?? administrator.invitedAt ?? administrator.createdAt;
              return <article key={administrator.id} className="grid gap-4 p-5 md:grid-cols-[minmax(220px,1.4fr)_150px_180px_auto] md:items-center">
                <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="truncate font-bold text-brand-navy">{administrator.firstName} {administrator.lastName}</h3>{administrator.protectedOwner && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-800">Owner</span>}{administrator.currentUser && <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold uppercase text-brand-green">You</span>}</div><p className="mt-1 truncate text-sm text-slate-500">{administrator.email}</p><p className="mt-1 text-xs text-slate-400">{administrator.status === "INVITED" ? "Invited" : "Joined"} {new Date(date).toLocaleDateString()}</p></div>
                <span className={`w-fit rounded-full px-3 py-1 text-[11px] font-bold uppercase ${administrator.status === "ACTIVE" ? "bg-emerald-100 text-emerald-800" : administrator.status === "INVITED" ? "bg-amber-100 text-amber-800" : "bg-slate-200 text-slate-700"}`}>{administrator.status.toLowerCase()}</span>
                <select aria-label={`Role for ${administrator.firstName} ${administrator.lastName}`} value={administrator.role} disabled={busy || administrator.currentUser || administrator.protectedOwner} onChange={(event) => void changeAccess(administrator, event.target.value as AdminRole, administrator.status)} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-brand-navy disabled:bg-slate-50 disabled:text-slate-400"><option value="CONTENT_EDITOR">Content Editor</option><option value="SUPER_ADMIN">Super Administrator</option></select>
                <div className="flex justify-start md:justify-end">{administrator.protectedOwner ? <span className="text-xs font-semibold text-amber-700">Protected owner</span> : administrator.status === "INVITED" ? <button type="button" disabled={busy} onClick={() => void resendExistingInvitation(administrator)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-brand-navy disabled:opacity-50">{busy ? "Sending…" : "Resend invite"}</button> : administrator.currentUser ? <span className="text-xs font-semibold text-slate-400">Current session</span> : administrator.status === "ACTIVE" ? <button type="button" disabled={busy} onClick={() => { if (window.confirm(`Suspend access for ${administrator.firstName} ${administrator.lastName}? Their existing sessions will be revoked.`)) void changeAccess(administrator, administrator.role, "DISABLED"); }} className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-700 disabled:opacity-50"><UserX size={14} />Suspend</button> : <button type="button" disabled={busy} onClick={() => void changeAccess(administrator, administrator.role, "ACTIVE")} className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-800 disabled:opacity-50"><UserCheck size={14} />Reactivate</button>}</div>
              </article>;
            })}</div>}
          </div>
          <p className="mt-3 text-xs leading-5 text-slate-500">Role and status changes revoke existing sessions. Your own access cannot be changed here. The ShareHope owner and the final active Super Administrator are protected.</p>
        </section>
      </main>
    </>
  );
}
