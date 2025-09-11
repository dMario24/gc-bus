import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export default async function AccountPage() {
  const supabase = createClient()

  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session) {
    redirect('/login')
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .single()

  const { data: companies, error: companiesError } = await supabase
    .from('companies')
    .select('id, name')

  if (profileError || companiesError) {
    console.error('Error fetching data:', profileError || companiesError)
    // You might want to show a more user-friendly error message
    return <div>Error loading account details.</div>
  }

  const updateProfile = async (formData: FormData) => {
    'use server'

    const fullName = formData.get('fullName') as string
    const companyId = formData.get('companyId') as string
    const { user } = session

    const supabase = createClient()
    const { error } = await supabase.from('profiles').upsert({
      id: user.id,
      full_name: fullName,
      company_id: companyId,
      updated_at: new Date().toISOString(),
    })

    if (error) {
      console.error('Error updating profile:', error)
      // Handle error, maybe return a message
      return redirect('/account?message=Error updating profile')
    }

    revalidatePath('/account')
    return redirect('/account?message=Profile updated successfully')
  }

  return (
    <div className="max-w-2xl mx-auto py-10">
      <h1 className="text-3xl font-bold mb-6">계정 정보</h1>

      <div className="p-8 bg-white rounded-lg shadow-md">
        <div className="mb-4">
          <p className="text-sm text-gray-500">이메일</p>
          <p className="text-lg">{session.user.email}</p>
        </div>

        <form action={updateProfile} className="space-y-6">
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">
              이름
            </label>
            <input
              type="text"
              name="fullName"
              id="fullName"
              defaultValue={profile?.full_name || ''}
              className="mt-1 block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>

          <div>
            <label htmlFor="companyId" className="block text-sm font-medium text-gray-700">
              소속 회사
            </label>
            <select
              name="companyId"
              id="companyId"
              defaultValue={profile?.company_id || ''}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            >
              <option value="" disabled>회사를 선택하세요</option>
              {companies?.map((company) => (
                <option key={company.id} value={company.id}>
                  {company.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <button
              type="submit"
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              프로필 업데이트
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
