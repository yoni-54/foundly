"use client";

import { ChangeEvent, FormEvent, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "@/lib/supabase/client";

const fieldClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#172033] outline-none transition placeholder:text-slate-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10";
const labelClass = "mb-2 block text-sm font-semibold text-[#263449]";

export default function PostItemPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [type, setType] = useState<"LOST" | "FOUND">("LOST");
  const [imagePreview, setImagePreview] = useState("");
  const [imageName, setImageName] = useState("");
  const [success, setSuccess] = useState(false);

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setImageName(file.name);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setLoading(true);
    setMessage("");
    setSuccess(false);
    const formData = new FormData(form);
    const image = formData.get("image") as File;
    let imageUrl: string | null = null;

    if (image && image.size > 0) {
      const fileName = `${Date.now()}-${image.name}`;
      const { error } = await supabase.storage
        .from("item-images")
        .upload(fileName, image);
      if (error) {
        console.error(error);
        setMessage("Image upload failed. Please try again.");
        setLoading(false);
        return;
      }
      imageUrl = supabase.storage.from("item-images").getPublicUrl(fileName)
        .data.publicUrl;
    }

    const response = await fetch("/api/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: formData.get("type"),
        title: formData.get("title"),
        description: formData.get("description"),
        category: formData.get("category"),
        location: formData.get("location"),
        date: formData.get("date"),
        image_url: imageUrl,
      }),
    });
    const result = await response.json();
    if (!response.ok)
      setMessage(result.error || "Something went wrong. Please try again.");
    else {
      form.reset();
      setType("LOST");
      setImageName("");
      setImagePreview("");
      setSuccess(true);
      window.setTimeout(() => setSuccess(false), 6000);
    }
    setLoading(false);
  }

  return (
    <main className="min-h-screen bg-[#F5F6F8] text-[#172033]">
      {success && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 top-4 z-50 flex w-[calc(100%-2rem)] max-w-md items-start gap-3 rounded-2xl border border-emerald-200 bg-white p-5 text-emerald-950 shadow-xl sm:right-6 sm:top-6"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-100 text-lg font-bold text-emerald-700" aria-hidden="true">✓</span>
          <p className="pt-1 text-base font-semibold leading-6">
            Your post is live. Thank you for helping your community!
          </p>
          <button type="button" onClick={() => setSuccess(false)} aria-label="Dismiss notification" className="ml-auto text-xl leading-6 text-slate-400 hover:text-slate-700">×</button>
        </div>
      )}
      <section className="relative isolate overflow-hidden bg-[#101D2F] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-28 -top-48 -z-10 h-112 w-md rounded-full border-[5rem] border-white/4"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 left-1/3 -z-10 h-80 w-80 rounded-full bg-amber-400/10 blur-3xl"
        />
        <div className="mx-auto max-w-6xl px-5 pb-12 pt-8 sm:px-8 sm:pb-16 sm:pt-10">
          <Link
            href="/items"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 transition hover:text-white"
          >
            <span aria-hidden="true">←</span> Back to items
          </Link>
          <div className="mt-10 max-w-2xl sm:mt-14">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
              A little detail can make a big difference
            </p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
              Help an item find its way home.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
              Share what went missing or what you found. Your community is ready
              to help.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-7 px-5 py-8 sm:px-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_18px_60px_-35px_rgba(16,29,47,0.28)] sm:p-9"
        >
          <div className="border-b border-slate-100 pb-6">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
              The basics
            </span>
            <h2 className="mt-2 text-xl font-bold tracking-tight">
              Tell us about the item
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Start with the details someone would recognize.
            </p>
          </div>

          <fieldset className="mt-6">
            <legend className={labelClass}>What happened?</legend>
            <div className="grid grid-cols-2 gap-3">
              {(["LOST", "FOUND"] as const).map((option) => (
                <label
                  key={option}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${type === option ? "border-amber-400 bg-amber-50/70 ring-2 ring-amber-400/20" : "border-slate-200 hover:border-slate-300"}`}
                >
                  <input
                    type="radio"
                    name="type"
                    value={option}
                    checked={type === option}
                    onChange={() => setType(option)}
                    className="accent-amber-600"
                  />
                  <span>
                    <span className="block text-sm font-bold">
                      {option === "LOST" ? "I lost it" : "I found it"}
                    </span>
                    <span className="mt-0.5 block text-xs text-slate-500">
                      {option === "LOST"
                        ? "Help me find it"
                        : "Help me reunite it"}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="item-title" className={labelClass}>
                Item name
              </label>
              <input
                id="item-title"
                name="title"
                required
                placeholder="e.g. Samsung Galaxy S24"
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor="item-category" className={labelClass}>
                Category
              </label>
              <select
                id="item-category"
                name="category"
                required
                defaultValue=""
                className={`${fieldClass} cursor-pointer appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 fill=%27none%27 viewBox=%270 0 20 20%27%3E%3Cpath stroke=%27%2364758b%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27 stroke-width=%271.5%27 d=%27m6 8 4 4 4-4%27/%3E%3C/svg%3E")] bg-size-[1.25rem] bg-position-[right_1rem_center] bg-no-repeat pr-10`}
              >
                <option value="" disabled>
                  Select a category
                </option>
                <option value="electronics">Electronics</option>
                <option value="documents">Documents</option>
                <option value="wallet">Wallet</option>
                <option value="bags">Bags</option>
                <option value="keys">Keys</option>
                <option value="jewelry">Jewelry</option>
                <option value="clothing">Clothing</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label htmlFor="item-date" className={labelClass}>
                Date {type === "LOST" ? "lost" : "found"}
              </label>
              <input
                id="item-date"
                type="date"
                name="date"
                required
                className={fieldClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="item-location" className={labelClass}>
                Where was it {type === "LOST" ? "last seen" : "found"}?
              </label>
              <input
                id="item-location"
                name="location"
                required
                placeholder="e.g. Bole, Addis Ababa"
                className={fieldClass}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="item-description" className={labelClass}>
                Description
              </label>
              <textarea
                id="item-description"
                name="description"
                required
                rows={5}
                placeholder="Color, brand, distinguishing marks, or anything else that could help identify it…"
                className={`${fieldClass} resize-y`}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="item-image" className={labelClass}>
                Add a photo{" "}
                <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <label
                htmlFor="item-image"
                className="flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-5 py-8 text-center transition hover:border-amber-400 hover:bg-amber-50/40"
              >
                {imagePreview ? (
                  <Image
                    src={imagePreview}
                    alt="Selected item preview"
                    width={800}
                    height={360}
                    unoptimized
                    className="mb-3 h-36 w-full rounded-xl object-cover"
                  />
                ) : (
                  <span
                    className="grid h-11 w-11 place-items-center rounded-xl bg-white text-xl shadow-sm"
                    aria-hidden="true"
                  >
                    +
                  </span>
                )}
                <span className="mt-3 text-sm font-semibold text-[#263449]">
                  {imageName || "Choose a photo to upload"}
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  {imageName
                    ? "Click to choose a different photo"
                    : "A clear photo helps people recognize the item"}
                </span>
                <input
                  id="item-image"
                  type="file"
                  name="image"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-100 pt-6">
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#101D2F] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#101D2F]/15 transition hover:bg-[#263B55] disabled:cursor-wait disabled:opacity-60"
            >
              {loading ? "Posting your item…" : "Post item"}
              <span aria-hidden="true">→</span>
            </button>
            {message && (
              <p
                role="status"
                aria-live="polite"
                className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-center text-sm font-medium text-rose-700"
              >
                {message}
              </p>
            )}
            <p className="mt-4 text-center text-xs leading-5 text-slate-400">
              By posting, you help make our community a little more connected.
            </p>
          </div>
        </form>

        <aside className="space-y-4 lg:sticky lg:top-8">
          <div className="rounded-3xl bg-[#101D2F] p-6 text-white sm:p-7">
            <div
              className="grid h-11 w-11 place-items-center rounded-xl bg-amber-400/15 text-xl text-amber-300"
              aria-hidden="true"
            >
              ✦
            </div>
            <h2 className="mt-5 text-xl font-bold">
              Good details bring people together.
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              A clear description and the right location make it easier for the
              owner to recognize their item.
            </p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-700">
              A quick checklist
            </p>
            <ul className="mt-4 space-y-4 text-sm text-slate-600">
              <li className="flex gap-3">
                <span className="text-emerald-600">✓</span>Include a
                recognizable item name
              </li>
              <li className="flex gap-3">
                <span className="text-emerald-600">✓</span>Be specific about
                where and when
              </li>
              <li className="flex gap-3">
                <span className="text-emerald-600">✓</span>Add unique details or
                a photo
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </main>
  );
}
