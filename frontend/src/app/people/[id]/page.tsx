"use client";

import { useRouter, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Person } from "@/types";
import { getPersonUrl, getStatusBadgeClass } from "@/utils/api";
import { safeText } from "@/utils/sanitize";
import { LoadingSpinner, ErrorAlert, EmptyState } from "@/components/UXStates";

export default function ViewPersonPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  const [person, setPerson] = useState<Person | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    
    async function fetchPerson() {
      try {
        const res = await fetch(getPersonUrl(id));
        if (!isMounted) return;
        
        if (!res.ok) {
          if (res.status === 404) {
            throw new Error("Person not found");
          }
          throw new Error("Failed to fetch person");
        }
        const data = await res.json();
        setPerson(data);
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : "Failed to load person");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }
    if (id) fetchPerson();
    
    return () => { isMounted = false; };
  }, [id]);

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
      setPerson(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load person");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-orange-50 p-8">
      <div className="max-w-xl mx-auto bg-white rounded shadow p-8">
        <h1 className="text-2xl font-bold text-orange-700 mb-6">Person Details</h1>
        <LoadingSpinner message="Loading person information..." />
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-orange-50 p-8">
      <div className="max-w-xl mx-auto bg-white rounded shadow p-8">
        <h1 className="text-2xl font-bold text-orange-700 mb-6">Person Details</h1>
        <ErrorAlert 
          message={error}
          retry={retryFetch}
          onDismiss={() => setError("")}
        />
        <button
          className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded shadow cursor-pointer"
          onClick={() => router.push("/people")}
        >
          Back to List
        </button>
      </div>
    </div>
  );

  if (!person) return (
    <div className="min-h-screen bg-orange-50 p-8">
      <div className="max-w-xl mx-auto bg-white rounded shadow p-8">
        <EmptyState
          title="Person Not Found"
          message="The person you're looking for doesn't exist or has been deleted."
          actionLabel="Back to List"
          onAction={() => router.push("/people")}
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-orange-50 p-8">
      <div className="max-w-xl mx-auto bg-white rounded shadow p-8">
        <h1 className="text-2xl font-bold text-orange-700 mb-6">Person Details</h1>
        <div className="space-y-2 mb-6">
          <div><span className="font-semibold text-orange-700">Name:</span> {safeText(person.firstName)} {safeText(person.lastName)}</div>
          <div><span className="font-semibold text-orange-700">Email:</span> {safeText(person.email)}</div>
          <div>
            <span className="font-semibold text-orange-700">Status:</span>{' '}
            <span
              className={getStatusBadgeClass(person.status)}
            >
              {person.status}
            </span>
          </div>
          {person.phone && <div><span className="font-semibold text-orange-700">Phone:</span> {safeText(person.phone)}</div>}
          {person.company && <div><span className="font-semibold text-orange-700">Company:</span> {safeText(person.company)}</div>}
          {person.roleTitle && <div><span className="font-semibold text-orange-700">Role Title:</span> {safeText(person.roleTitle)}</div>}
          {person.tags && <div><span className="font-semibold text-orange-700">Tags:</span> {safeText(Array.isArray(person.tags) ? person.tags.join(', ') : person.tags)}</div>}
          {person.notes && <div><span className="font-semibold text-orange-700">Notes:</span> <span className="whitespace-pre-wrap">{safeText(person.notes)}</span></div>}
          {person.source && <div><span className="font-semibold text-orange-700">Source:</span> {safeText(person.source)}</div>}
          {person.lastContactedAt && <div><span className="font-semibold text-orange-700">Last Contacted At:</span> {safeText(person.lastContactedAt)}</div>}
        </div>
        <div className="flex gap-2">
          <button
            className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded shadow cursor-pointer flex-1"
            onClick={() => router.push(`/people/edit/${person.id}`)}
          >
            Edit
          </button>
          <button
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded shadow cursor-pointer flex-1"
            onClick={() => router.push("/people")}
          >
            Back to List
          </button>
        </div>
      </div>
    </div>
  );
}
