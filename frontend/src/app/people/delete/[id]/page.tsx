"use server";
import { redirect } from "next/navigation";

export default async function DeletePersonPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  const apiUrl = backendUrl ? `${backendUrl.replace(/\/$/, '')}/api/person/${id}` : `/api/person/${id}`;
  await fetch(apiUrl, {
    method: "DELETE"
  });
  redirect("/people");
}
