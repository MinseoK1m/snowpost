import { createClient } from "@/lib/supabase/server";
import HomeClient from "./HomeClient";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let globeSlug: string | null = null;
  if (user) {
    const { data } = await supabase
      .from("snowglobes")
      .select("slug")
      .eq("owner_id", user.id)
      .maybeSingle();
    globeSlug = data?.slug ?? null;
  }

  return <HomeClient loggedIn={!!user} globeSlug={globeSlug} />;
}
