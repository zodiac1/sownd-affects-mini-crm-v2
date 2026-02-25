"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState, Suspense, useEffect } from "react";
import { Person, PeopleListResponse } from "@/types";
import { getPeopleListUrl, getStatusBadgeClass, buildPeopleListQueryParams } from "@/utils/api";
import { setStorageItem, STORAGE_KEYS } from "@/utils/localStorage";
import { safeText } from "@/utils/sanitize";
import { securedFetch } from "@/utils/csrf";
import { LoadingSpinner, ErrorAlert, EmptyState } from "@/components/UXStates";

export default function PeoplePage() {
  return (
    <Suspense>
      <PeoplePageInner />
    </Suspense>
  );
}

function PeoplePageInner() {
  const router = useRouter();
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const searchParams = useSearchParams();
  const q = searchParams!.get("q") || "";
  const sort = searchParams!.get("sort") || "desc";
  const pageSize = parseInt(searchParams!.get("pageSize") || "10", 10);
  const [status, setStatus] = useState(searchParams!.get("status") || "");
  const [page, setPage] = useState(parseInt(searchParams!.get("page") || "1", 10));

  // Save filters to localStorage whenever they change
  useEffect(() => {
    const filters = { q, sort, page, pageSize, status };
    setStorageItem(STORAGE_KEYS.PEOPLE_LIST_FILTERS, filters);
  }, [q, sort, page, pageSize, status]);

  const apiUrl = useMemo(
    () => {
      const base = getPeopleListUrl();
      const queryString = buildPeopleListQueryParams({ q, sort, page, pageSize, status });
      return queryString ? `${base}?${queryString}` : base;
    },
    [q, sort, page, pageSize, status]
  );

  const { data, isLoading, isError, refetch } = useQuery<PeopleListResponse>(
    {
      queryKey: ["people", q, sort, page, pageSize, status],
      queryFn: async () => {
        const res = await fetch(apiUrl);
        if (!res.ok) throw new Error("Failed to fetch people");
        return res.json();
      },
    }
  );

  const people: Person[] = data?.data || [];
  const total: number = data?.total || 0;
  const totalPages = Math.ceil(total / pageSize);

  function handleRemove(id: number) {
    setConfirmId(id);
  }

  async function confirmRemove() {
    if (confirmId !== null) {
      setIsDeleting(true);
      setDeleteError("");
      try {
        const res = await securedFetch(`/api/person/${confirmId}`, { method: "DELETE" });
        if (!res.ok) {
          const errorData = await res.json().catch(() => ({ message: "Failed to delete person" }));
          setDeleteError(errorData.message || "Failed to delete person");
          setIsDeleting(false);
          return;
        }
        setIsDeleting(false);
        setConfirmId(null);
        refetch();
      } catch (err) {
        setDeleteError("Network error: Unable to delete person. Please try again.");
        setIsDeleting(false);
      }
    }
  }

  function cancelRemove() {
    setConfirmId(null);
  }

  return (
    <>
      <header className="w-full bg-orange-700 text-white py-4 px-8 shadow mb-8">
        <h1 className="text-2xl font-bold tracking-wide">Sownd Affects CRM</h1>
      </header>
      <div className="min-h-screen bg-orange-50 p-8 flex">
        {/* Sidebar */}
        <aside className="w-48 mr-8">
          <div className="bg-white rounded shadow p-4 mb-6">
            <h2 className="text-lg font-semibold mb-4 text-orange-700">Filter by Status</h2>
            <ul className="space-y-2">
              <li>
                <button
                  className={`w-full text-left px-2 py-1 rounded ${!status ? 'bg-orange-200 text-orange-900 font-bold' : 'hover:bg-orange-100 text-orange-700'}`}
                  onClick={() => {
                    setStatus("");
                    setPage(1);
                    const params = new URLSearchParams({ q, sort, page: "1", pageSize: String(pageSize) });
                    router.push(`?${params.toString()}`);
                  }}
                >
                  All
                </button>
              </li>
              <li>
                <button
                  className={`w-full text-left px-2 py-1 rounded ${status === 'lead' ? 'bg-orange-200 text-orange-900 font-bold' : 'hover:bg-orange-100 text-orange-700'}`}
                  onClick={() => {
                    setStatus('lead');
                    setPage(1);
                    const params = new URLSearchParams({ q, sort, page: "1", pageSize: String(pageSize), status: 'lead' });
                    router.push(`?${params.toString()}`);
                  }}
                >
                  Lead
                </button>
              </li>
              <li>
                <button
                  className={`w-full text-left px-2 py-1 rounded ${status === 'active' ? 'bg-orange-200 text-orange-900 font-bold' : 'hover:bg-orange-100 text-orange-700'}`}
                  onClick={() => {
                    setStatus('active');
                    setPage(1);
                    const params = new URLSearchParams({ q, sort, page: "1", pageSize: String(pageSize), status: 'active' });
                    router.push(`?${params.toString()}`);
                  }}
                >
                  Active
                </button>
              </li>
              <li>
                <button
                  className={`w-full text-left px-2 py-1 rounded ${status === 'churned' ? 'bg-orange-200 text-orange-900 font-bold' : 'hover:bg-orange-100 text-orange-700'}`}
                  onClick={() => {
                    setStatus('churned');
                    setPage(1);
                    const params = new URLSearchParams({ q, sort, page: "1", pageSize: String(pageSize), status: 'churned' });
                    router.push(`?${params.toString()}`);
                  }}
                >
                  Churned
                </button>
              </li>
            </ul>
          </div>
        </aside>
        <div className="max-w-4xl mx-auto flex-1">
          <h1 className="text-3xl font-bold text-orange-700 mb-6">People</h1>
          <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <form method="GET" className="flex gap-2 w-full sm:w-auto">
              <input
                type="text"
                name="q"
                defaultValue={q}
                placeholder="Search by name or email"
                className="border rounded h-10 px-3 w-full sm:w-64 focus:outline-orange-500"
              />
              <label className="block">
                <span className="sr-only">Sort</span>
                <select
                  name="sort"
                  defaultValue={sort}
                  className="border rounded h-10 px-3 focus:outline-orange-500"
                  aria-label="Sort"
                >
                  <option value="desc">Newest</option>
                  <option value="asc">Oldest</option>
                </select>
              </label>
              <button type="submit" className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded shadow">Search</button>
            </form>
            <Link href="/people/add" className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded shadow">
              Add Person
            </Link>
          </div>
          {isLoading ? (
            <div className="bg-white rounded shadow p-8">
              <LoadingSpinner message="Loading people..." />
            </div>
          ) : isError ? (
            <div className="bg-white rounded shadow p-8">
              <ErrorAlert 
                message="Failed to load people. Please check your connection and try again."
                retry={() => refetch()}
                onDismiss={() => {}}
              />
            </div>
          ) : people.length === 0 ? (
            <EmptyState
              title="No people found"
              message="Try adjusting your search or filters, or add a new person to get started."
              actionLabel="Add Person"
              onAction={() => router.push("/people/add")}
            />
          ) : (
            <table className="w-full bg-white rounded shadow">
              <thead>
                <tr className="bg-orange-100 text-orange-800">
                  <th className="p-2">Name</th>
                  <th className="p-2">Email</th>
                  <th className="p-2">Status</th>
                  <th className="p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {people.map((p: Person) => {
                  const badgeClass = getStatusBadgeClass(p.status);
                  return (
                    <tr
                      key={p.id}
                      className="border-b last:border-none hover:bg-orange-100 transition-colors cursor-pointer"
                      onClick={() => router.push(`/people/${p.id}`)}
                    >
                      <td className="p-2">{safeText(p.firstName)} {safeText(p.lastName)}</td>
                      <td className="p-2">{safeText(p.email)}</td>
                      <td className="p-2">
                        <span className={badgeClass}>{p.status}</span>
                      </td>
                      <td className="p-2 flex gap-2" onClick={e => e.stopPropagation()}>
                        <button
                          className="text-orange-600 hover:underline cursor-pointer bg-transparent border-none p-0"
                          onClick={() => router.push(`/people/edit/${p.id}`)}
                          type="button"
                        >
                          Edit
                        </button>
                        <button
                          className="text-red-600 hover:underline cursor-pointer bg-transparent border-none p-0"
                          onClick={() => handleRemove(p.id)}
                          type="button"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          {/* Pagination Controls */}
          <div className="flex justify-center items-center gap-2 mt-6">
            <button
              className="px-3 py-1 rounded bg-orange-200 text-orange-800 disabled:opacity-50"
              disabled={page <= 1}
              onClick={() => {
                setPage(page - 1);
                const params = new URLSearchParams({ q, sort, page: String(page - 1), pageSize: String(pageSize) });
                if (status) params.set('status', status);
                router.push(`?${params.toString()}`);
              }}
            >
              Prev
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button
              className="px-3 py-1 rounded bg-orange-200 text-orange-800 disabled:opacity-50"
              disabled={page >= totalPages}
              onClick={() => {
                setPage(page + 1);
                const params = new URLSearchParams({ q, sort, page: String(page + 1), pageSize: String(pageSize) });
                if (status) params.set('status', status);
                router.push(`?${params.toString()}`);
              }}
            >
              Next
            </button>
          </div>
        </div>
        {/* Custom Confirm Modal */}
        {confirmId !== null && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
            <div className="bg-white rounded shadow-lg p-6 w-80">
              {deleteError && (
                <div className="mb-4">
                  <ErrorAlert 
                    message={deleteError} 
                    onDismiss={() => setDeleteError("")}
                  />
                </div>
              )}
              <h2 className="text-lg font-semibold mb-4 text-center">Confirm Delete</h2>
              <p className="mb-6 text-center text-gray-700">Are you sure you want to delete this person?</p>
              <div className="flex justify-center gap-4">
                <button
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded shadow disabled:opacity-50 flex items-center gap-2"
                  onClick={confirmRemove}
                  disabled={isDeleting}
                >
                  {isDeleting && (
                    <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  )}
                  {isDeleting ? "Deleting..." : "Yes, Delete"}
                </button>
                <button
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded shadow disabled:opacity-50"
                  onClick={cancelRemove}
                  disabled={isDeleting}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

