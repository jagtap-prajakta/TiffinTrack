import { useState } from "react";

function MonthlyBilling() {
  const currentMonth = new Date().toISOString().slice(0, 7);

  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [searchTerm, setSearchTerm] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("All");

  return (
    <div className="min-h-screen bg-[#f7f8f5] p-4 md:p-7">
      {/* Heading */}
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-[#183b32]">
          Monthly Billing
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          View monthly student bills and track outstanding payments.
        </p>
      </div>

      {/* Month Selection */}
      <div className="mb-7 flex flex-col justify-between gap-4 rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h2 className="font-semibold text-[#183b32]">
            Billing Period
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Select a month to view its billing records.
          </p>
        </div>

        <input
          type="month"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#285c49]"
        />
      </div>

      {/* Summary Cards */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { title: "Total Students Billed", value: "—" },
          { title: "Total Bill Amount", value: "—" },
          { title: "Amount Received", value: "—" },
          { title: "Outstanding Amount", value: "—" },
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

      {/* Billing Table */}
      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-[#183b32]">
            Monthly Student Bills
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Billing details for the selected month.
          </p>
        </div>

        {/* Search and Filter */}
        <div className="mb-5 flex flex-col gap-3 md:flex-row">
          <input
            type="text"
            placeholder="Search student name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-[#285c49] md:max-w-sm"
          />

          <select
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value)}
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-600 outline-none focus:border-[#285c49]"
          >
            <option value="All">All Payment Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Partially Paid">Partially Paid</option>
            <option value="Pending">Pending</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">
            <thead>
              <tr className="border-b border-gray-100 bg-[#f8faf8] text-sm text-gray-500">
                <th className="px-4 py-3 font-medium">Student</th>
                <th className="px-4 py-3 font-medium">Billing Month</th>
                <th className="px-4 py-3 font-medium">Total Amount</th>
                <th className="px-4 py-3 font-medium">Paid Amount</th>
                <th className="px-4 py-3 font-medium">Balance</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td colSpan="6" className="px-4 py-14 text-center">
                  <div className="mx-auto flex max-w-md flex-col items-center">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#edf3ef] text-2xl">
                      🧾
                    </div>

                    <h3 className="font-semibold text-gray-700">
                      No billing records available
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                      Monthly billing information will appear here once
                      connected to the backend.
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

export default MonthlyBilling;