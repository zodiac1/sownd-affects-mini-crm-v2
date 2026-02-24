"use client";

import { useRouter, useParams } from "next/navigation";
import { useEffect, useState } from "react";

type Person = {
  id: number;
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

export default function ViewPersonPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  const [person, setPerson] = useState<Person | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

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
        setPerson(data);
      } catch {
        setError("Failed to load person");
      }
      setLoading(false);
    }
    if (id) fetchPerson();
  }, [id, getPersonUrl]);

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
              className={(() => {
                let badgeClass = 'inline-block px-2 py-1 rounded-full text-xs font-semibold capitalize ';
                switch (person.status) {
                  case 'active':
                    badgeClass += 'bg-green-100 text-green-700 border border-green-300';
                    break;
                  case 'inactive':
                    badgeClass += 'bg-gray-100 text-gray-500 border border-gray-300';
                    break;
                  case 'lead':
                    badgeClass += 'bg-blue-100 text-blue-700 border border-blue-300';
                    break;
                  case 'churned':
                    badgeClass += 'bg-red-100 text-red-600 border border-red-300';
                    break;
                  default:
                    badgeClass += 'bg-orange-100 text-orange-700 border border-orange-300';
                }
                return badgeClass;
              })()}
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
