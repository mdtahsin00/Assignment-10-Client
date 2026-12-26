"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { greenbasketApi } from "@/services/greenbasket.service";

function storeIdOf(value: unknown): string {
  if (value && typeof value === "object" && "_id" in value) {
    return String((value as { _id: unknown })._id);
  }
  return typeof value === "string" ? value : "";
}

export default function AdminManagersPage() {
  const qc = useQueryClient();

  const { data: managers, isLoading, isError, error } = useQuery({
    queryKey: ["admin-managers"],
    queryFn: async () => (await greenbasketApi.getManagers()).data,
  });

  const { data: stores } = useQuery({
    queryKey: ["stores"],
    queryFn: async () => (await greenbasketApi.getStores()).data,
  });

  const updateRole = useMutation({
    mutationFn: (vars: { id: string; role: string; assignedStoreId: string | null }) =>
      greenbasketApi.updateUserRole(vars.id, { role: vars.role, assignedStoreId: vars.assignedStoreId }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-managers"] });
      toast.success("User role updated");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  if (isLoading) return <p className="text-sm text-slate-500">Loading managers…</p>;
  if (isError) {
    return (
      <p className="text-sm text-red-600">
        Could not load managers: {error instanceof Error ? error.message : "unknown error"}
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-emerald-950">Store Managers</h1>
        <p className="mt-1 text-sm text-slate-500">
          Assign a store to a manager so they can manage its products and orders. Demoting a
          manager to customer unassigns their store.
        </p>
      </div>

      {!managers?.length ? (
        <p className="rounded-2xl border border-dashed border-emerald-200 bg-white p-8 text-center text-sm text-slate-600">
          No store managers yet. Users who register as “Store Manager” will appear here once
          their account is created.
        </p>
      ) : (
        <div className="space-y-3">
          {managers.map((m) => (
            <div
              key={m._id}
              className="flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-100 bg-white px-5 py-4 shadow-sm"
            >
              <div className="min-w-48 flex-1">
                <p className="font-semibold text-slate-900">{m.name}</p>
                <p className="text-xs text-slate-500">{m.email}</p>
              </div>
              <select
                defaultValue={storeIdOf(m.assignedStoreId)}
                onChange={(e) =>
                  updateRole.mutate({
                    id: m._id,
                    role: "store_manager",
                    assignedStoreId: e.target.value || null,
                  })
                }
                disabled={updateRole.isPending}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                aria-label={`Store for ${m.name}`}
              >
                <option value="">No store assigned</option>
                {(stores ?? []).map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} ({s.city})
                  </option>
                ))}
              </select>
              <button
                onClick={() =>
                  updateRole.mutate({ id: m._id, role: "customer", assignedStoreId: null })
                }
                disabled={updateRole.isPending}
                className="rounded-xl border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
              >
                Demote to customer
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
