"use server";

import { revalidatePath } from "next/cache";
import { hireAgent, fireAgent, suspendAgentById, unsuspendAgentById } from "@/lib/agency";

export async function hireAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || undefined;
  if (!name) return;
  await hireAgent(name, description);
  revalidatePath("/agency");
}

export async function fireAction(formData: FormData) {
  const id = String(formData.get("id") ?? "").trim();
  if (!id) return;
  await fireAgent(id);
  revalidatePath("/agency");
}

export async function suspendAction(formData: FormData) {
  const id = String(formData.get("id") ?? "").trim();
  if (!id) return;
  await suspendAgentById(id);
  revalidatePath("/agency");
}

export async function unsuspendAction(formData: FormData) {
  const id = String(formData.get("id") ?? "").trim();
  if (!id) return;
  await unsuspendAgentById(id);
  revalidatePath("/agency");
}