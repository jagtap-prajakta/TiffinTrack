import { useState } from "react";

function MealSkips() {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [mealType, setMealType] = useState("All");
  const [skipStatus, setSkipStatus] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <div className="min-h-screen bg-[#f7f8f5] p-4 md:p-7">
      {/* Page Heading */}
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-[#183b32]">
          Meal Skips
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          View student meal skip requests and manage meal preparation counts.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Total Skip Requests", value: "—" },
          { title: "Pending Requests", value: "—" },
          { title: "Approved Requests", value: "—" },
          { title: "Rejected Requests", value: "—" },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-gray-500">{item.title}</p>
            <h2 className="mt-3 text-2xl font-bold text-[#183b32]">
              {item.value}
            </h2>
          </div>
        ))}
      </div>

      {/* Skip Requests */}
      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-semibold text-[#183b32]">
              Student Skip Requests
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Review meal skip requests for the selected date.
            </p>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600">
              Select Date
            </label>

            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[#285c49]"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-3">
          <input
            type="text"
            placeholder="Search student name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#285c49]"
          />

          <select
            value={mealType}
            onChange={(e) => setMealType(e.target.value)}
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-600 outline-none focus:border-[#285c49]"
          >
            <option value="All">All Meals</option>
            <option value="Lunch">Lunch</option>
            <option value="Dinner">Dinner</option>
          </select>

          <select
            value={skipStatus}
            onChange={(e) => setSkipStatus(e.target.value)}
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-600 outline-none focus:border-[#285c49]"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">
            <thead>
              <tr className="border-b border-gray-100 bg-[#f8faf8] text-sm text-gray-500">
                <th className="px-4 py-3 font-medium">Student</th>
                <th className="px-4 py-3 font-medium">Meal Type</th>
                <th className="px-4 py-3 font-medium">Skip Date</th>
                <th className="px-4 py-3 font-medium">Reason</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td colSpan="6" className="px-4 py-14 text-center">
                  <div className="mx-auto flex max-w-md flex-col items-center">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#edf3ef] text-2xl">
                      🍽️
                    </div>

                    <h3 className="font-semibold text-gray-700">
                      No meal skip requests available
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                      Student skip requests will appear here when the backend
                      is connected.
                    </p>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default MealSkips;