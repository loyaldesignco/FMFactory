import { createProject } from "./actions";

export default function NewProjectPage() {
  return (
    <div className="max-w-lg">
      <h1 className="text-xl font-semibold mb-6">New project</h1>
      <form action={createProject} className="space-y-4">
        <label className="block">
          <span className="block text-sm mb-1">Project name</span>
          <input
            name="name"
            required
            className="w-full rounded border border-line bg-white px-3 py-2"
          />
        </label>
        <label className="block">
          <span className="block text-sm mb-1">Client</span>
          <input
            name="client"
            className="w-full rounded border border-line bg-white px-3 py-2"
          />
        </label>
        <label className="block">
          <span className="block text-sm mb-1">Description</span>
          <textarea
            name="description"
            rows={3}
            className="w-full rounded border border-line bg-white px-3 py-2"
          />
        </label>
        <button className="rounded bg-ink text-paper px-4 py-2 font-medium hover:opacity-90">
          Create project
        </button>
      </form>
    </div>
  );
}
