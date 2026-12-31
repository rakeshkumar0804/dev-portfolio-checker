import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isPrivateIpv4,
  isPrivateIpv6,
  isPrivateAddress,
  isUnsafeHost,
  assertPublicHttpUrl,
} from "../utils/publicUrl.js";

// SSRF guard: the portfolio crawler must never fetch private/local targets.

test("private, loopback and reserved IPv4 ranges are blocked", () => {
  for (const ip of [
    "127.0.0.1",
    "10.0.0.5",
    "172.16.0.1",
    "172.31.255.255",
    "192.168.1.1",
    "169.254.169.254", // cloud metadata
    "100.64.0.1", // CGNAT
    "0.0.0.0",
    "224.0.0.1", // multicast
    "not-an-ip",
  ]) {
    assert.equal(isPrivateIpv4(ip), true, ip);
  }
});

test("public IPv4 addresses are allowed, including range edges", () => {
  for (const ip of ["8.8.8.8", "1.1.1.1", "172.15.0.1", "172.32.0.1", "192.167.1.1"]) {
    assert.equal(isPrivateIpv4(ip), false, ip);
  }
});

test("private IPv6 forms are blocked, public ones allowed", () => {
  for (const ip of ["::1", "::", "fd00::1", "fe80::1", "ff02::1", "::ffff:127.0.0.1", "::ffff:7f00:1"]) {
    assert.equal(isPrivateIpv6(ip), true, ip);
  }
  assert.equal(isPrivateIpv6("2606:4700:4700::1111"), false);
  assert.equal(isPrivateIpv6("::ffff:808:808"), false); // 8.8.8.8 mapped
});

test("unsafe hostnames are blocked", () => {
  for (const host of [
    "localhost",
    "api.localhost",
    "printer.local",
    "db.internal",
    "metadata.google.internal",
    "127.0.0.1",
    "",
  ]) {
    assert.equal(isUnsafeHost(host), true, host);
  }
  assert.equal(isUnsafeHost("example.com"), false);
  assert.equal(isPrivateAddress("example.com"), false);
});

test("assertPublicHttpUrl rejects bad schemes, credentials and local hosts before DNS", async () => {
  await assert.rejects(() => assertPublicHttpUrl("not a url"), /valid public/);
  await assert.rejects(() => assertPublicHttpUrl("ftp://example.com"), /Only public HTTP/);
  await assert.rejects(
    () => assertPublicHttpUrl("https://user:pass@example.com"),
    /Only public HTTP/
  );
  await assert.rejects(
    () => assertPublicHttpUrl("http://127.0.0.1/admin"),
    /Private or local/
  );
  await assert.rejects(
    () => assertPublicHttpUrl("http://metadata.google.internal/"),
    /Private or local/
  );
});
