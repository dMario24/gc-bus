import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = createClient();

  // Get current day of the week (1=Monday, ..., 7=Sunday) to match schema
  const today = new Date();
  const dayOfWeek = today.getDay(); // JS Date: Sun=0, Mon=1, ..., Sat=6
  const isoDayOfWeek = dayOfWeek === 0 ? 7 : dayOfWeek; // DB: Mon=1, ..., Sun=7

  const { data: schedules, error } = await supabase
    .from("schedules")
    .select(
      `
      departure_time,
      routes ( name ),
      stops ( name )
    `
    )
    .eq('day_of_week', isoDayOfWeek) // Filter by today's day of the week
    .order("departure_time");

  if (error) {
    console.error("Error fetching schedules:", error);
    return (
      <main className="flex flex-col items-center justify-center min-h-screen p-8">
        <h1 className="text-4xl font-bold mb-8 text-red-500">
          Error fetching data
        </h1>
        <p>Could not retrieve bus schedules. Please try again later.</p>
        <p className="text-sm text-gray-500 mt-4">{error.message}</p>
      </main>
    );
  }

  if (!schedules || schedules.length === 0) {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen p-8">
        <h1 className="text-4xl font-bold mb-8">판교 셔틀버스 운행 시간표</h1>
        <p className="text-lg">오늘은 운행하는 셔틀이 없습니다.</p>
      </main>
    );
  }

  type ScheduleData = {
    departure_time: string;
    routes: { name: string } | null;
    stops: { name:string } | null;
  };

  const typedSchedules = schedules as ScheduleData[];

  return (
    <main className="flex flex-col items-center min-h-screen p-8">
      <h1 className="text-4xl font-bold mb-8">판교 셔틀버스 운행 시간표</h1>
      <div className="w-full max-w-4xl bg-white shadow-md rounded-lg">
        <div className="grid grid-cols-3 gap-4 font-bold p-4 border-b bg-gray-50 rounded-t-lg">
          <div className="text-gray-600">노선</div>
          <div className="text-gray-600">정류장</div>
          <div className="text-gray-600">출발 시간</div>
        </div>
        <ul>
          {typedSchedules.map((schedule, index) => (
            <li key={index} className="grid grid-cols-3 gap-4 p-4 border-b last:border-b-0 hover:bg-gray-50">
              <div>{schedule.routes?.name ?? 'N/A'}</div>
              <div>{schedule.stops?.name ?? 'N/A'}</div>
              <div>{schedule.departure_time}</div>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
