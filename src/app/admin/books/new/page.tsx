import { redirect } from "next/navigation";
import { requireAdmin } from "@/server/guard";
import { adminLookups } from "@/server/admin-data";
import { BookForm } from "@/components/admin/BookForm";

export default async function NewBookPage() {
  await requireAdmin();
  const lookups = await adminLookups();
  if (!lookups) redirect("/admin/books");
  return (
    <div className="mx-auto w-full max-w-4xl">
      <h1 className="font-display mb-8 text-4xl text-[#f3ead3]">New Book</h1>
      <BookForm lookups={lookups} />
      <p className="mt-4 text-sm text-white/45">
        Save the book first — chapters are added from the book's edit screen.
      </p>
    </div>
  );
}
