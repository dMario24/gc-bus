import { supabase } from "@/lib/supabase/anonymous-client";
import { Suspense } from "react";
import AuthForm from "./auth-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: { message: string };
}) {
  const { data: companies } = await supabase
    .from("companies")
    .select("id, name");

  return (
    <div className="flex-1 flex flex-col w-full px-8 sm:max-w-md justify-center gap-2 mx-auto">
      <Suspense fallback={<div>Loading...</div>}>
        <AuthForm
          companies={companies ?? []}
          searchParams={searchParams}
        />
      </Suspense>
    </div>
  );
}
