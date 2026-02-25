"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { PersonDto } from "@/types";
import { personSchema } from "@/types/schemas";
import { getPeopleListUrl } from "@/utils/api";
import { getStorageItem, setStorageItem, removeStorageItem, STORAGE_KEYS } from "@/utils/localStorage";
import { securedFetch } from "@/utils/csrf";
import { ErrorAlert, SuccessAlert } from "@/components/UXStates";

const DEFAULT_FORM: PersonDto = {
  firstName: "",
  lastName: "",
  email: "",
  status: "lead",
  phone: undefined,
  company: undefined,
  roleTitle: undefined,
  tags: undefined,
  notes: undefined,
  source: undefined,
  lastContactedAt: undefined
};

export default function AddPersonPage() {
  const router = useRouter();
  const [form, setForm] = useState<PersonDto>(() => {
    return getStorageItem<PersonDto>(STORAGE_KEYS.ADD_PERSON_FORM, DEFAULT_FORM);
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Save form to localStorage whenever it changes
  useEffect(() => {
    setStorageItem(STORAGE_KEYS.ADD_PERSON_FORM, form);
  }, [form]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    
    // Zod validation handles all field validation
    const result = personSchema.safeParse(form);
    if (!result.success) {
      setError(result.error.issues[0].message);
      setLoading(false);
      return;
    }
    
    try {
      // Use API URL helper
      const apiUrl = getPeopleListUrl();
      const res = await securedFetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data)
      });

      if (!res.ok) {
        const data = await res.json();
        if (res.status === 409) {
          setError("Email is already in use");
        } else {
          setError(data.error || "Failed to add person");
        }
        setLoading(false);
        return;
      }

      setSuccess("Person added successfully! Redirecting...");
      removeStorageItem(STORAGE_KEYS.ADD_PERSON_FORM);
      
      // Redirect after success message shows
      setTimeout(() => {
        router.push("/people");
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add person");
      setLoading(false);
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setError(""); // Clear error when user starts typing
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  return (
    <div className="min-h-screen bg-orange-50 p-8">
      <div className="max-w-xl mx-auto bg-white rounded shadow p-8">
        <h1 className="text-2xl font-bold text-orange-700 mb-6">Add Person</h1>
        
        {error && (
          <ErrorAlert 
            message={error} 
            onDismiss={() => setError("")}
          />
        )}
        
        {success && (
          <SuccessAlert 
            message={success}
            onDismiss={() => setSuccess("")}
          />
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-4">
            <label className="w-1/2">
              <span className="block mb-1 text-sm text-orange-700">First Name <span className="text-red-600">*</span></span>
              <input name="firstName" value={form.firstName} onChange={handleChange} required placeholder="First Name" className="border rounded p-2 w-full focus:outline-orange-500" disabled={loading} />
            </label>
            <label className="w-1/2">
              <span className="block mb-1 text-sm text-orange-700">Last Name <span className="text-red-600">*</span></span>
              <input name="lastName" value={form.lastName} onChange={handleChange} required placeholder="Last Name" className="border rounded p-2 w-full focus:outline-orange-500" disabled={loading} />
            </label>
          </div>
          <label className="block">
            <span className="block mb-1 text-sm text-orange-700">Email <span className="text-red-600">*</span></span>
            <input name="email" value={form.email} onChange={handleChange} required placeholder="Email" className="border rounded p-2 w-full focus:outline-orange-500" disabled={loading} />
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
              disabled={loading}
            >
              <option value="lead">Lead</option>
              <option value="active">Active</option>
              <option value="churned">Churned</option>
            </select>
          </label>
          <input name="phone" value={form.phone} onChange={handleChange} placeholder="Phone" className="border rounded p-2 w-full focus:outline-orange-500" disabled={loading} />
          <input name="company" value={form.company} onChange={handleChange} placeholder="Company" className="border rounded p-2 w-full focus:outline-orange-500" disabled={loading} />
          <input name="roleTitle" value={form.roleTitle} onChange={handleChange} placeholder="Role Title" className="border rounded p-2 w-full focus:outline-orange-500" disabled={loading} />
          <input name="tags" value={form.tags} onChange={handleChange} placeholder="Tags (comma separated)" className="border rounded p-2 w-full focus:outline-orange-500" disabled={loading} />
          <textarea name="notes" value={form.notes} onChange={handleChange} placeholder="Notes" className="border rounded p-2 w-full focus:outline-orange-500" disabled={loading} />
          <input name="source" value={form.source} onChange={handleChange} placeholder="Source" className="border rounded p-2 w-full focus:outline-orange-500" disabled={loading} />
          <input name="lastContactedAt" value={form.lastContactedAt} onChange={handleChange} placeholder="Last Contacted At (ISO)" className="border rounded p-2 w-full focus:outline-orange-500" disabled={loading} />
          
          <div className="flex gap-4">
            <button type="submit" disabled={loading} className="bg-orange-600 hover:bg-orange-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-4 py-2 rounded shadow w-full font-medium transition-colors">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Adding...
                </span>
              ) : (
                "Add Person"
              )}
            </button>
            <button
              type="button"
              className="bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-800 px-4 py-2 rounded shadow w-full font-medium transition-colors"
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
