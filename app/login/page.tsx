'use client'

import { createClient } from '@/lib/supabase/client'
import { Auth } from '@supabase/auth-ui-react'
import { ThemeSupa } from '@supabase/auth-ui-shared'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function LoginPage() {
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) {
        // Redirect to home page after successful login
        router.push('/')
        router.refresh() // Refresh the page to update server component data
      }
    })

    return () => {
      subscription?.unsubscribe()
    }
  }, [supabase, router])

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-md p-8 m-4 space-y-6 bg-white rounded-lg shadow-lg">
        <h1 className="text-2xl font-bold text-center text-gray-800">로그인 또는 회원가입</h1>
        <Auth
          supabaseClient={supabase}
          appearance={{ theme: ThemeSupa }}
          providers={[]}
          localization={{
            variables: {
              sign_in: {
                email_label: '이메일 주소',
                password_label: '비밀번호',
                email_input_placeholder: '이메일 주소를 입력하세요',
                password_input_placeholder: '비밀번호를 입력하세요',
                button_label: '로그인',
                link_text: '계정이 없으신가요? 회원가입',
              },
              sign_up: {
                email_label: '이메일 주소',
                password_label: '비밀번호',
                email_input_placeholder: '이메일 주소를 입력하세요',
                password_input_placeholder: '비밀번호를 입력하세요',
                button_label: '회원가입',
                link_text: '이미 계정이 있으신가요? 로그인',
              },
              forgotten_password: {
                email_label: '이메일 주소',
                email_input_placeholder: '이메일 주소를 입력하세요',
                button_label: '비밀번호 재설정 링크 보내기',
                link_text: '비밀번호를 잊으셨나요?',
              },
            },
          }}
        />
      </div>
    </div>
  )
}
