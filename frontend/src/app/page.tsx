import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-orange-50">
      <div className="bg-white rounded shadow p-12 flex flex-col items-center">
        <h1 className="text-4xl font-bold text-orange-700 mb-6">Mini CRM</h1>
        <p className="mb-8 text-orange-800">Manage your people records easily.</p>
        <Link href="/people" className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded shadow text-lg font-semibold">
          Go to People
        </Link>
      </div>
    </div>
  );
}
