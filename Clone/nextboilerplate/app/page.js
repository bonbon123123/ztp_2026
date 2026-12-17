import { redirect } from "next/navigation";

// Adres główny prowadzi do sklepu; proxy.ts odeśle niezalogowanego na /login.
export default function Home() {
  redirect("/dashboard");
}
