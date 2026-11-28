// Checks the built HTML in dist/ for what a visitor would see. Run after `pnpm build`.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { experience, intro, links, name, openSource, projects } from "../src/data/lorenzo.ts";

const read = (file: string) => readFileSync(new URL(`../dist/${file}`, import.meta.url), "utf8");

const decode = (s: string) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

const textOf = (html: string) =>
  decode(html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ");

const hrefs = (html: string) => [...html.matchAll(/href="([^"]*)"/g)].map((m) => decode(m[1]));

test("home page shows every fact in the content module", () => {
  const html = read("index.html");
  const text = textOf(html);

  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
  assert.ok(h1, "has an h1");
  assert.equal(textOf(h1[1]).trim(), name);

  assert.ok(text.includes(intro), "shows the intro");
  for (const l of links) {
    assert.ok(text.includes(l.label), `shows link ${l.label}`);
    assert.ok(hrefs(html).includes(l.href), `links to ${l.href}`);
  }
  for (const e of experience) {
    for (const s of [e.org, e.years, ...e.titles]) {
      assert.ok(text.includes(s), `shows experience "${s}"`);
    }
    if (e.href) assert.ok(hrefs(html).includes(e.href), `links to ${e.href}`);
  }
  for (const p of projects) {
    assert.ok(text.includes(p.name), `shows project ${p.name}`);
    assert.ok(text.includes(p.description), `shows description of ${p.name}`);
  }
  for (const o of openSource) {
    assert.ok(text.includes(o.project), `shows ${o.project}`);
    assert.ok(text.includes(o.role), `shows role at ${o.project}`);
    assert.ok(hrefs(html).includes(o.href), `links to ${o.href}`);
  }
});

test("home page has no prototype leftovers or stray scripts", () => {
  const html = read("index.html");
  assert.ok(!hrefs(html).some((h) => h.includes("?v=")), "no ?v= links");
  assert.ok(!/PROTOTYPE/i.test(textOf(html)), "no PROTOTYPE text");
  // The only code is the gradient background; JSON-LD is data, not code.
  const scripts = [...html.matchAll(/<script\b[^>]*>/gi)].map((m) => m[0]);
  assert.deepEqual(
    scripts.filter(
      (s) =>
        !/src="\/_astro\/GradientBackground\.astro_[^"]*\.js"/.test(s) &&
        s !== '<script type="application/ld+json">',
    ),
    [],
    "no scripts besides the gradient background and JSON-LD",
  );
});

test("home page describes Lorenzo as a schema.org Person", () => {
  const html = read("index.html");
  const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(json, "has JSON-LD");
  const person = JSON.parse(json[1]);
  assert.equal(person["@type"], "Person");
  assert.equal(person.name, name);
  assert.equal(person.jobTitle, experience[0].titles[0]);
  assert.deepEqual(person.sameAs, links.map((l) => l.href));
  for (const l of links) {
    assert.ok(html.includes(`href="${l.href}" rel="me"`), `${l.label} link has rel="me"`);
  }
});

test("search engines can find the sitemap", () => {
  assert.match(read("robots.txt"), /^Sitemap: https:\/\/lorenzo\.soy\/sitemap-index\.xml$/m);
  assert.match(read("sitemap-index.xml"), /https:\/\/lorenzo\.soy\/sitemap-0\.xml/);
  const urls = [...read("sitemap-0.xml").matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]);
  assert.deepEqual(urls, ["https://lorenzo.soy/"], "lists the home page only, not the 404");
});

test("404 page is built and links home", () => {
  const html = read("404.html");
  assert.ok(hrefs(html).includes("/"), "links to /");
});
