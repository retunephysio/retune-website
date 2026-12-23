import { test } from "node:test";
import assert from "node:assert/strict";
import { pilotReply, replyKey } from "./pilot-reply.mjs";

const base = { "first-name": "Sam", email: " Sam@Example.com ", phone: "Android", "play-email": "sam.p@gmail.com", adult: "yes" };

test("Android sign-up gets template 1 with the Play email", () => {
  const r = pilotReply("pilot", base);
  assert.equal(r.template, "android");
  assert.equal(r.to, "sam@example.com");
  assert.match(r.text, /^Hi Sam,/);
  assert.match(r.text, /\(sam\.p@gmail\.com\)/);
  assert.match(r.html, /<a href="https:\/\/retunephysio\.com\.au\/privacy\/">/);
});

test("iPhone sign-up gets template 2", () => {
  const r = pilotReply("pilot", { ...base, phone: "iPhone", "play-email": "" });
  assert.equal(r.template, "iphone");
  assert.match(r.text, /Android phones only/);
});

test("sends nothing when it shouldn't", () => {
  assert.ok(pilotReply("other", base).skip);
  assert.ok(pilotReply("pilot", { ...base, email: "not-an-email" }).skip);
  assert.ok(pilotReply("pilot", { ...base, adult: "" }).skip);
  assert.ok(pilotReply("pilot", { ...base, phone: "Nokia" }).skip);
  assert.ok(pilotReply("pilot", null).skip);
});

test("a name can't inject HTML or extra lines", () => {
  const r = pilotReply("pilot", { ...base, "first-name": "<b>Eve</b>\nBcc: x@y.z" });
  assert.doesNotMatch(r.html, /<b>Eve/);
  assert.match(r.html, /&lt;b&gt;Eve/);
  assert.doesNotMatch(r.text.split("\n")[0], /Bcc.*\n/);
  assert.equal(r.text.split("\n")[0], "Hi <b>Eve</b> Bcc: x@y.z,");
});

test("missing name says 'there'; odd Play email is left out", () => {
  const r = pilotReply("pilot", { ...base, "first-name": "  ", "play-email": "nope" });
  assert.match(r.text, /^Hi there,/);
  assert.match(r.text, /gave on the form, so/);
});

test("reply key: same address (any case or spacing) on the same day gives one key, with no address in it", () => {
  const day = new Date("2026-11-24T08:00:00Z");
  const a = replyKey("Sam@Example.com", day);
  assert.equal(a, replyKey(" sam@example.com ", new Date("2026-11-24T23:59:00Z")));
  assert.match(a, /^pilot-[0-9a-f]{32}-2026-11-24$/);
  assert.ok(!a.includes("sam"), "no email address in the key");
  assert.notEqual(a, replyKey("sam@example.com", new Date("2026-11-25T00:00:00Z")), "a new day can send again");
  assert.notEqual(a, replyKey("other@example.com", day));
});

test("no reply where the pilot isn't open yet: Quebec and other countries (5 Dec 2026)", () => {
  const base = { email: "a@example.com", adult: "yes", phone: "Android", "first-name": "A" };
  assert.equal(pilotReply("pilot", { ...base, country: "Somewhere else" }).skip, "not open where they live");
  assert.equal(pilotReply("pilot", { ...base, country: "Canada", quebec: "Yes" }).skip, "not open where they live");
  assert.ok(!pilotReply("pilot", { ...base, country: "Canada", quebec: "No" }).skip);
  assert.ok(!pilotReply("pilot", { ...base, country: "United States" }).skip);
  // Older sign-ups (before the question) still get a reply.
  assert.ok(!pilotReply("pilot", base).skip);
});

test("no reply in Texas; the rest of the US is open (24 Dec 2026)", () => {
  assert.equal(pilotReply("pilot", { ...base, country: "United States", texas: "Yes" }).skip, "not open where they live");
  assert.ok(!pilotReply("pilot", { ...base, country: "United States", texas: "No" }).skip);
  // A leftover answer to the other country's question changes nothing.
  assert.ok(!pilotReply("pilot", { ...base, country: "Australia", texas: "Yes", quebec: "Yes" }).skip);
});

test("Android reply gives the current invite timing", () => {
  const r = pilotReply("pilot", { email: "a@example.com", adult: "yes", phone: "Android", country: "Australia" });
  assert.match(r.text, /usually within a day or two/);
  assert.doesNotMatch(r.text, /next few weeks/);
});
