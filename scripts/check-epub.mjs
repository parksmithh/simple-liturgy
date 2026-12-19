import assert from "node:assert/strict";
import { test } from "node:test";
import { strFromU8, unzipSync } from "fflate";
import { calendar, compose, packageBook, readPack } from "./epub.mjs";

const days = calendar();
const web = readPack("web");
const kjv = readPack("kjv");

test("Simple Prayer follows the calendar, including alternatives and omitted lessons", () => {
  assert.equal(days.length, 365);
  assert.equal(days.at(-1).date, "2027-12-31");
  assert.deepEqual(days[0].parts.map(p => p.reference || p.id), [
    "opening", "Psalm 103", "Psalm 148", "Genesis 17:1-12a, 15-16",
    "Colossians 2:6-12", "John 16:23b-30", "closing", "gloria",
  ]);
  assert.equal(days[27].parts[2].reference, "Psalm 59; Psalm 60");
  assert.equal(days.find(d => d.date === "2027-03-28").parts.some(p => p.id === "second"), false);
});

test("each book has its own text, title and identity", () => {
  const samples = [web, kjv].map(pack => {
    const book = compose(days.slice(0, 3), pack);
    const files = unzipSync(packageBook(book));
    const page = strFromU8(files["book/2027-01-01.xhtml"]);
    assert.match(page, /The Holy Name/);
    assert.match(page, /Psalm 103[\s\S]*Psalm 148[\s\S]*Genesis 17/);
    assert.match(strFromU8(files["book/2027-01-03.xhtml"]), /Ecclus\. 3/);
    assert.match(strFromU8(files["book/package.opf"]), new RegExp(pack.label));
    return { page, id: book.id };
  });
  assert.notEqual(samples[0].id, samples[1].id);
  assert.match(samples[0].page, /Praise the LORD, my soul/i);
  assert.match(samples[1].page, /Bless the LORD, O my soul/i);
});
