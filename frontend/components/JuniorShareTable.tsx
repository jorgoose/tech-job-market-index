import fab10 from "@/data/revelio/fab10_openings.json";

export default function JuniorShareTable() {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-xs sm:text-sm border-collapse">
        <thead>
          <tr className="border-b-2 border-gray-300 align-bottom">
            <th className="text-left py-2 px-1 sm:px-2 font-semibold text-gray-700">Fall</th>
            <th className="text-right py-2 px-1 sm:px-2 font-semibold text-gray-700">All openings</th>
            <th className="text-right py-2 px-1 sm:px-2 font-semibold text-gray-700">Entry-level and junior</th>
            <th className="text-right py-2 px-1 sm:px-2 font-semibold text-gray-700">Experienced</th>
            <th className="text-right py-2 px-1 sm:px-2 font-semibold text-gray-700">Junior share</th>
          </tr>
        </thead>
        <tbody>
          {fab10.rows.map((row) => (
            <tr key={row.fall} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="py-1.5 px-1 sm:px-2 text-gray-800">{row.fall}</td>
              <td className="py-1.5 px-1 sm:px-2 text-right font-mono text-gray-600">
                {row.all.toLocaleString("en-US")}
              </td>
              <td className="py-1.5 px-1 sm:px-2 text-right font-mono text-gray-600">
                {row.junior.toLocaleString("en-US")}
              </td>
              <td className="py-1.5 px-1 sm:px-2 text-right font-mono text-gray-600">
                {row.experienced.toLocaleString("en-US")}
              </td>
              <td className="py-1.5 px-1 sm:px-2 text-right font-mono font-semibold text-red-600">
                {`${row.juniorSharePct.toFixed(1)}%`}
                <div className="mt-1 h-1 rounded-full bg-gray-100" aria-hidden="true">
                  <div
                    className="h-1 rounded-full bg-red-600"
                    style={{ width: `${row.juniorSharePct}%` }}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
