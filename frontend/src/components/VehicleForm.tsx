import { useState, type FormEvent } from "react";

type VehicleFormProps = {
  onCreate: (payload: {
    make: string;
    model: string;
    year: number | null;
    user_id: string;
  }) => Promise<void>;
};

export const VehicleForm = ({ onCreate }: VehicleFormProps) => {
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [userId, setUserId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!make.trim() || !model.trim() || !userId.trim()) {
      setError("Make, model and user_id are required");
      return;
    }

    const parsedYear = year.trim().length > 0 ? Number(year) : null;
    if (parsedYear !== null && Number.isNaN(parsedYear)) {
      setError("Year must be a number");
      return;
    }

    setIsSubmitting(true);
    try {
      await onCreate({
        make: make.trim(),
        model: model.trim(),
        year: parsedYear,
        user_id: userId.trim(),
      });
      setMake("");
      setModel("");
      setYear("");
      setUserId("");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Failed to create vehicle");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="bg-slate-800 p-4 rounded-lg space-y-3" onSubmit={submit}>
      <h3 className="font-semibold text-lg">Create Vehicle</h3>
      <input
        className="w-full rounded bg-slate-900 border border-slate-700 p-2"
        placeholder="Make"
        value={make}
        onChange={(event) => setMake(event.target.value)}
      />
      <input
        className="w-full rounded bg-slate-900 border border-slate-700 p-2"
        placeholder="Model"
        value={model}
        onChange={(event) => setModel(event.target.value)}
      />
      <input
        className="w-full rounded bg-slate-900 border border-slate-700 p-2"
        placeholder="Year (optional)"
        value={year}
        onChange={(event) => setYear(event.target.value)}
      />
      <input
        className="w-full rounded bg-slate-900 border border-slate-700 p-2"
        placeholder="User ID"
        value={userId}
        onChange={(event) => setUserId(event.target.value)}
      />
      {error ? <p className="text-red-400 text-sm">{error}</p> : null}
      <button
        type="submit"
        disabled={isSubmitting}
        className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-900 px-4 py-2 rounded"
      >
        {isSubmitting ? "Creating..." : "Create"}
      </button>
    </form>
  );
};
