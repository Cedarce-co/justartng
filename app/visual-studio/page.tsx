import { redirect } from "next/navigation";
import { getWork } from "@/lib/content";

/**
 * The 3D studio has closed. Links shared during the exhibition still work:
 * one that pointed at a painting opens that painting's page, the rest open all the artworks.
 */
export default async function VisualStudioPage({ searchParams }: { searchParams: Promise<{ work?: string }> }) {
  const { work } = await searchParams;
  if (work && getWork(work)) redirect(`/works/${work}`);
  redirect("/works");
}
