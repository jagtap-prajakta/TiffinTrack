import { useState } from "react";

function DeliveryList() {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [deliveryStatus, setDeliveryStatus] = useState("All");

  const deliveryStatuses = ["All", "Pending", "Preparing", "Delivered"];

  return (
    <div className="min-h-screen bg-[#f7f8f5] p-4 md:p-7">
      {/* Page Heading */}
      <div className="mb-7">
        <h1 className="text-2xl font-bold text-[#183b32]">
          Delivery List
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          View and manage your daily meal deliveries.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Total Deliveries", value: "—" },
          { title: "Pending", value: "—" },
          { title: "Preparing", value: "—" },
          { title: "Delivered", value: "—" },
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

      {/* Delivery List Section */}
      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-semibold text-[#183b32]">
              Daily Deliveries
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Check the delivery details for the selected date.
            </p>
          </div>

          {/* Date Selector */}
          <div>
            <label
              htmlFor="delivery-date"
              className="mb-1 block text-sm font-medium text-gray-600"
            >
              Select Date
            </label>

            <input
              id="delivery-date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 outline-none focus:border-[#285c49]"
            />
          </div>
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
            value={deliveryStatus}
            onChange={(e) => setDeliveryStatus(e.target.value)}
            className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm text-gray-600 outline-none focus:border-[#285c49]"
          >
            {deliveryStatuses.map((status) => (
              <option key={status} value={status}>
                {status === "All" ? "All Statuses" : status}
              </option>
            ))}
          </select>
        </div>

        {/* Delivery Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">
            <thead>
              <tr className="border-b border-gray-100 bg-[#f8faf8] text-sm text-gray-500">
                <th className="px-4 py-3 font-medium">Student</th>
                <th className="px-4 py-3 font-medium">Meal</th>
                <th className="px-4 py-3 font-medium">Delivery Address</th>
                <th className="px-4 py-3 font-medium">Delivery Time</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>

            <tbody>
              <tr>
                <td colSpan="5" className="px-4 py-14 text-center">
                  <div className="mx-auto flex max-w-md flex-col items-center">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#edf3ef] text-2xl">
                      📦
                    </div>

                    <h3 className="font-semibold text-gray-700">
                      No delivery records available
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                      Delivery information will appear here once it is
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

export default DeliveryList;