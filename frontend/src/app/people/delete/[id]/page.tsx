"use server";
import { redirect } from "next/navigation";
import { getPersonUrl } from "@/utils/api";

export default async function DeletePersonPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const apiUrl = getPersonUrl(id);
  await fetch(apiUrl, {
    method: "DELETE"
  });
  redirect("/people");
}
