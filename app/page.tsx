import { supabase } from "@/lib/supabase/anonymous-client";

export default async function Home() {
  const { data: schedules, error } = await supabase
    .from("schedules")
    .select(
      `
      id,
      departure_time,
      days_of_week,
      routes (
        name
      )
    `
    )
    .order("departure_time", { ascending: true });

  // schedules의 타입을 명시적으로 지정
  const typedSchedules = schedules as {
    id: number;
    departure_time: string;
    days_of_week: string;
    routes: { name: string } | null;
  }[] | null;

  return (
    <div className="container mx-auto p-4">
      <header className="text-center my-8">
        <h1 className="text-4xl font-bold">과천시기업협의회 셔틀</h1>
        <p className="text-lg text-gray-400 mt-2">실시간 운행 시간표</p>
      </header>

      <div className="bg-gray-800 shadow-md rounded-lg overflow-hidden">
        <table className="min-w-full leading-normal">
          <thead>
            <tr>
              <th className="px-5 py-3 border-b-2 border-gray-700 bg-gray-700 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                노선
              </th>
              <th className="px-5 py-3 border-b-2 border-gray-700 bg-gray-700 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                출발 시간
              </th>
              <th className="px-5 py-3 border-b-2 border-gray-700 bg-gray-700 text-left text-xs font-semibold text-gray-300 uppercase tracking-wider">
                운행 요일
              </th>
            </tr>
          </thead>
          <tbody>
            {error && (
              <tr>
                <td colSpan={3} className="text-center py-4 text-red-400">
                  시간표를 불러오는 중 오류가 발생했습니다: {error.message}
                </td>
              </tr>
            )}
            {!error && typedSchedules && typedSchedules.length > 0 ? (
              typedSchedules.map((schedule) => (
                <tr key={schedule.id} className="hover:bg-gray-700">
                  <td className="px-5 py-5 border-b border-gray-700 text-sm">
                    <p className="text-gray-200 whitespace-no-wrap">
                      {schedule.routes?.name || "노선 정보 없음"}
                    </p>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-700 text-sm">
                    <p className="text-gray-200 whitespace-no-wrap">
                      {schedule.departure_time}
                    </p>
                  </td>
                  <td className="px-5 py-5 border-b border-gray-700 text-sm">
                    <p className="text-gray-200 whitespace-no-wrap">
                      {schedule.days_of_week}
                    </p>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={3} className="text-center py-4 text-gray-400">
                  현재 운행중인 셔틀 정보가 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
