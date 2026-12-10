import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { normalizeSupabaseUrl } from "./client";

describe("normalizeSupabaseUrl", () => {
  it("strips trailing /rest/v1 and slashes", () => {
    assert.equal(
      normalizeSupabaseUrl("https://abc.supabase.co/rest/v1"),
      "https://abc.supabase.co",
    );
    assert.equal(
      normalizeSupabaseUrl("https://abc.supabase.co/rest/v1/"),
      "https://abc.supabase.co",
    );
    assert.equal(
      normalizeSupabaseUrl("https://abc.supabase.co/"),
      "https://abc.supabase.co",
    );
    assert.equal(
      normalizeSupabaseUrl("https://abc.supabase.co"),
      "https://abc.supabase.co",
    );
  });

  it("strips duplicated /rest/v1 segments", () => {
    assert.equal(
      normalizeSupabaseUrl("https://abc.supabase.co/rest/v1/rest/v1/"),
      "https://abc.supabase.co",
    );
  });
});
