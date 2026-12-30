"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import type { ManagedAccount, ManagedProfileAccess, ManagedStaffMember } from "@/lib/management/workspace";
import { formatDate } from "@/lib/format-date";

type Props = {
  canInviteManagers: boolean;
  accounts: ManagedAccount[];
  staff: ManagedStaffMember[];
  profileAccess: ManagedProfileAccess[];
};

export function ManagementActions({ canInviteManagers, accounts, staff, profileAccess }: Props) {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("managementWorkspace");
  const [inviteStatus, setInviteStatus] = useState("");
  const [accessStatus, setAccessStatus] = useState("");
  const [staffStatus, setStaffStatus] = useState("");
  const [isInviting, setIsInviting] = useState(false);
  const [isSavingAccess, setIsSavingAccess] = useState(false);
  const [revokingGrant, setRevokingGrant] = useState("");
  const [updatingStaffId, setUpdatingStaffId] = useState("");

  async function inviteStaff(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form));
    setIsInviting(true);
    setInviteStatus("");
    try {
      const response = await fetch("/api/management/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) {
        setInviteStatus(invitationErrorMessage(result.error));
        return;
      }
      form.reset();
      setInviteStatus(t("inviteSuccess"));
      router.refresh();
    } catch {
      setInviteStatus(t("networkError"));
    } finally {
      setIsInviting(false);
    }
  }

  async function grantProfileAccess(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      staffUserId: String(data.get("staffUserId")),
      profileUserId: String(data.get("profileUserId")),
      canViewContact: data.get("canViewContact") === "on",
    };
    setIsSavingAccess(true);
    setAccessStatus("");
    try {
      const response = await fetch("/api/management/profile-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) {
        setAccessStatus(accessErrorMessage(result.error));
        return;
      }
      setAccessStatus(t("accessSaved"));
      router.refresh();
    } catch {
      setAccessStatus(t("networkError"));
    } finally {
      setIsSavingAccess(false);
    }
  }

  async function revokeProfileAccess(staffUserId: string, profileUserId: string) {
    const grantId = `${staffUserId}:${profileUserId}`;
    setRevokingGrant(grantId);
    setAccessStatus("");
    try {
      const response = await fetch("/api/management/profile-access", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ staffUserId, profileUserId }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) {
        setAccessStatus(accessErrorMessage(result.error));
        return;
      }
      setAccessStatus(t("accessRevoked"));
      router.refresh();
    } catch {
      setAccessStatus(t("networkError"));
    } finally {
      setRevokingGrant("");
    }
  }

  async function updateStaffStatus(userId: string, status: "active" | "suspended") {
    setUpdatingStaffId(userId);
    setStaffStatus("");
    try {
      const response = await fetch("/api/management/staff", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, status }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) {
        setStaffStatus(staffErrorMessage(result.error));
        return;
      }
      setStaffStatus(t(status === "suspended" ? "staffSuspendedSuccess" : "staffRestoredSuccess"));
      router.refresh();
    } catch {
      setStaffStatus(t("networkError"));
    } finally {
      setUpdatingStaffId("");
    }
  }

  function invitationErrorMessage(error?: string) {
    switch (error) {
      case "manager_invite_forbidden": return t("managerInviteForbidden");
      case "invitation_pending": return t("invitationPending");
      case "not_configured": return t("notConfigured");
      case "unauthorized":
      case "forbidden": return t("forbidden");
      default: return t("inviteFailed");
    }
  }

  function accessErrorMessage(error?: string) {
    switch (error) {
      case "target_not_found": return t("accessTargetMissing");
      case "grant_not_found": return t("accessGrantMissing");
      case "not_configured": return t("notConfigured");
      case "unauthorized":
      case "forbidden": return t("forbidden");
      default: return t("accessFailed");
    }
  }

  function staffErrorMessage(error?: string) {
    switch (error) {
      case "cannot_change_own_access": return t("cannotChangeOwnAccess");
      case "super_admin_protected":
      case "manager_access_forbidden": return t("managerAccessForbidden");
      case "staff_not_found": return t("staffNotFound");
      case "not_configured": return t("notConfigured");
      default: return t("staffUpdateFailed");
    }
  }

  const staffById = new Map(staff.map((member) => [member.id, member]));
  const accountsById = new Map(accounts.map((account) => [account.id, account]));
  const staffAssignable = staff.filter((member) => member.role === "staff" && member.status === "active");

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-xl font-semibold text-black">{t("inviteTitle")}</h2>
        <p className="mt-2 text-sm leading-6 text-black/70">{t("inviteDescription")}</p>
        <form onSubmit={inviteStaff} className="mt-5 grid gap-4">
          <label className="grid gap-2 text-sm font-semibold text-black">
            {t("name")}
            <input required name="name" minLength={2} maxLength={120} autoComplete="name" className="min-h-11 rounded-lg border border-black/20 px-3 text-base" />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-black">
            {t("email")}
            <input required type="email" name="email" autoComplete="email" className="min-h-11 rounded-lg border border-black/20 px-3 text-base" />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-black">
            {t("staffRole")}
            <select name="role" className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base">
              <option value="staff">{t("staffRole")}</option>
              {canInviteManagers && <option value="manager">{t("managerRole")}</option>}
            </select>
          </label>
          <button disabled={isInviting} className="min-h-11 justify-self-start rounded-lg bg-[#FE7F2D] px-5 py-2 font-semibold text-black disabled:opacity-60">
            {isInviting ? t("sendingInvite") : t("sendInvite")}
          </button>
          <p role="status" aria-live="polite" className="min-h-5 text-sm text-black/75">{inviteStatus}</p>
        </form>
      </section>

      <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-xl font-semibold text-black">{t("assignAccessTitle")}</h2>
        <p className="mt-2 text-sm leading-6 text-black/70">{t("assignAccessDescription")}</p>
        {staffAssignable.length === 0 || accounts.length === 0 ? (
          <p className="mt-5 rounded-xl bg-[#1EA0EB]/5 p-4 text-sm text-black/75">{t("accessAssignmentUnavailable")}</p>
        ) : (
          <form onSubmit={grantProfileAccess} className="mt-5 grid gap-4">
            <label className="grid gap-2 text-sm font-semibold text-black">
              {t("staffMember")}
              <select required name="staffUserId" className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base">
                {staffAssignable.map((member) => <option key={member.id} value={member.id}>{member.displayName || member.email} — {member.email}</option>)}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-semibold text-black">
              {t("accountProfile")}
              <select required name="profileUserId" className="min-h-11 rounded-lg border border-black/20 bg-white px-3 text-base">
                {accounts.map((account) => <option key={account.id} value={account.id}>{account.displayName || account.email} — {account.email}</option>)}
              </select>
            </label>
            <label className="flex min-h-11 items-center gap-3 text-sm text-black">
              <input type="checkbox" name="canViewContact" className="h-4 w-4 accent-[#1EA0EB]" />
              {t("allowContact")}
            </label>
            <button disabled={isSavingAccess} className="min-h-11 justify-self-start rounded-lg bg-[#1EA0EB] px-5 py-2 font-semibold text-white disabled:opacity-60">
              {isSavingAccess ? t("savingAccess") : t("saveAccess")}
            </button>
            <p role="status" aria-live="polite" className="min-h-5 text-sm text-black/75">{accessStatus}</p>
          </form>
        )}
      </section>

      <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
        <h2 className="text-xl font-semibold text-black">{t("staffTitle")}</h2>
        <p role="status" aria-live="polite" className="mt-2 min-h-5 text-sm text-black/75">{staffStatus}</p>
        {staff.length === 0 ? (
          <p className="mt-4 text-sm text-black/70">{t("noStaff")}</p>
        ) : (
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {staff.map((member) => (
              <li key={member.id} className="rounded-xl border border-black/10 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="break-words font-semibold text-black">{member.displayName || member.email}</h3>
                    <p className="mt-1 break-words text-sm text-black/70">{member.email}</p>
                  </div>
                  <span className="rounded-full bg-[#1EA0EB]/10 px-3 py-1 text-xs font-semibold text-black">
                    {t(member.status === "active" ? "staffActive" : "staffSuspended")}
                  </span>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <div><dt className="text-black/55">{t("roleLabel")}</dt><dd className="mt-1 font-medium text-black">{t(member.role === "manager" ? "managerRole" : "staffRole")}</dd></div>
                  <div><dt className="text-black/55">{t("lastSignIn")}</dt><dd className="mt-1 font-medium text-black">{member.lastSignInAt ? formatDate(member.lastSignInAt, locale) : t("neverSignedIn")}</dd></div>
                  {member.role === "staff" && <div><dt className="text-black/55">{t("assignedProfiles")}</dt><dd className="mt-1 font-medium text-black">{member.assignedProfileCount}</dd></div>}
                </dl>
                {!member.isSuperAdmin && (member.role === "staff" || canInviteManagers) && (
                  <button
                    type="button"
                    disabled={updatingStaffId === member.id}
                    onClick={() => void updateStaffStatus(member.id, member.status === "active" ? "suspended" : "active")}
                    className="mt-4 min-h-10 rounded-lg border border-black/20 px-4 text-sm font-semibold text-black hover:border-[#FE7F2D] disabled:opacity-60"
                  >
                    {updatingStaffId === member.id
                      ? t("updatingStaff")
                      : t(member.status === "active" ? "suspendAccess" : "restoreAccess")}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
        <h2 className="text-xl font-semibold text-black">{t("profileAccessTitle")}</h2>
        <p role="status" aria-live="polite" className="mt-2 min-h-5 text-sm text-black/75">{accessStatus}</p>
        {profileAccess.length === 0 ? (
          <p className="mt-4 text-sm text-black/70">{t("noProfileAccess")}</p>
        ) : (
          <ul className="mt-4 divide-y divide-black/10">
            {profileAccess.map((grant) => {
              const staffMember = staffById.get(grant.staffUserId);
              const account = accountsById.get(grant.profileUserId);
              if (!staffMember || !account) return null;
              const grantId = `${grant.staffUserId}:${grant.profileUserId}`;
              return (
                <li key={grantId} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="min-w-0">
                    <p className="break-words font-semibold text-black">{account.displayName || account.email}</p>
                    <p className="mt-1 break-words text-sm text-black/65">
                      {t("assignedTo", { staff: staffMember.displayName || staffMember.email })}
                    </p>
                    <p className="mt-1 text-xs text-black/60">
                      {grant.canViewContact ? t("contactVisible") : t("contactHidden")}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={revokingGrant === grantId}
                    onClick={() => void revokeProfileAccess(grant.staffUserId, grant.profileUserId)}
                    className="min-h-10 rounded-lg border border-black/20 px-4 text-sm font-semibold text-black hover:border-[#FE7F2D] disabled:opacity-60"
                  >
                    {revokingGrant === grantId ? t("revokingAccess") : t("revokeAccess")}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
