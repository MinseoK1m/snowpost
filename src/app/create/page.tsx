import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import CreateForm from "./CreateForm";

export const metadata = { title: "내 스노우볼 만들기 · 소복소복 눈꽃 우체국" };

export default async function CreatePage({
  searchParams,
}: {
  searchParams: Promise<{ obj?: string }>;
}) {
  const { obj } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/");

  // 이미 만들었다면 내 우체통으로 보내요
  const { data: existing } = await supabase
    .from("snowglobes")
    .select("slug")
    .eq("owner_id", user.id)
    .maybeSingle();
  if (existing) redirect(`/s/${existing.slug}`);

  const meta = user.user_metadata ?? {};
  const defaultName = String(
    meta.name ?? meta.full_name ?? meta.nickname ?? meta.preferred_username ?? "",
  ).slice(0, 12);

  return <CreateForm userId={user.id} defaultName={defaultName} initialObjectId={obj} />;
}
