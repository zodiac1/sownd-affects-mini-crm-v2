"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { PersonForm } from "@/types";
import { personSchema } from "@/types/schemas";
import { getPersonUrl } from "@/utils/api";
import { setStorageItem, removeStorageItem, STORAGE_KEYS } from "@/utils/localStorage";
import { securedFetch } from "@/utils/csrf";
import { LoadingSpinner, ErrorAlert, SuccessAlert, FormSkeleton } from "@/components/UXStates";

export default function EditPersonPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  const [form, setForm] = useState<PersonForm | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [fetching, setFetching] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Load initial person data
  useEffect(() => {
    let isMounted = true;
    
    async function fetchPerson() {
      try {
        setLoading(true);
        setError("");
        const res = await fetch(getPersonUrl(id));
        if (!isMounted) return;
        
        if (!res.ok) {
          if (res.status === 404) {
            throw new Error("Person not found");
          }
          throw new Error("Failed to fetch person");
        }
        const data = await res.json();
        setForm(data);
        removeStorageItem(STORAGE_KEYS.EDIT_PERSON_FORM);
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : "Failed to load person");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
          setIsInitialLoad(false);
        }
      }
    }
    if (id) fetchPerson();
    
    return () => { isMounted = false; };
  }, [id]);

  // Save form to localStorage whenever it changes
  useEffect(() => {
    if (form) {
      setStorageItem(STORAGE_KEYS.EDIT_PERSON_FORM, form);
    }
  }, [form]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFetching(true);
    setError("");
    setSuccess("");
    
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
    
    // Zod validation handles all field validation
    const result = personSchema.safeParse(safeForm);
    if (!result.success) {
      setError(result.error.issues[0].message);
      setFetching(false);
      return;
    }
    
    try {
      const res = await securedFetch(getPersonUrl(id), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      
      if (!res.ok) {
        const data = await res.json();
        if (res.status === 404) {
          setError("Person not found");
        } else if (res.status === 409) {
          setError("Email is already in use");
        } else {
          setError(data.error || "Failed to update person");
        }
        setFetching(false);
        return;
      }

      setSuccess("Person updated successfully!");
      removeStorageItem(STORAGE_KEYS.EDIT_PERSON_FORM);
      
      // Redirect after success message shows for a moment
      setTimeout(() => {
        router.push("/people");
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update person");
      setFetching(false);
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    if (!form) return;
    setError(""); // Clear error when user starts editing
    setForm({
      ...form,
      [e.target.name]: e.target.value ?? ""
    });
  }

  const retryFetch = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(getPersonUrl(id));
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error("Person not found");
        }
        throw new Error("Failed to fetch person");
      }
      const data = await res.json();
      setForm(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load person");
    } finally {
      setLoading(false);
    }
  };

  if (loading && isInitialLoad) {
    return (
      <div className="min-h-screen bg-orange-50 p-8">
        <div className="max-w-xl mx-auto bg-white rounded shadow p-8">
          <h1 className="text-2xl font-bold text-orange-700 mb-6">Edit Person</h1>
          <FormSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50 p-8">
      <div className="max-w-xl mx-auto bg-white rounded shadow p-8">
        <h1 className="text-2xl font-bold text-orange-700 mb-6">Edit Person</h1>
        
        {error && (
          <ErrorAlert 
            message={error} 
            onDismiss={() => setError("")}
            retry={loading ? undefined : retryFetch}
          />
        )}
        
        {success && (
          <SuccessAlert 
            message={success}
            onDismiss={() => setSuccess("")}
          />
        )}

        {!form ? (
          <div className="text-center py-12">
            <p className="text-red-600 mb-4">Failed to load person data</p>
            <button
              onClick={retryFetch}
              className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-2 rounded shadow"
            >
              Try Again
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex gap-4">
              <label className="w-1/2">
                <span className="block mb-1 text-sm text-orange-700">First Name <span className="text-red-600">*</span></span>
                <input name="firstName" value={form.firstName} onChange={handleChange} required placeholder="First Name" className="border rounded p-2 w-full focus:outline-orange-500" disabled={fetching} />
              </label>
              <label className="w-1/2">
                <span className="block mb-1 text-sm text-orange-700">Last Name <span className="text-red-600">*</span></span>
                <input name="lastName" value={form.lastName} onChange={handleChange} required placeholder="Last Name" className="border rounded p-2 w-full focus:outline-orange-500" disabled={fetching} />
              </label>
            </div>
            <label className="block">
              <span className="block mb-1 text-sm text-orange-700">Email <span className="text-red-600">*</span></span>
              <input name="email" value={form.email} onChange={handleChange} required placeholder="Email" className="border rounded p-2 w-full focus:outline-orange-500" disabled={fetching} />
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
                disabled={fetching}
              >
                <option value="lead">Lead</option>
                <option value="active">Active</option>
                <option value="churned">Churned</option>
              </select>
            </label>
            <input name="phone" value={form.phone || ""} onChange={handleChange} placeholder="Phone" className="border rounded p-2 w-full focus:outline-orange-500" disabled={fetching} />
            <input name="company" value={form.company || ""} onChange={handleChange} placeholder="Company" className="border rounded p-2 w-full focus:outline-orange-500" disabled={fetching} />
            <input name="roleTitle" value={form.roleTitle || ""} onChange={handleChange} placeholder="Role Title" className="border rounded p-2 w-full focus:outline-orange-500" disabled={fetching} />
            <input name="tags" value={form.tags || ""} onChange={handleChange} placeholder="Tags (comma separated)" className="border rounded p-2 w-full focus:outline-orange-500" disabled={fetching} />
            <textarea name="notes" value={form.notes || ""} onChange={handleChange} placeholder="Notes" className="border rounded p-2 w-full focus:outline-orange-500" disabled={fetching} />
            <input name="source" value={form.source || ""} onChange={handleChange} placeholder="Source" className="border rounded p-2 w-full focus:outline-orange-500" disabled={fetching} />
            <input name="lastContactedAt" value={form.lastContactedAt || ""} onChange={handleChange} placeholder="Last Contacted At (ISO)" className="border rounded p-2 w-full focus:outline-orange-500" disabled={fetching} />
            
            <div className="flex gap-4">
              <button type="submit" disabled={fetching || loading} className="bg-orange-600 hover:bg-orange-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-4 py-2 rounded shadow w-full font-medium transition-colors">
                {fetching ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Saving...
                  </span>
                ) : (
                  "Save Changes"
                )}
              </button>
              <button
                type="button"
                className="bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-800 px-4 py-2 rounded shadow w-full font-medium transition-colors"
                onClick={() => router.push("/people")}
                disabled={fetching}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
