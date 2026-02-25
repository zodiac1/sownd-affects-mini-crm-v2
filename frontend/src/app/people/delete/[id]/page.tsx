"use client";
import { redirect } from "next/navigation";
import { getPersonUrl } from "@/utils/api";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { securedFetch } from "@/utils/csrf";
import { LoadingSpinner, ErrorAlert } from "@/components/UXStates";

export default function DeletePersonPage(props: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [id, setId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    props.params.then((params) => {
      setId(params.id);
    });
  }, [props.params]);

  const handleDelete = async () => {
    if (!id) return;
    
    setIsDeleting(true);
    setError("");
    
    try {
      const apiUrl = getPersonUrl(id);
      const res = await securedFetch(apiUrl, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) {
        throw new Error("Failed to delete person");
      }

      redirect("/people");
    } catch (err) {
      setError("Failed to delete person. Please try again.");
      setIsDeleting(false);
    }
  };

  if (!id) {
    return (
      <div className="min-h-screen bg-orange-50 p-8">
        <div className="max-w-md mx-auto bg-white rounded shadow p-8">
          <LoadingSpinner message="Loading delete confirmation..." />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50 p-8">
      <div className="max-w-md mx-auto bg-white rounded shadow p-8">
        <h1 className="text-2xl font-bold text-red-600 mb-6">Delete Person</h1>
        {error && (
          <ErrorAlert 
            message={error}
            onDismiss={() => setError("")}
            retry={isDeleting ? undefined : handleDelete}
          />
        )}
        <p className="text-gray-700 mb-6">
          Are you sure you want to permanently delete this person? This action cannot be undone.
        </p>
        <div className="flex gap-4">
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-4 py-2 rounded shadow font-semibold transition-colors flex items-center justify-center gap-2"
          >
            {isDeleting ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete"
            )}
          </button>
          <button
            onClick={() => router.push("/people")}
            disabled={isDeleting}
            className="flex-1 bg-gray-300 hover:bg-gray-400 disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-800 px-4 py-2 rounded shadow font-semibold transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
