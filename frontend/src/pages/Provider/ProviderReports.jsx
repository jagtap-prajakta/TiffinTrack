import { useState } from "react";

function ProviderReports() {
  const [reportType, setReportType] = useState("Monthly");
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );

  return (
    <div className="min-h-screen bg-[#f7f8f5] p-4 md:p-7">
      {/* Heading */}
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-[#183b32]">
          Reports & Analytics
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Review meal activity, student subscriptions and payment performance.
        </p>
      </div>

      {/* Report Filters */}
      <div className="mb-7 flex flex-col gap-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="mb-1 block text-sm font-medium text-gray-600">
            Report Type
          </label>

          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#285c49]"
          >
            <option value="Monthly">Monthly Report</option>
            <option value="Weekly">Weekly Report</option>
            <option value="Daily">Daily Report</option>
          </select>
        </div>

        <div className="flex-1">
          <label className="mb-1 block text-sm font-medium text-gray-600">
            Select Month
          </label>

          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#285c49]"
          />
        </div>

        <button
          type="button"
          disabled
          title="Available after report backend integration"
          className="cursor-not-allowed rounded-lg bg-gray-300 px-5 py-2.5 text-sm font-medium text-gray-600"
        >
          Export Report
        </button>
      </div>

      {/* Overview Cards */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { title: "Total Students", value: "—" },
          { title: "Meals Served", value: "—" },
          { title: "Total Revenue", value: "—" },
          { title: "Pending Payments", value: "—" },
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

      {/* Charts Area */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-[#183b32]">
            Meal Statistics
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Meal preparation and consumption overview.
          </p>

          <div className="flex min-h-[230px] flex-col items-center justify-center text-center">
            <div className="mb-3 text-3xl">📊</div>
            <p className="font-medium text-gray-600">
              No meal statistics available
            </p>
            <p className="mt-1 text-sm text-gray-400">
              Report data will appear here after backend integration.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-[#183b32]">
            Revenue Overview
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Monthly payment and revenue performance.
          </p>

          <div className="flex min-h-[230px] flex-col items-center justify-center text-center">
            <div className="mb-3 text-3xl">💰</div>
            <p className="font-medium text-gray-600">
              No revenue data available
            </p>
            <p className="mt-1 text-sm text-gray-400">
              Revenue analytics will appear here after backend integration.
            </p>
          </div>
        </div>
      </div>

      {/* Report Information */}
      <div className="mt-6 rounded-xl border border-[#dce9df] bg-[#edf4ee] p-5">
        <h3 className="font-semibold text-[#183b32]">
          Report Information
        </h3>

        <p className="mt-2 text-sm leading-6 text-gray-600">
          Selected report: {reportType} | Period: {selectedMonth}.
          Actual report calculations, charts and exports will be enabled
          when the reporting APIs are connected.
        </p>
      </div>
    </div>
  );
}

export default ProviderReports;