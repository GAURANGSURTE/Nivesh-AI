import Link from "next/link";
import SearchBar from "@/components/SearchBar";

export default function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-ink/90 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center gap-4">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="grid h-8 w-8 place-items-center rounded-md bg-marigold text-ink font-display font-bold">
            N
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">
            Nivesh<span className="text-marigold">AI</span>
          </span>
        </Link>
        <div className="flex-1 max-w-md ml-auto">
          <SearchBar />
        </div>
      </div>
    </header>
  );
}
