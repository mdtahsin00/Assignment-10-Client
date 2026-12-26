"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { greenbasketApi } from "@/services/greenbasket.service";
import { ProfileAvatar } from "@/components/ProfileAvatar";

export default function CustomerProfilePage() {
  const qc = useQueryClient();
  const { data: me, isLoading, isError } = useQuery({
    queryKey: ["me"],
    queryFn: async () => (await greenbasketApi.getMe()).data,
  });

  const [form, setForm] = useState({ name: "", photoUrl: "", phone: "", address: "" });

  useEffect(() => {
    if (me) {
      setForm({
        name: me.name ?? "",
        photoUrl: me.photoUrl ?? "",
        phone: me.phone ?? "",
        address: me.address ?? "",
      });
    }
  }, [me]);

  const save = useMutation({
    mutationFn: () => greenbasketApi.updateMe(form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["me"] });
      toast.success("Profile updated");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  if (isLoading) return <p className="text-sm text-slate-500">Loading your profile…</p>;
  if (isError || !me) return <p className="text-sm text-red-600">Could not load your profile.</p>;

  const inputCls =
    "w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-600";
  const field = (label: string, key: keyof typeof form, placeholder = "") => (
    <div key={key}>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      <input
        value={form[key]}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
        placeholder={placeholder}
        className={inputCls}
      />
    </div>
  );

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="text-2xl font-bold text-emerald-950">Profile</h1>
      <div className="flex items-center gap-4 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        {/* Live preview: follows the Photo URL field as it is typed. */}
        <ProfileAvatar
          name={form.name || me.name}
          photoUrl={form.photoUrl || me.photoUrl}
          className="h-20 w-20"
          textClassName="text-2xl"
        />
        <div>
          <p className="text-base font-semibold text-emerald-950">{me.name}</p>
          <p className="text-sm text-slate-500">
            {me.email} · <span className="capitalize">{me.role.replaceAll("_", " ")}</span>
            {me.assignedStoreId ? " · store assigned" : ""}
          </p>
        </div>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save.mutate();
        }}
        className="space-y-4 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm"
      >
        {field("Full name", "name")}
        {field("Photo URL", "photoUrl", "https://…")}
        {field("Phone", "phone")}
        {field("Default delivery address", "address")}
        <button
          disabled={save.isPending}
          className="rounded-xl bg-emerald-800 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900 disabled:bg-slate-300"
        >
          {save.isPending ? "Saving…" : "Save changes"}
        </button>
      </form>
    </div>
  );
}
