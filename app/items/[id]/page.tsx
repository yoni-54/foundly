import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase/client";

type ItemDetailsPageProps = {
  params: Promise<{
    id: string;
  }>;
};

function formatItemDate(value: string | null) {
  if (!value) return "Date not provided";

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export default async function ItemDetailsPage({
  params,
}: ItemDetailsPageProps) {
  const { id } = await params;

  const { data: item, error } = await supabase
    .from("items")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !item) {
    notFound();
  }

  const isLost = item.type === "LOST";
  const statusLabel = isLost ? "Lost item" : "Found item";
  const categoryLabel = item.category
    ? `${item.category.charAt(0).toUpperCase()}${item.category.slice(1)}`
    : "Uncategorized";

  return (
    <main className="min-h-screen bg-[#F7F8FA] pb-16 text-[#172033] sm:pb-20">
      <section className="relative isolate overflow-hidden bg-[#101D2F] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-40 -z-10 h-96 w-96 rounded-full border border-white/5"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-48 left-1/4 -z-10 h-96 w-96 rounded-full bg-amber-400/10 blur-3xl"
        />

        <div className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-6 sm:pb-20 sm:pt-10">
          <Link
            href="/items"
            className="group inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-slate-300 transition hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400"
          >
            <span
              aria-hidden="true"
              className="transition-transform group-hover:-translate-x-1"
            >
              ←
            </span>
            Back to all items
          </Link>

          <div className="mt-8 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-400 sm:text-sm">
            <Link href="/" className="transition hover:text-white">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/items" className="transition hover:text-white">
              Items
            </Link>
            <span aria-hidden="true">/</span>
            <span className="max-w-56 truncate text-slate-200">
              {item.title}
            </span>
          </div>

          <div className="mt-8 max-w-3xl">
            <span
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold uppercase tracking-[0.12em] ${
                isLost
                  ? "bg-rose-400/15 text-rose-200"
                  : "bg-emerald-400/15 text-emerald-200"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isLost ? "bg-rose-400" : "bg-emerald-400"
                }`}
              />
              {statusLabel}
            </span>
            <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              {item.title}
            </h1>
            <p className="mt-4 flex items-center gap-2 text-base text-slate-300 sm:text-lg">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5 shrink-0 text-amber-400"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"
                  strokeLinejoin="round"
                />
                <circle cx="12" cy="10" r="2.2" />
              </svg>
              <span className="truncate">{item.location}</span>
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto -mt-7 max-w-7xl px-5 sm:px-6">
        <div className="grid items-start gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-8">
          <section
            aria-label="Item photo"
            className="relative aspect-4/3 overflow-hidden rounded-3xl border border-slate-200/80 bg-linear-to-br from-[#172B45] to-[#314764] shadow-[0_24px_65px_-35px_rgba(16,29,47,0.5)] sm:rounded-4xl"
          >
            {item.image_url ? (
              <Image
                src={item.image_url}
                alt={item.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-4 text-white/60">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 48 48"
                  fill="none"
                  className="h-16 w-16"
                >
                  <rect
                    x="7"
                    y="9"
                    width="34"
                    height="30"
                    rx="5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                  <circle
                    cx="18"
                    cy="20"
                    r="3"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                  <path
                    d="m10 34 10-9 6 5 5-4 7 8"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="text-sm font-medium">No photo was added</span>
              </div>
            )}

            <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#101D2F]/35 via-transparent to-transparent" />
            <span
              className={`absolute left-4 top-4 inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-bold shadow-sm backdrop-blur-md sm:left-6 sm:top-6 ${
                isLost
                  ? "bg-rose-50/95 text-rose-700"
                  : "bg-emerald-50/95 text-emerald-700"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isLost ? "bg-rose-500" : "bg-emerald-500"
                }`}
              />
              {isLost ? "LOST ITEM" : "FOUND ITEM"}
            </span>
          </section>

          <aside className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_16px_45px_-25px_rgba(16,29,47,0.24)]">
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-700">
                  Item details
                </p>
                <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                  {categoryLabel}
                </span>
              </div>

              <h2 className="mt-6 text-lg font-bold text-[#172033]">
                A few helpful details
              </h2>
              <dl className="mt-4 divide-y divide-slate-100">
                <div className="flex items-start gap-4 py-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-5 w-5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path
                        d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"
                        strokeLinejoin="round"
                      />
                      <circle cx="12" cy="10" r="2.2" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <dt className="text-xs font-medium text-slate-500">
                      Last known location
                    </dt>
                    <dd className="mt-1 wrap-break-word font-semibold text-[#172033]">
                      {item.location}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-4 py-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-700">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-5 w-5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <rect
                        x="4"
                        y="6"
                        width="16"
                        height="15"
                        rx="2"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M8 3v6m8-6v6M4 11h16"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <div>
                    <dt className="text-xs font-medium text-slate-500">
                      Date {isLost ? "lost" : "found"}
                    </dt>
                    <dd className="mt-1 font-semibold text-[#172033]">
                      {formatItemDate(item.date_lost_found)}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="border-t border-slate-100 bg-slate-50/80 p-6 sm:p-8">
              <h2 className="text-lg font-bold text-[#172033]">
                {isLost ? "Have you seen it?" : "Know who it belongs to?"}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {isLost
                  ? "A message to the person who posted this could help bring it home."
                  : "Reach out to the person who found it and help reunite it with its owner."}
              </p>
              <Link
                href={`/messages?user=${encodeURIComponent(item.user_id)}`}
                className="group mt-5 inline-flex min-h-13 w-full items-center justify-center gap-3 rounded-xl bg-[#101D2F] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#101D2F]/10 transition hover:-translate-y-0.5 hover:bg-[#1d334d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500"
              >
                Contact the poster
                <span
                  aria-hidden="true"
                  className="text-amber-400 transition-transform group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
              <p className="mt-3 text-center text-xs text-slate-400">
                Be kind and keep personal information private.
              </p>
            </div>
          </aside>
        </div>

        <section className="mt-6 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_12px_35px_-25px_rgba(16,29,47,0.2)] sm:mt-8 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="h-6 w-1 rounded-full bg-amber-400" />
            <h2 className="text-lg font-bold text-[#172033]">
              About this item
            </h2>
          </div>
          <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
            {item.description || "No description was provided."}
          </p>
        </section>
      </div>
    </main>
  );
}

