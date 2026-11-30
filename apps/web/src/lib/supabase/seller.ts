import type { User } from "@supabase/supabase-js";
import type { createSupabaseServerClient } from "./server";

type ServerSupabaseClient = NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>;

/**
 * The existing auth trigger creates a profile, but does not create a store.
 * Provision the seller's first store after an authenticated session exists.
 */
export async function ensureSellerStore(supabase: ServerSupabaseClient, user: User) {
  const { data: existingStore, error: lookupError } = await supabase
    .from("stores")
    .select("id")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (lookupError || existingStore) return { error: lookupError };

  const displayName = String(
    user.user_metadata?.full_name || user.email?.split("@")[0] || "Créateur",
  ).trim().slice(0, 80) || "Créateur";
  const slug = `boutique-${user.id.replaceAll("-", "").slice(0, 12)}`;

  const { error: insertError } = await supabase.from("stores").insert({
    owner_id: user.id,
    name: `Boutique ${displayName}`.slice(0, 100),
    slug,
    description: "",
    default_currency: "XOF",
    is_active: false,
  });

  if (!insertError) return { error: null };

  // A repeated sign-in can race with another provisioning request. The stable
  // slug makes the insert idempotent; recheck before surfacing a real failure.
  if (insertError.code === "23505") {
    const { data: storeAfterConflict, error: recheckError } = await supabase
      .from("stores")
      .select("id")
      .eq("owner_id", user.id)
      .limit(1)
      .maybeSingle();
    if (storeAfterConflict) return { error: null };
    if (recheckError) return { error: recheckError };
  }

  return { error: insertError };
}
