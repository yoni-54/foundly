"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type MyItemCardProps = {
  id: string;
  title: string;
  location: string;
  type: "LOST" | "FOUND";
  image_url: string | null;
};

export default function MyItemCard({ id, title, location, type, image_url }: MyItemCardProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    if (!window.confirm("Are you sure you want to delete this item?")) return;

    setDeleting(true);
    setError("");
    try {
      const response = await fetch(`/api/items/${id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "Could not delete this item. Please try again.");
        setDeleting(false);
        return;
      }
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
      setDeleting(false);
    }
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Link href={`/items/${id}`} className="group block">
        <div className="relative h-44 bg-slate-100">
          {image_url ? (
            <Image src={image_url} alt={title} fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw" className="object-cover transition duration-300 group-hover:scale-[1.02]" />
          ) : (
            <div className="flex h-full items-center justify-center text-sm font-medium text-slate-400">No photo added</div>
          )}
          <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-[10px] font-extrabold tracking-[0.12em] ${type === "LOST" ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}`}>
            {type === "LOST" ? "LOST" : "FOUND"}
          </span>
        </div>
        <div className="p-4">
          <h3 className="line-clamp-1 text-base font-bold text-[#101d2f] group-hover:text-amber-800">{title}</h3>
          <p className="mt-1 line-clamp-1 text-sm text-slate-500"><span aria-hidden="true">⌖ </span>{location}</p>
        </div>
      </Link>
      <div className="flex items-center gap-2 border-t border-slate-100 p-3">
        <Link href={`/items/${id}`} className="flex min-h-10 flex-1 items-center justify-center rounded-xl bg-[#101d2f] px-3 text-sm font-semibold text-white transition hover:bg-[#263b55]">View post</Link>
        <button type="button" onClick={handleDelete} disabled={deleting} className="min-h-10 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:cursor-wait disabled:opacity-60">
          {deleting ? "Deleting…" : "Delete"}
        </button>
      </div>
      {error && <p role="alert" className="px-4 pb-4 text-xs leading-5 text-rose-700">{error}</p>}
    </article>
  );
}
