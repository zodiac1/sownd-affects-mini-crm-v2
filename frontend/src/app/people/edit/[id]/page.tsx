"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { z } from "zod";

type PersonForm = {
  firstName: string;
  lastName: string;
  email: string;
  status: string;
  phone?: string;
  company?: string;
  roleTitle?: string;
  tags?: string;
  notes?: string;
  source?: string;
  lastContactedAt?: string;
};

// Define Zod schema for validation
const personSchema = z.object({
  firstName: z.string().min(1, "First Name is required"),
  lastName: z.string().min(1, "Last Name is required"),
  email: z.string().min(1, "Email is required").email("Email format is invalid"),
  status: z.string().min(1, "Status is required"),
  phone: z.string().optional(),
  company: z.string().optional(),
  roleTitle: z.string().optional(),
  tags: z.string().optional(),
  notes: z.string().optional(),
  source: z.string().optional(),
  lastContactedAt: z.string().optional(),
});

export default function EditPersonPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  const [form, setForm] = useState<PersonForm | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  function getPersonUrl(id: string) {
    if (backendUrl) {
      return `${backendUrl.replace(/\/$/, '')}/api/person/${id}`;
    }
    return `/api/person/${id}`;
  }

  useEffect(() => {
    async function fetchPerson() {
      try {
        const res = await fetch(getPersonUrl(id));
        if (!res.ok) throw new Error("Failed to fetch person");
        const data = await res.json();
        setForm(data);
      } catch {
        setError("Failed to load person");
      }
    }
    if (id) fetchPerson();
  }, [id, getPersonUrl]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    // Ensure all optional fields are strings (never null/undefined) for Zod
    const safeForm = {
      ...form,
      phone: form?.phone ?? "",
      company: form?.company ?? "",
      roleTitle: form?.roleTitle ?? "",
      tags: form?.tags ?? "",
      notes: form?.notes ?? "",
      source: form?.source ?? "",
      lastContactedAt: form?.lastContactedAt ?? "",
    };
    // Zod validation
    const result = personSchema.safeParse(safeForm);
    if (!result.success) {
      setError(result.error.issues[0].message);
      setLoading(false);
      return;
    }
    // Client-side validation
    if (!form?.firstName.trim()) {
      setError("First Name is required");
      setLoading(false);
      return;
    }
    if (!form?.lastName.trim()) {
      setError("Last Name is required");
      setLoading(false);
      return;
    }
    if (!form?.email.trim()) {
      setError("Email is required");
      setLoading(false);
      return;
    }
    // Simple email format check
    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      setError("Email format is invalid");
      setLoading(false);
      return;
    }
    if (!form?.status.trim()) {
      setError("Status is required");
      setLoading(false);
      return;
    }
    const res = await fetch(getPersonUrl(id), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    if (res.ok) {
      router.push("/people");
    } else {
      const data = await res.json();
      setError(data.error || "Failed to update person");
    }
    setLoading(false);
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    if (!form) return;
    setForm({
      ...form,
      [e.target.name]: e.target.value ?? ""
    });
  }

  if (!form) return <div className="p-8 text-orange-700">Loading...</div>;

  return (
    <div className="min-h-screen bg-orange-50 p-8">
      <div className="max-w-xl mx-auto bg-white rounded shadow p-8">
        <h1 className="text-2xl font-bold text-orange-700 mb-6">Edit Person</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-4">
            <label className="w-1/2">
              <span className="block mb-1 text-sm text-orange-700">First Name <span className="text-red-600">*</span></span>
              <input name="firstName" value={form.firstName} onChange={handleChange} required placeholder="First Name" className="border rounded p-2 w-full focus:outline-orange-500" />
            </label>
            <label className="w-1/2">
              <span className="block mb-1 text-sm text-orange-700">Last Name <span className="text-red-600">*</span></span>
              <input name="lastName" value={form.lastName} onChange={handleChange} required placeholder="Last Name" className="border rounded p-2 w-full focus:outline-orange-500" />
            </label>
          </div>
          <label className="block">
            <span className="block mb-1 text-sm text-orange-700">Email <span className="text-red-600">*</span></span>
            <input name="email" value={form.email} onChange={handleChange} required placeholder="Email" className="border rounded p-2 w-full focus:outline-orange-500" />
          </label>
          <label className="block">
            <span className="block mb-1 text-sm text-orange-700">Status <span className="text-red-600">*</span></span>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              required
              className="border rounded p-2 w-full focus:outline-orange-500"
              aria-label="Status"
            >
              <option value="lead">Lead</option>
              <option value="active">Active</option>
              <option value="churned">Churned</option>
            </select>
          </label>
          <input name="phone" value={form.phone || ""} onChange={handleChange} placeholder="Phone" className="border rounded p-2 w-full focus:outline-orange-500" />
          <input name="company" value={form.company || ""} onChange={handleChange} placeholder="Company" className="border rounded p-2 w-full focus:outline-orange-500" />
          <input name="roleTitle" value={form.roleTitle || ""} onChange={handleChange} placeholder="Role Title" className="border rounded p-2 w-full focus:outline-orange-500" />
          <input name="tags" value={form.tags || ""} onChange={handleChange} placeholder="Tags (comma separated)" className="border rounded p-2 w-full focus:outline-orange-500" />
          <textarea name="notes" value={form.notes || ""} onChange={handleChange} placeholder="Notes" className="border rounded p-2 w-full focus:outline-orange-500" />
          <input name="source" value={form.source || ""} onChange={handleChange} placeholder="Source" className="border rounded p-2 w-full focus:outline-orange-500" />
          <input name="lastContactedAt" value={form.lastContactedAt || ""} onChange={handleChange} placeholder="Last Contacted At (ISO)" className="border rounded p-2 w-full focus:outline-orange-500" />
          {error && <div className="text-red-600">{error}</div>}
          <div className="flex gap-4">
            <button type="submit" disabled={loading} className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded shadow w-full cursor-pointer">
              {loading ? "Saving..." : "Save Changes"}
            </button>
            <button
              type="button"
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded shadow w-full cursor-pointer"
              onClick={() => router.push("/people")}
              disabled={loading}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
