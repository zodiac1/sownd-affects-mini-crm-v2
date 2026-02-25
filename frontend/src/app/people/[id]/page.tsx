"use client";

import { useRouter, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Person } from "@/types";
import { getPersonUrl, getStatusBadgeClass } from "@/utils/api";

export default function ViewPersonPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  const [person, setPerson] = useState<Person | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPerson() {
      try {
        const res = await fetch(getPersonUrl(id));
        if (!res.ok) throw new Error("Failed to fetch person");
        const data = await res.json();
        setPerson(data);
      } catch {
        setError("Failed to load person");
      }
      setLoading(false);
    }
    if (id) fetchPerson();
  }, [id]);

  if (loading) return <div className="p-8 text-orange-700">Loading...</div>;
  if (error) return <div className="p-8 text-red-600">{error}</div>;
  if (!person) return null;

  return (
    <div className="min-h-screen bg-orange-50 p-8">
      <div className="max-w-xl mx-auto bg-white rounded shadow p-8">
        <h1 className="text-2xl font-bold text-orange-700 mb-6">Person Details</h1>
        <div className="space-y-2 mb-6">
          <div><span className="font-semibold text-orange-700">Name:</span> {person.firstName} {person.lastName}</div>
          <div><span className="font-semibold text-orange-700">Email:</span> {person.email}</div>
          <div>
            <span className="font-semibold text-orange-700">Status:</span>{' '}
            <span
              className={getStatusBadgeClass(person.status)}
            >
              {person.status}
            </span>
          </div>
          {person.phone && <div><span className="font-semibold text-orange-700">Phone:</span> {person.phone}</div>}
          {person.company && <div><span className="font-semibold text-orange-700">Company:</span> {person.company}</div>}
          {person.roleTitle && <div><span className="font-semibold text-orange-700">Role Title:</span> {person.roleTitle}</div>}
          {person.tags && <div><span className="font-semibold text-orange-700">Tags:</span> {person.tags}</div>}
          {person.notes && <div><span className="font-semibold text-orange-700">Notes:</span> {person.notes}</div>}
          {person.source && <div><span className="font-semibold text-orange-700">Source:</span> {person.source}</div>}
          {person.lastContactedAt && <div><span className="font-semibold text-orange-700">Last Contacted At:</span> {person.lastContactedAt}</div>}
        </div>
        <button
          className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded shadow cursor-pointer"
          onClick={() => router.push("/people")}
        >
          Back to List
        </button>
      </div>
    </div>
  );
}
