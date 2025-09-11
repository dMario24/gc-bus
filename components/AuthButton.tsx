import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function AuthButton() {
  const supabase = createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const signOut = async () => {
    'use server'

    const supabase = createClient()
    await supabase.auth.signOut()
    return redirect('/login')
  }

  return user ? (
    <div className="flex items-center gap-4">
      <Link href="/account" className="py-2 px-3 flex rounded-md no-underline hover:bg-gray-200">
        계정
      </Link>
      <form action={signOut}>
        <button className="py-2 px-4 rounded-md no-underline bg-red-600 text-white hover:bg-red-700">
          로그아웃
        </button>
      </form>
    </div>
  ) : (
    <div className="flex items-center gap-4">
      <Link
        href="/login"
        className="py-2 px-3 flex rounded-md no-underline hover:bg-gray-200"
      >
        로그인
      </Link>
      <Link
        href="/signup"
        className="py-2 px-3 flex rounded-md no-underline bg-blue-600 text-white hover:bg-blue-700"
      >
        회원가입
      </Link>
    </div>
  )
}
