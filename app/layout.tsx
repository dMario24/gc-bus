import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { signOut } from "@/app/auth/actions";
import Link from "next/link";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "과천시 기업 협의회 셔틀",
  description: "과천시 기업 협의회 셔틀 버스 예약 시스템",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <html lang="ko" className="dark">
      <body className={inter.className}>
        <div className="min-h-screen bg-gray-900 text-white">
          <header className="bg-gray-800 p-4 flex justify-between items-center">
            <Link href="/" className="text-xl font-bold">
              과천 셔틀
            </Link>
            <div>
              {user ? (
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-300">{user.email}</span>
                  <form action={signOut}>
                    <button className="text-sm bg-red-600 hover:bg-red-700 text-white py-1 px-3 rounded">
                      로그아웃
                    </button>
                  </form>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="text-sm bg-green-600 hover:bg-green-700 text-white py-1.5 px-3 rounded"
                >
                  로그인
                </Link>
              )}
            </div>
          </header>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
