import assert from "node:assert/strict";
import test from "node:test";
import { rewarmAfterControl, shellPages, staticAssetUrls } from "./warm-shell";

test("static asset urls come from script and stylesheet tags", () => {
  const html = '<script src="/_next/static/chunks/app.js"></script><link href="/_next/static/chunks/app.css" rel="stylesheet"><script src="/other.js"></script>';
  assert.deepEqual(staticAssetUrls(html), ["/_next/static/chunks/app.js", "/_next/static/chunks/app.css"]);
});

test("the offline catalog includes practice and the first unit", () => {
  const pages = shellPages();
  assert.ok(pages.includes("/app/practice"));
  assert.ok(pages.includes("/app/progress/1"));
  assert.ok(pages.includes("/app/unit/h25-u01"));
  assert.ok(pages.includes("/app/unit/ev25-u01"));
});

test("encoded ampersands in asset urls are decoded", () => {
  const html = '<script src="/_next/static/chunks/a.js?dpl=1&amp;v=2"></script>';
  assert.deepEqual(staticAssetUrls(html), ["/_next/static/chunks/a.js?dpl=1&v=2"]);
});

test("offline warming bounds document requests and fetches shared assets once per controller", async (t) => {
  let activeDocuments = 0;
  let peakDocuments = 0;
  let assetRequests = 0;
  const url = "/_next/static/chunks/shared.js";
  t.mock.method(globalThis, "fetch", async (input: string) => {
    if (input === url) {
      assetRequests += 1;
      return new Response("");
    }
    activeDocuments += 1;
    peakDocuments = Math.max(peakDocuments, activeDocuments);
    await Promise.resolve();
    activeDocuments -= 1;
    return new Response(`<script src="${url}"></script>`);
  });
  await rewarmAfterControl("/app/learn");
  assert.equal(assetRequests, 1);
  assert.equal(peakDocuments, 4);
  await rewarmAfterControl("/app/learn");
  assert.equal(assetRequests, 2);
});
