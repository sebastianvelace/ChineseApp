import { redirect } from "next/navigation";

/** The guides now live in the Grammar tab, under Fundamentals; keep old links working. */
export default function GuidesPage() {
  redirect("/app/grammar");
}
