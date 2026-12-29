"use client";

import Link from "next/link";
import { useUi } from "@/hooks/use-ui";

/** Reader account placeholder, as in the reference prototype (no reader accounts yet). */
export default function AccountPage() {
  const ui = useUi();
  return (
    <>
      <p className="crumbs">
        <Link href="/">Shrimp.News</Link> / Account
      </p>
      <section className="page-title">
        <h2>{ui("Reader account")}</h2>
        <p>Account features are planned for a later release.</p>
      </section>
      <Link className="outline-action" href="/">
        {ui("Continue reading")} →
      </Link>
    </>
  );
}
