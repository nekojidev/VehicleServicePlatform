import { useState, type FormEvent } from "react";

type UserFormProps = {
  onCreate: (payload: { name: string; email: string }) => Promise<void>;
};

export const UserForm = ({ onCreate }: UserFormProps) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!name.trim() || !email.trim()) {
      setError("Name and email are required");
      return;
    }

    setIsSubmitting(true);
    try {
      await onCreate({ name: name.trim(), email: email.trim() });
      setName("");
      setEmail("");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Failed to create user");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="bg-slate-800 p-4 rounded-lg space-y-3" onSubmit={submit}>
      <h3 className="font-semibold text-lg">Create User</h3>
      <input
        className="w-full rounded bg-slate-900 border border-slate-700 p-2"
        placeholder="Name"
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <input
        className="w-full rounded bg-slate-900 border border-slate-700 p-2"
        placeholder="Email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      {error ? <p className="text-red-400 text-sm">{error}</p> : null}
      <button
        type="submit"
        disabled={isSubmitting}
        className="bg-blue-600 hover:bg-blue-500 disabled:bg-blue-900 px-4 py-2 rounded"
      >
        {isSubmitting ? "Creating..." : "Create"}
      </button>
    </form>
  );
};
