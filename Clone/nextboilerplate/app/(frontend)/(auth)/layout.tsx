import Link from "next/link";

// Publiczny układ dla logowania i rejestracji: pasek marki i formularz na szarej szynie.
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="shop flex min-h-screen flex-1 flex-col bg-rail">
      <header className="on-dark flex h-14 items-center bg-ink px-8 text-white">
        <Link href="/login" className="font-display text-[22px] font-bold uppercase tracking-[0.04em]">
          Sklep ZTP
        </Link>
      </header>
      <main className="flex flex-1 items-start justify-center px-8 pb-16 pt-[9vh]">{children}</main>
    </div>
  );
}
