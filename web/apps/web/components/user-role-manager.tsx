"use client"

import { useEffect, useMemo, useState } from "react"
import { AlertCircle, CheckCircle2, Loader2, RefreshCw, UserCog } from "lucide-react"

type Role = "passenger" | "operator" | "admin"

type ManagedUser = {
  id: string
  name: string
  email: string
  phone: string | null
  role: Role
  image: string | null
  emailVerified: boolean
  createdAt: string | null
}

type ApiUser = Partial<ManagedUser> & { id?: string; _id?: string }

const roleLabels: Record<Role, string> = {
  passenger: "Passenger",
  operator: "Operator",
  admin: "Admin",
}

const roleStyles: Record<Role, string> = {
  passenger: "bg-mist text-ink border-line",
  operator: "bg-amber-50 text-amber-800 border-amber-200",
  admin: "bg-emerald-50 text-emerald-800 border-emerald-200",
}

function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || ""
}

function normalizeUser(user: ApiUser): ManagedUser | null {
  const id = user.id || user._id
  if (!id) return null
  const role: Role =
    user.role === "admin" || user.role === "operator" ? user.role : "passenger"
  return {
    id,
    name: user.name || "Unnamed user",
    email: user.email || "",
    phone: user.phone ?? null,
    role,
    image: user.image ?? null,
    emailVerified: Boolean(user.emailVerified),
    createdAt: typeof user.createdAt === "string" ? user.createdAt : null,
  }
}

export function UserRoleManager() {
  const [users, setUsers] = useState<ManagedUser[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [savingUserId, setSavingUserId] = useState<string | null>(null)
  const [savedUserId, setSavedUserId] = useState<string | null>(null)
  const [rowError, setRowError] = useState<{ id: string; message: string } | null>(null)

  const counts = useMemo(() => {
    return users.reduce(
      (acc, user) => {
        acc[user.role] += 1
        return acc
      },
      { passenger: 0, operator: 0, admin: 0 } as Record<Role, number>
    )
  }, [users])

  async function loadUsers() {
    const apiBaseUrl = getApiBaseUrl()
    if (!apiBaseUrl) {
      setError("NEXT_PUBLIC_API_URL is missing. Add it to web/apps/web/.env.local.")
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const response = await fetch(`${apiBaseUrl}/api/v1/users`, {
        credentials: "include",
        cache: "no-store",
      })
      const payload = (await response.json().catch(() => null)) as
        | { data?: ApiUser[]; error?: { message?: string } }
        | null

      if (!response.ok) {
        throw new Error(payload?.error?.message || "Failed to load users.")
      }

      const normalized = (payload?.data || [])
        .map(normalizeUser)
        .filter((user): user is ManagedUser => user !== null)
      setUsers(normalized)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadUsers()
  }, [])

  function updateRole(userId: string, role: Role) {
    setUsers((current) =>
      current.map((user) => (user.id === userId ? { ...user, role } : user))
    )
    setSavedUserId(null)
    setRowError(null)
  }

  async function saveUser(userId: string) {
    const apiBaseUrl = getApiBaseUrl()
    const user = users.find((item) => item.id === userId)
    if (!apiBaseUrl || !user) return

    setSavingUserId(userId)
    setSavedUserId(null)
    setRowError(null)
    try {
      const response = await fetch(`${apiBaseUrl}/api/v1/users/${encodeURIComponent(userId)}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ role: user.role }),
      })
      const payload = (await response.json().catch(() => null)) as
        | { data?: ApiUser; error?: { message?: string } }
        | null

      if (!response.ok) {
        throw new Error(payload?.error?.message || "Failed to update role.")
      }

      const updated = payload?.data ? normalizeUser(payload.data) : null
      if (updated) {
        setUsers((current) =>
          current.map((item) => (item.id === userId ? updated : item))
        )
      }
      setSavedUserId(userId)
    } catch (err) {
      setRowError({
        id: userId,
        message: err instanceof Error ? err.message : "Failed to update role.",
      })
    } finally {
      setSavingUserId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {(Object.keys(counts) as Role[]).map((role) => (
          <div
            key={role}
            className="rounded-[1.25rem] border border-line bg-white p-4 shadow-[0_20px_50px_-45px_rgba(8,27,52,0.35)]"
          >
            <p className="text-sm text-steel">{roleLabels[role]}s</p>
            <p className="mt-2 text-2xl font-semibold text-ink">{counts[role]}</p>
          </div>
        ))}
      </div>

      <div className="rounded-[1.75rem] border border-line bg-white shadow-[0_24px_60px_-45px_rgba(8,27,52,0.35)]">
        <div className="border-b border-line px-5 py-5 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-azure">Admin action</p>
              <h2 className="mt-2 text-xl font-semibold text-ink">Manage user roles</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-steel">
                Real users are loaded from the same database. You can change a role
                to Passenger, Operator, or Admin. Admin-only restriction will be
                added later.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loadUsers()}
              className="inline-flex items-center gap-2 rounded-full border border-line px-3.5 py-2 text-sm font-medium text-ink transition-colors hover:bg-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure"
            >
              <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
              Refresh
            </button>
          </div>
        </div>

        {error ? (
          <div className="m-5 flex gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 sm:m-6">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p>{error}</p>
          </div>
        ) : null}

        {loading ? (
          <div className="flex items-center gap-3 px-5 py-10 text-sm text-steel sm:px-6">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Loading users...
          </div>
        ) : !error && users.length === 0 ? (
          <div className="px-5 py-10 text-sm text-steel sm:px-6">No users found.</div>
        ) : null}

        {!loading && users.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left">
              <thead className="bg-mist/50 text-xs font-semibold tracking-wide text-steel uppercase">
                <tr>
                  <th className="px-5 py-3 sm:px-6">User</th>
                  <th className="px-5 py-3 sm:px-6">Current role</th>
                  <th className="px-5 py-3 sm:px-6">Set role</th>
                  <th className="px-5 py-3 sm:px-6">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="px-5 py-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        {user.image ? (
                          <img
                            src={user.image}
                            alt=""
                            className="size-10 rounded-full object-cover bg-mist"
                          />
                        ) : (
                          <div className="flex size-10 items-center justify-center rounded-full bg-mist text-ink">
                            <UserCog className="size-4" aria-hidden="true" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-medium text-ink">{user.name}</p>
                          <p className="truncate text-sm text-steel">{user.email}</p>
                          {user.phone ? (
                            <p className="text-xs text-steel">{user.phone}</p>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 sm:px-6">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${roleStyles[user.role]}`}
                      >
                        {roleLabels[user.role]}
                      </span>
                    </td>
                    <td className="px-5 py-4 sm:px-6">
                      <label className="sr-only" htmlFor={`role-${user.id}`}>
                        Role for {user.name}
                      </label>
                      <select
                        id={`role-${user.id}`}
                        value={user.role}
                        onChange={(e) => updateRole(user.id, e.target.value as Role)}
                        className="w-full max-w-48 rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-azure focus:ring-3 focus:ring-azure/15"
                      >
                        <option value="passenger">Passenger</option>
                        <option value="operator">Operator</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td className="px-5 py-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => void saveUser(user.id)}
                          disabled={savingUserId === user.id}
                          className="inline-flex h-9 items-center justify-center rounded-full bg-ink px-4 text-sm font-semibold text-white transition-colors hover:bg-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-azure focus-visible:ring-offset-2 disabled:opacity-60"
                        >
                          {savingUserId === user.id ? "Saving..." : "Save"}
                        </button>
                        {savedUserId === user.id ? (
                          <span className="inline-flex items-center gap-1.5 text-sm text-emerald-700">
                            <CheckCircle2 className="size-4" aria-hidden="true" />
                            Saved
                          </span>
                        ) : null}
                        {rowError?.id === user.id ? (
                          <span className="text-sm text-red-600">{rowError.message}</span>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </div>
  )
}
