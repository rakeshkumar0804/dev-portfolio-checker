import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isGenericProjectOrDomainTag,
  normalizeSkillAlias,
  filterGenericTopics,
} from "../utils/topicFilter.js";

test("generic project and domain tags are excluded", () => {
  for (const tag of [
    "portfolio",
    "#portfolio",
    "leave-management-system",
    "expense-tracker",
    "weather-app",
    "demo-project",
    "full-stack",
  ]) {
    assert.equal(isGenericProjectOrDomainTag(tag), true, tag);
  }
});

test("genuine tools are never excluded, even with generic-looking names", () => {
  for (const tag of ["react", "node.js", "d3js", "docker", "rest-api", "vite"]) {
    assert.equal(isGenericProjectOrDomainTag(tag), false, tag);
  }
});

test("empty and non-string tags are not generic", () => {
  assert.equal(isGenericProjectOrDomainTag(""), false);
  assert.equal(isGenericProjectOrDomainTag(null), false);
  assert.equal(isGenericProjectOrDomainTag(undefined), false);
  assert.equal(isGenericProjectOrDomainTag(42), false);
});

test("skill aliases normalize to canonical names", () => {
  assert.equal(normalizeSkillAlias(" reactjs "), "React");
  assert.equal(normalizeSkillAlias("NodeJS"), "Node.js");
  assert.equal(normalizeSkillAlias("postgres"), "PostgreSQL");
  assert.equal(normalizeSkillAlias("ts"), "TypeScript");
  assert.equal(normalizeSkillAlias("SomeUnknownTool"), "SomeUnknownTool");
  assert.equal(normalizeSkillAlias(null), null);
});

test("filterGenericTopics drops generic tags and dedupes aliases", () => {
  assert.deepEqual(
    filterGenericTopics([
      "react",
      "React.js",
      "portfolio",
      "expense-tracker",
      "docker",
      "Docker",
    ]),
    ["React", "Docker"]
  );
  assert.deepEqual(filterGenericTopics([null, "", "vite"]), ["Vite"]);
  assert.deepEqual(filterGenericTopics("react"), []);
  assert.deepEqual(filterGenericTopics(null), []);
});
