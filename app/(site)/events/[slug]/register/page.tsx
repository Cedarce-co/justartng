import { redirect } from "next/navigation";

/**
 * Registration closed with the exhibition.
 * Old registration links go to the artworks instead.
 */
export default function RegisterPage() {
  redirect("/works");
}
