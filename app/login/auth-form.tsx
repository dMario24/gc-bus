"use client";

import { useState } from "react";
import { signIn, signUp } from "@/app/auth/actions";

type Company = {
  id: number;
  name: string;
};

export default function AuthForm({
  companies,
  searchParams,
}: {
  companies: Company[];
  searchParams: { message: string };
}) {
  const [isSignUp, setIsSignUp] = useState(false);

  // For Company Selector
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const filteredCompanies =
    searchTerm === ""
      ? []
      : companies.filter((company) =>
          company.name.toLowerCase().includes(searchTerm.toLowerCase())
        );

  const handleSelectCompany = (company: Company) => {
    setSelectedCompany(company);
    setSearchTerm(company.name);
    setIsDropdownOpen(false);
  };

  return (
    <form className="flex-1 flex flex-col w-full justify-center gap-2 text-foreground">
      {isSignUp && (
        <>
          <label className="text-md" htmlFor="fullName">이름</label>
          <input className="rounded-md px-4 py-2 bg-inherit border mb-4" name="fullName" placeholder="홍길동" required />

          <label className="text-md" htmlFor="phoneNumber">전화번호</label>
          <input className="rounded-md px-4 py-2 bg-inherit border mb-4" name="phoneNumber" placeholder="010-1234-5678" required />

          <label className="text-md" htmlFor="companyId">회사 선택</label>
          <div className="relative">
            <input
              type="text"
              className="rounded-md px-4 py-2 bg-inherit border mb-4 w-full"
              value={selectedCompany ? selectedCompany.name : searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setSelectedCompany(null);
                setIsDropdownOpen(true);
              }}
              onFocus={() => setIsDropdownOpen(true)}
              placeholder="회사 이름을 검색하세요"
              required={isSignUp}
            />
            <input type="hidden" name="companyId" value={selectedCompany?.id || ""} />
            {isDropdownOpen && filteredCompanies.length > 0 && (
              <ul className="absolute z-10 w-full bg-gray-800 border border-gray-700 rounded-md mt-1 max-h-60 overflow-auto">
                {filteredCompanies.map((company) => (
                  <li key={company.id} className="px-4 py-2 hover:bg-gray-700 cursor-pointer" onClick={() => handleSelectCompany(company)}>
                    {company.name}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <label className="text-md" htmlFor="registrationCode">회사 가입 코드</label>
          <input className="rounded-md px-4 py-2 bg-inherit border mb-4" name="registrationCode" placeholder="회사로부터 받은 가입 코드를 입력하세요" required />
        </>
      )}

      <label className="text-md" htmlFor="email">이메일</label>
      <input className="rounded-md px-4 py-2 bg-inherit border mb-4" name="email" type="email" placeholder="you@example.com" required />

      <label className="text-md" htmlFor="password">비밀번호</label>
      <input className="rounded-md px-4 py-2 bg-inherit border mb-4" type="password" name="password" placeholder="••••••••" required />

      {isSignUp ? (
        <>
          <button formAction={signUp} className="bg-green-700 rounded px-4 py-2 text-white mb-2">회원가입</button>
          <p className="text-sm text-center">
            이미 계정이 있으신가요?{" "}
            <button type="button" onClick={() => setIsSignUp(false)} className="underline">로그인</button>
          </p>
        </>
      ) : (
        <>
          <button formAction={signIn} className="bg-green-700 rounded px-4 py-2 text-white mb-2">로그인</button>
          <p className="text-sm text-center">
            계정이 없으신가요?{" "}
            <button type="button" onClick={() => setIsSignUp(true)} className="underline">회원가입</button>
          </p>
        </>
      )}

      {searchParams?.message && (
        <p className="mt-4 p-4 bg-foreground/10 text-foreground text-center">
          {searchParams.message}
        </p>
      )}
    </form>
  );
}
