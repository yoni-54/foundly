"use client";

import Link from "next/link";
import ItemCard from "@/components/items/ItemCard";
import { supabase } from "@/lib/supabase/client";
import { useEffect, useMemo, useState } from "react";

type Item = {
  id: string;
  title: string;
  location: string;
  type: "LOST" | "FOUND";
  image_url: string | null;
};

const filters = ["ALL", "LOST", "FOUND"] as const;
type Filter = (typeof filters)[number];

export default function ItemsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [selectedType, setSelectedType] = useState<Filter>("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadItems() {
      const { data, error } = await supabase
        .from("items")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Failed to load items:", error);
      } else {
        setItems((data ?? []) as Item[]);
      }

      setLoading(false);
    }

    void loadItems();
  }, []);

  const counts = useMemo(
    () => ({
      ALL: items.length,
      LOST: items.filter((item) => item.type === "LOST").length,
      FOUND: items.filter((item) => item.type === "FOUND").length,
    }),
    [items],
  );

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return items.filter((item) => {
      const matchesType = selectedType === "ALL" || item.type === selectedType;
      const matchesSearch =
        !query ||
        item.title.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query);

      return matchesType && matchesSearch;
    });
  }, [items, search, selectedType]);

  return (
    <main className="min-h-screen bg-[#F7F8FA] pb-20 text-[#172033]">
      <section className="relative isolate overflow-hidden bg-[#101D2F] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-40 -z-10 h-112 w-md rounded-full border-60 border-white/[0.035]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-44 left-[38%] -z-10 h-96 w-96 rounded-full bg-amber-400/10 blur-3xl"
        />

        <div className="mx-auto max-w-7xl px-5 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:pt-20">
          <div className="grid items-end gap-10 lg:grid-cols-[1fr_auto]">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-200">
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                Community board
              </div>
              <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                A little lost?
                <span className="mt-1 block text-amber-400">
                  Let’s find it.
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
                Browse what your neighbors have lost or found. The right post
                could bring someone’s day back together.
              </p>
            </div>

            <Link
              href="/items/post"
              className="inline-flex w-fit items-center gap-2 rounded-xl bg-amber-400 px-5 py-3.5 text-sm font-bold text-[#101D2F] shadow-lg shadow-amber-400/10 transition hover:-translate-y-0.5 hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300"
            >
              <span className="grid h-5 w-5 place-items-center rounded-full bg-[#101D2F]/10 text-lg leading-none">
                +
              </span>
              Post an item
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/10 pt-5 text-sm text-slate-300">
            <span>
              <strong className="mr-1.5 text-lg font-bold text-white">
                {loading ? "—" : counts.ALL}
              </strong>
              community posts
            </span>
            <span>
              <strong className="mr-1.5 text-lg font-bold text-white">
                {loading ? "—" : counts.LOST}
              </strong>
              lost items
            </span>
            <span>
              <strong className="mr-1.5 text-lg font-bold text-amber-300">
                {loading ? "—" : counts.FOUND}
              </strong>
              found items
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="-mt-6 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_16px_45px_-25px_rgba(16,29,47,0.28)] sm:p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Search by item or location</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
              >
                <circle
                  cx="10.8"
                  cy="10.8"
                  r="6.8"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
                <path
                  d="m16 16 4 4"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
              <input
                type="search"
                placeholder="Try “blue backpack” or “library”…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-12 w-full rounded-xl border border-transparent bg-slate-50 pl-12 pr-4 text-sm text-[#172033] outline-none transition placeholder:text-slate-400 focus:border-amber-300 focus:bg-white focus:ring-4 focus:ring-amber-100"
              />
            </label>

            <div
              aria-label="Filter items by status"
              className="flex gap-1 rounded-xl bg-slate-50 p-1"
            >
              {filters.map((filter) => {
                const active = selectedType === filter;
                const label =
                  filter === "ALL"
                    ? "All items"
                    : filter === "LOST"
                      ? "Lost"
                      : "Found";

                return (
                  <button
                    key={filter}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedType(filter)}
                    className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold transition sm:px-4 ${
                      active
                        ? "bg-[#101D2F] text-white shadow-sm"
                        : "text-slate-500 hover:bg-white hover:text-[#172033]"
                    }`}
                  >
                    {label}
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${
                        active
                          ? "bg-white/15 text-white"
                          : "bg-slate-200/70 text-slate-500"
                      }`}
                    >
                      {loading ? "–" : counts[filter]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mb-6 mt-10 flex flex-wrap items-end justify-between gap-3 sm:mt-12">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-700">
              Find your way back
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#172033] sm:text-3xl">
              {selectedType === "ALL"
                ? "Latest community posts"
                : `${selectedType === "LOST" ? "Lost" : "Found"} items`}
            </h2>
          </div>
          {!loading && (
            <p
              className="text-sm font-medium text-slate-500"
              aria-live="polite"
            >
              {filteredItems.length}{" "}
              {filteredItems.length === 1 ? "item" : "items"}
              {search.trim() ? " matching your search" : " to explore"}
            </p>
          )}
        </div>

        {loading ? (
          <div
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            aria-label="Loading items"
            aria-busy="true"
          >
            {Array.from({ length: 6 }, (_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white"
              >
                <div className="aspect-4/3 animate-pulse bg-slate-200" />
                <div className="space-y-4 p-6">
                  <div className="h-5 w-3/4 animate-pulse rounded bg-slate-200" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100" />
                  <div className="border-t border-slate-100 pt-4">
                    <div className="h-4 w-2/5 animate-pulse rounded bg-slate-100" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center sm:py-20">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-amber-50 text-amber-600">
              <svg
                aria-hidden="true"
                viewBox="0 0 48 48"
                fill="none"
                className="h-8 w-8"
              >
                <circle
                  cx="21"
                  cy="21"
                  r="12"
                  stroke="currentColor"
                  strokeWidth="2.5"
                />
                <path
                  d="m30 30 9 9M21 15v7m0 5h.02"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <h3 className="mt-5 text-xl font-bold text-[#172033]">
              {search.trim() ? "No matches just yet" : "It’s quiet around here"}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {search.trim()
                ? "Try another item name or location, or clear your search to see every post."
                : "Be the first to share a lost or found item and help someone in your community."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {search.trim() && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-[#172033] transition hover:bg-slate-50"
                >
                  Clear search
                </button>
              )}
              <Link
                href="/items/post"
                className="rounded-xl bg-[#101D2F] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#263B55]"
              >
                Post an item
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <ItemCard
                key={item.id}
                id={item.id}
                title={item.title}
                location={item.location}
                type={item.type}
                image_url={item.image_url}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
