"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState, useTransition } from "react";

import { inviteUser, updateUserRole } from "@/lib/api";
import { InviteUserResult, TeamUser, UserRole } from "@/lib/types";

type TeamManagementProps = {
  users: TeamUser[];
};

export function TeamManagement({ users }: TeamManagementProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [inviteResult, setInviteResult] = useState<InviteUserResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  async function handleInvite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setInviteResult(null);

    const formData = new FormData(event.currentTarget);

    try {
      setIsSubmitting(true);
      const result = await inviteUser({
        name: String(formData.get("name") ?? ""),
        email: String(formData.get("email") ?? ""),
        role: String(formData.get("role") ?? "counselor") as UserRole,
      });

      setInviteResult(result);
      event.currentTarget.reset();
      startTransition(() => {
        router.refresh();
      });
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Something went wrong while inviting the user.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRoleChange(userId: string, role: UserRole) {
    setError(null);

    try {
      setUpdatingUserId(userId);
      await updateUserRole(userId, { role });
      startTransition(() => {
        router.refresh();
      });
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Something went wrong while updating the role.",
      );
    } finally {
      setUpdatingUserId(null);
    }
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="panel rounded-[1.75rem] p-6">
          <p className="text-sm uppercase tracking-[0.24em] text-[var(--muted)]">
            Invite User
          </p>
          <h2
            className="mt-2 text-2xl font-semibold"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Add a teammate to this workspace
          </h2>
          <form className="mt-6 space-y-4" onSubmit={handleInvite}>
            <Field label="Name" name="name" placeholder="Jordan Lee" />
            <Field label="Email" name="email" type="email" placeholder="jordan@company.com" />
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-[var(--muted)]">Role</span>
              <select
                name="role"
                defaultValue="counselor"
                className="w-full rounded-2xl border border-[var(--border)] bg-white/80 px-4 py-3 outline-none transition focus:border-[rgba(15,123,108,0.45)] focus:ring-4 focus:ring-[rgba(15,123,108,0.12)]"
              >
                <option value="counselor">Counselor</option>
                <option value="admin">Admin</option>
              </select>
            </label>

            {error ? (
              <div className="rounded-2xl border border-[rgba(199,104,61,0.28)] bg-[rgba(199,104,61,0.08)] px-4 py-3 text-sm text-[var(--warning)]">
                {error}
              </div>
            ) : null}

            {inviteResult ? (
              <div className="rounded-2xl border border-[rgba(15,123,108,0.25)] bg-[rgba(15,123,108,0.08)] px-4 py-4 text-sm text-[var(--ink)]">
                <p className="font-semibold">{inviteResult.message}</p>
                <p className="mt-2 text-[var(--muted)]">
                  Temporary password for {inviteResult.user.email}:
                </p>
                <p className="mt-1 font-mono text-sm">{inviteResult.temporaryPassword}</p>
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting || isPending}
              className="w-full rounded-2xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--primary-dark)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting || isPending ? "Inviting..." : "Invite teammate"}
            </button>
          </form>
        </div>

        <div className="panel rounded-[1.75rem] p-6">
          <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-[var(--muted)]">
                Team Directory
              </p>
              <h2
                className="mt-2 text-2xl font-semibold"
                style={{ fontFamily: "var(--font-heading)" }}
              >
                Users in this tenant
              </h2>
            </div>
            <div className="rounded-full bg-[rgba(15,123,108,0.08)] px-3 py-1 text-sm font-medium text-[var(--primary-dark)]">
              {users.length} members
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {users.map((user) => (
              <div
                key={user.id}
                className="rounded-[1.5rem] border border-[var(--border)] bg-white/70 p-5"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">
                      {user.firstName} {user.lastName}
                    </h3>
                    <p className="text-sm text-[var(--muted)]">{user.email}</p>
                    <p className="mt-2 text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                      Added {new Date(user.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <label className="block min-w-44">
                    <span className="mb-2 block text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                      Role
                    </span>
                    <select
                      value={user.role}
                      disabled={updatingUserId === user.id}
                      onChange={(event) =>
                        handleRoleChange(user.id, event.target.value as UserRole)
                      }
                      className="w-full rounded-2xl border border-[var(--border)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[rgba(15,123,108,0.45)] focus:ring-4 focus:ring-[rgba(15,123,108,0.12)] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <option value="admin">Admin</option>
                      <option value="counselor">Counselor</option>
                    </select>
                  </label>
                </div>
              </div>
            ))}

            {!users.length ? (
              <div className="rounded-[1.5rem] border border-dashed border-[var(--border)] p-5 text-sm text-[var(--muted)]">
                No users have been added to this tenant yet.
              </div>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}

type FieldProps = {
  label: string;
  name: string;
  placeholder: string;
  type?: string;
};

function Field({ label, name, placeholder, type = "text" }: FieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-[var(--muted)]">{label}</span>
      <input
        className="w-full rounded-2xl border border-[var(--border)] bg-white/80 px-4 py-3 outline-none transition focus:border-[rgba(15,123,108,0.45)] focus:ring-4 focus:ring-[rgba(15,123,108,0.12)]"
        name={name}
        type={type}
        placeholder={placeholder}
        required
      />
    </label>
  );
}
