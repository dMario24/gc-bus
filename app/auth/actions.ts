"use server";

import { createClient } from "@/lib/supabase/server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

export async function signIn(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return redirect("/login?message=로그인에 실패했습니다. 이메일 또는 비밀번호를 확인해주세요.");
  }

  return redirect("/");
}

export async function signUp(formData: FormData) {
  const origin = headers().get("origin");
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const fullName = formData.get("fullName") as string;
  const phoneNumber = formData.get("phoneNumber") as string;
  const companyId = formData.get("companyId") as string;
  const registrationCode = formData.get("registrationCode") as string;

  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  // Fetch the company to verify the registration code
  const { data: company, error: companyError } = await supabase
    .from("companies")
    .select("registration_code")
    .eq("id", companyId)
    .single();

  if (companyError || !company) {
    return redirect("/login?message=선택한 회사를 찾을 수 없습니다.");
  }

  if (company.registration_code !== registrationCode) {
    return redirect("/login?message=회사 가입 코드가 일치하지 않습니다.");
  }

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        phone_number: phoneNumber,
        company_id: companyId,
      },
      emailRedirectTo: `${origin}/auth/callback`,
    },
  });

  if (error) {
    return redirect(`/login?message=회원가입 중 오류가 발생했습니다: ${error.message}`);
  }

  return redirect("/login?message=인증을 위해 이메일을 확인해주세요.");
}

export async function signOut() {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);
  await supabase.auth.signOut();
  return redirect("/");
}
