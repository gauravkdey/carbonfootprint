"use client";

import { useSession } from "next-auth/react";
import { useState } from "react";
import { User, ShieldAlert, Key, Settings, Trash, Check, AlertTriangle } from "lucide-react";
import { signOut } from "next-auth/react";

export default function SettingsPage() {
  const { data: session, update } = useSession();
  const [name, setName] = useState(session?.user?.name || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [updating, setUpdating] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Account deletion states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setUpdating(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/user", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });

      if (!res.ok) throw new Error("Failed to update profile");

      const data = await res.json();
      
      // Update local next-auth session
      await update({
        ...session,
        user: {
          ...session?.user,
          name: data.name,
        },
      });

      setSuccessMsg("Profile details updated successfully!");
    } catch (err) {
      console.error(err);
      setErrorMsg("Failed to update profile details.");
    } finally {
      setUpdating(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      alert("Password must be at least 8 characters");
      return;
    }
    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    setUpdating(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/user", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update password");

      setPassword("");
      setConfirmPassword("");
      setSuccessMsg("Password changed successfully!");
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to update password.");
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      const res = await fetch("/api/user", {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Failed to delete account");

      // Sign out and redirect
      signOut({ callbackUrl: "/" });
    } catch (err) {
      console.error(err);
      alert("Failed to delete account");
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
          Account Settings
        </h2>
        <p className="text-sm text-[var(--muted-foreground)]">
          Manage your personal details, credentials, and app preferences.
        </p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-3 text-emerald-400">
          <Check className="w-5 h-5 flex-shrink-0" />
          <span className="text-xs">{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 text-red-400">
          <ShieldAlert className="w-5 h-5 flex-shrink-0" />
          <span className="text-xs">{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Card */}
        <div className="glass rounded-3xl p-6 space-y-4">
          <h3 className="text-sm font-bold tracking-tight flex items-center gap-2">
            <User className="w-4.5 h-4.5 text-[var(--primary)]" />
            Profile Details
          </h3>
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[var(--muted-foreground)] uppercase">Email address</label>
              <input
                type="text"
                disabled
                value={session?.user?.email || ""}
                className="w-full px-4 py-3 rounded-xl bg-[var(--muted)]/30 border border-[var(--border)]/20 text-xs text-[var(--muted-foreground)] cursor-not-allowed"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[var(--muted-foreground)] uppercase">Display Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[var(--muted)]/50 border border-[var(--border)]/40 text-sm focus:outline-none focus:border-[var(--primary)] transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={updating || name === session?.user?.name}
              className="w-full py-3 rounded-xl gradient-primary text-sm font-semibold text-[var(--primary-foreground)] hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer shadow-md"
            >
              {updating ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>

        {/* Credentials Card */}
        <div className="glass rounded-3xl p-6 space-y-4">
          <h3 className="text-sm font-bold tracking-tight flex items-center gap-2">
            <Key className="w-4.5 h-4.5 text-blue-400" />
            Change Password
          </h3>
          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[var(--muted-foreground)] uppercase">New Password</label>
              <input
                type="password"
                required
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[var(--muted)]/50 border border-[var(--border)]/40 text-sm focus:outline-none focus:border-[var(--primary)] transition-colors"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-[var(--muted-foreground)] uppercase">Confirm Password</label>
              <input
                type="password"
                required
                placeholder="Match password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[var(--muted)]/50 border border-[var(--border)]/40 text-sm focus:outline-none focus:border-[var(--primary)] transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={updating || !password}
              className="w-full py-3 rounded-xl bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-500/20 text-sm font-semibold disabled:opacity-50 transition-all cursor-pointer shadow-md"
            >
              {updating ? "Updating..." : "Update Password"}
            </button>
          </form>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="glass rounded-3xl p-6 border-red-500/20 space-y-4">
        <h3 className="text-sm font-bold tracking-tight text-red-400 flex items-center gap-2">
          <ShieldAlert className="w-4.5 h-4.5" />
          Danger Zone
        </h3>
        <p className="text-xs text-[var(--muted-foreground)] max-w-xl leading-relaxed">
          Permanently delete your profile and wipe all logged emissions ledger data, metrics, and earned achievements. This operation is non-reversible.
        </p>

        <button
          onClick={() => setShowDeleteModal(true)}
          className="px-5 py-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5"
        >
          <Trash className="w-4 h-4" />
          Delete Account
        </button>
      </div>

      {/* Delete account Modal drawer */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowDeleteModal(false)} />
          <div className="glass rounded-3xl p-6 max-w-md w-full relative z-10 space-y-4 border-red-500/30 animate-scale-in">
            <div className="flex items-center gap-3 text-red-400">
              <AlertTriangle className="w-6 h-6" />
              <h4 className="font-bold text-lg">Confirm Account Deletion</h4>
            </div>
            <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
              Are you sure you want to proceed? All your logs, reduction targets, carbon achievements, and profile preferences will be permanently purged from our database.
            </p>
            <div className="flex gap-3 justify-end pt-2">
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
                className="px-4 py-2 rounded-xl bg-[var(--muted)] text-xs font-semibold hover:bg-[var(--muted)]/80 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleting}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-all cursor-pointer flex items-center gap-1"
              >
                {deleting ? "Purging..." : "Permanently Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
