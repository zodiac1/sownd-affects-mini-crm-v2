"use server";
import { redirect } from "next/navigation";

export default async function DeletePersonPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  await fetch(`/api/person/${id}`, {
    method: "DELETE"
  });
  redirect("/people");
}
