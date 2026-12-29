"use client";

function jumpTo(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  target.setAttribute("tabindex", "-1");
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: "start" });
}

/** Local news / Prices / Farmer stories jump buttons from the prototype district page. */
export function DistrictJumpRow({ language = "en" }: { language?: "en" | "te" }) {
  const te = language === "te";
  return (
    <nav className="jump-row" aria-label={te ? "జిల్లా విభాగాలు" : "Jump to district content"}>
      <button type="button" onClick={() => jumpTo("local-news")}>
        {te ? "స్థానిక వార్తలు" : "Local news"}
      </button>
      <button type="button" onClick={() => jumpTo("local-prices")}>
        {te ? "ధరలు" : "Prices"}
      </button>
      <button type="button" onClick={() => jumpTo("local-stories")}>
        {te ? "రైతుల కథనాలు" : "Farmer stories"}
      </button>
    </nav>
  );
}
