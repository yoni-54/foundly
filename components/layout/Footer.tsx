import Link from "next/link";
import { auth0 } from "@/lib/auth0";

const footerLinks = [
  { href: "/", label: "Home" },
  { href: "/items", label: "Browse items" },
  { href: "/messages", label: "Messages" },
];

export default async function Footer() {
  const session = await auth0.getSession();

  return (
    <footer className="relative isolate mt-auto overflow-hidden bg-[#101D2F] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-36 -top-40 -z-10 h-96 w-96 rounded-full border border-white/5"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 left-1/4 -z-10 h-96 w-96 rounded-full bg-amber-400/10 blur-3xl"
      />

      <div className="mx-auto max-w-7xl px-5 pb-7 pt-14 sm:px-6 sm:pt-18 lg:pt-20">
        <div className="grid gap-8 rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-9 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-12 lg:p-11">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-amber-300">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />A little
              kindness goes a long way
            </span>
            <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Help something lost
              <span className="text-amber-400"> find its way home.</span>
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              A quick post could be the moment someone gets back something they
              thought was gone for good.
            </p>
          </div>

          <Link
            href="/items/post"
            className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-xl bg-amber-400 px-6 py-4 font-bold text-[#101D2F] shadow-lg shadow-amber-400/10 transition hover:-translate-y-0.5 hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300"
          >
            Post a found item
            <span
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-1"
            >
              →
            </span>
          </Link>
        </div>

        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr] lg:py-14">
          <div className="max-w-sm">
            <Link
              href="/"
              aria-label="Foundly home"
              className="inline-flex items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400"
            >
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-amber-400 text-[#101D2F]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path
                    d="M12 3.5 19 6v5.3c0 4.4-2.8 7.4-7 9.2-4.2-1.8-7-4.8-7-9.2V6l7-2.5Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                  <path
                    d="m9 12 2 2 4-4"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="text-xl font-extrabold tracking-tight">
                foundly<span className="text-amber-400">.</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-7 text-slate-400">
              Bringing people and their belongings back together, one thoughtful
              connection at a time.
            </p>
          </div>

          <nav aria-label="Footer navigation">
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
              Explore
            </h3>
            <ul className="mt-5 space-y-3">
              {footerLinks.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm font-medium text-slate-200 transition-colors hover:text-amber-300 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-amber-400"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
              Get involved
            </h3>
            <ul className="mt-5 space-y-3">
              <li>
                <Link
                  href="/items/post"
                  className="text-sm font-medium text-slate-200 transition-colors hover:text-amber-300 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                  Post an item
                </Link>
              </li>
              {session ? (
                <>
                  <li>
                    <Link
                      href="/messages"
                      className="text-sm font-medium text-slate-200 transition-colors hover:text-amber-300 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-amber-400"
                    >
                      Messages
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/auth/logout"
                      className="text-sm font-medium text-slate-200 transition-colors hover:text-amber-300 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-amber-400"
                    >
                      Log out
                    </Link>
                  </li>
                </>
              ) : (
                <li>
                  <Link
                    href="/auth/login"
                    className="text-sm font-medium text-slate-200 transition-colors hover:text-amber-300 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-amber-400"
                  >
                    Log in
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Foundly. Built on kindness.</p>
          <p className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Lost &amp; found, together
          </p>
        </div>
      </div>
    </footer>
  );
}
