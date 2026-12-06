import { notFound, redirect } from "next/navigation";
import { requireAdmin } from "@/server/guard";
import { adminBook, adminLookups } from "@/server/admin-data";
import { BookForm, ChaptersManager } from "@/components/admin/BookForm";

export default async function EditBookPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const lookups = await adminLookups();
  if (!lookups) redirect("/admin/books");
  const data = await adminBook(Number(id));
  if (!data) notFound();

  return (
    <div className="mx-auto w-full max-w-4xl">
      <h1 className="font-display mb-8 text-4xl text-[#f3ead3]">Edit Book</h1>
      <BookForm
        book={{
          id: data.book.id,
          title: data.book.title,
          subtitle: data.book.subtitle,
          description: data.book.description,
          language: data.book.language,
          authorId: data.book.authorId,
          categoryId: data.book.categoryId,
          status: data.book.status,
          isFeatured: data.book.isFeatured,
        }}
        lookups={lookups}
      />
      <ChaptersManager bookId={data.book.id} chapters={data.chapters} />
    </div>
  );
}
