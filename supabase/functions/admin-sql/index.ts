// Executes raw SQL on the database. Restricted to the single admin email.
// Uses the service role to bypass RLS for INSERT/UPDATE/DELETE on products.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import postgres from "https://deno.land/x/postgresjs@v3.4.4/mod.js";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ADMIN_EMAIL = "anon91938@gmail.com";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    // Validate the caller JWT and ensure they are the admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing authorization" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supa = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );

    const { data: userData, error: userErr } = await supa.auth.getUser();
    if (userErr || !userData?.user || userData.user.email !== ADMIN_EMAIL) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const sql = String(body?.sql ?? "").trim();
    if (!sql) {
      return new Response(JSON.stringify({ error: "SQL is empty" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Safety: forbid touching auth/storage/realtime/vault/supabase_functions schemas
    const forbidden = /\b(auth|storage|realtime|vault|supabase_functions)\./i;
    if (forbidden.test(sql)) {
      return new Response(
        JSON.stringify({ error: "Forbidden schema reference" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const dbUrl = Deno.env.get("SUPABASE_DB_URL")!;
    const sqlClient = postgres(dbUrl, { prepare: false, max: 1 });

    try {
      const result = await sqlClient.unsafe(sql);
      const rowCount = Array.isArray(result) ? result.length : 0;
      return new Response(
        JSON.stringify({ ok: true, rowCount, rows: Array.isArray(result) ? result.slice(0, 50) : [] }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    } finally {
      await sqlClient.end({ timeout: 5 });
    }
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e?.message ?? e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
