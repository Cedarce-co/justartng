import { redirect } from "next/navigation";

/**
 * Registration has closed now that the exhibition has opened.
 * Old registration links go to the 3D exhibition instead.
 */
export default function RegisterPage() {
  redirect("/visual-studio");
}
