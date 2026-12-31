import assert from "node:assert/strict";
import test from "node:test";
import { archivePageHref, parseArchivePage } from "../../src/lib/archive-page";
import { buildMailLinks, buildShareLinks, shareUrl } from "../../src/lib/share-links";

const title = "India's Prices: 50% up & \"steady\"? #1 ₹445 + more";
const url = "https://shrimp.news/articles/animal-waste-aquaculture-andhra-pradesh-pollution";

test("share links carry the exact title and address, encoded once", () => {
  const links = buildShareLinks({ title, url });
  assert.equal(new URL(links.WhatsApp).searchParams.get("text"), `${title}\n${url}`);
  assert.equal(new URL(links.WhatsApp).pathname, "/");
  assert.equal(new URL(links.Facebook).searchParams.get("u"), url);
  assert.equal(new URL(links.LinkedIn).searchParams.get("url"), url);
  assert.equal(new URL(links.X).searchParams.get("text"), title);
  assert.equal(new URL(links.X).searchParams.get("url"), url);
  const mail = new URL(links.Email).searchParams;
  assert.equal(mail.get("subject"), title);
  assert.equal(mail.get("body"), url);
  assert.ok(Object.values(links).every((link) => !link.includes("%25") || title.includes("%")));
  assert.ok(!JSON.stringify(links).includes("917075527682"));
});

test("web mail links open a message with the title as subject and the address in the body", () => {
  const links = buildMailLinks({ title, url });
  assert.deepEqual(Object.keys(links), ["Gmail", "Outlook", "Outlook (work)", "Yahoo Mail"]);
  for (const [name, link] of Object.entries(links)) {
    const query = new URL(link).searchParams;
    assert.equal(query.get(name === "Gmail" ? "su" : "subject"), title);
    assert.equal(query.get("body"), `${title}\n\n${url}`);
  }
});

test("article addresses are shared without tracking parameters; archive pages keep theirs", () => {
  assert.equal(shareUrl("https://shrimp.news", "/articles/a", "?utm_source=x&fbclid=1"), "https://shrimp.news/articles/a");
  assert.equal(shareUrl("https://shrimp.news", "/articles", "?page=2"), "https://shrimp.news/articles?page=2");
});

test("archive page numbers fall back to page 1 when invalid", () => {
  for (const value of [null, undefined, "", "0", "-1", "1.5", "abc", "2x", " 2", "1e3", "99999999999"]) assert.equal(parseArchivePage(value), 1);
  assert.equal(parseArchivePage("3"), 3);
});

test("archive links keep other parameters and drop page=1", () => {
  assert.equal(archivePageHref("/articles", "", 2), "/articles?page=2");
  assert.equal(archivePageHref("/articles", "page=2", 1), "/articles");
  assert.equal(archivePageHref("/articles", "q=white+spot&page=2", 3), "/articles?q=white+spot&page=3");
  assert.equal(archivePageHref("/articles", "topic=india&page=2", 1), "/articles?topic=india");
});
