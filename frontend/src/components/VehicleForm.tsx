import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { User } from "../types/domain";

const currentYear = new Date().getFullYear();

const schema = z.object({
  make: z.string().min(1, "Make is required").max(60),
  model: z.string().min(1, "Model is required").max(60),
  year: z
    .string()
    .optional()
    .transform((v) => (v && v.trim() !== "" ? Number(v) : null))
    .pipe(
      z.number().int().min(1886, "Year must be ≥ 1886").max(currentYear + 1, `Year must be ≤ ${currentYear + 1}`).nullable()
    ),
  user_id: z.string().min(1, "User is required"),
});

type FormValues = z.infer<typeof schema>;
type RawFormValues = { make: string; model: string; year?: string; user_id: string };

type VehicleFormProps = {
  users: User[];
  onCreate: (payload: { make: string; model: string; year: number | null; user_id: string }) => Promise<void>;
};

export const VehicleForm = ({ users, onCreate }: VehicleFormProps) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RawFormValues>();

  const onSubmit = async (raw: RawFormValues) => {
    const result = schema.safeParse(raw);
    if (!result.success) return;
    await onCreate(result.data as FormValues & { year: number | null });
    reset();
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/20 flex items-center justify-center">
          <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div>
          <h3 className="font-semibold text-white">Add Vehicle</h3>
          <p className="text-xs text-slate-500">Associate a vehicle with a user</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Make</label>
            <input
              {...register("make")}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm transition-all"
              placeholder="Toyota"
            />
            {errors.make && <p className="mt-1.5 text-xs text-red-400">{errors.make.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Model</label>
            <input
              {...register("model")}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm transition-all"
              placeholder="Camry"
            />
            {errors.model && <p className="mt-1.5 text-xs text-red-400">{errors.model.message}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Year <span className="text-slate-500">(optional)</span></label>
          <input
            {...register("year")}
            type="number"
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm transition-all"
            placeholder="2024"
            min={1886}
            max={currentYear + 1}
          />
          {errors.year && <p className="mt-1.5 text-xs text-red-400">{errors.year.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Owner</label>
          <select
            {...register("user_id")}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm transition-all"
          >
            <option value="">Select a user…</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
            ))}
          </select>
          {errors.user_id && <p className="mt-1.5 text-xs text-red-400">{errors.user_id.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold py-2.5 rounded-xl transition-all"
        >
          {isSubmitting ? "Creating..." : "Create Vehicle"}
        </button>
      </form>
    </div>
  );
};
