import { useState } from "react";

function ProviderNotifications() {
  const [activeFilter, setActiveFilter] = useState("All");

  const filters = ["All", "Unread", "Read"];

  return (
    <div className="min-h-screen bg-[#f7f8f5] p-4 md:p-7">
      {/* Heading */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#183b32]">
            Notifications
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Stay updated with your tiffin service activities.
          </p>
        </div>

        <button
          type="button"
          disabled
          title="Available after notification backend integration"
          className="cursor-not-allowed rounded-lg bg-gray-300 px-5 py-2.5 text-sm font-medium text-gray-600"
        >
          Mark All as Read
        </button>
      </div>

      {/* Summary Cards */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { title: "Total Notifications", value: "—" },
          { title: "Unread Notifications", value: "—" },
          { title: "Read Notifications", value: "—" },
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

      {/* Notification List */}
      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-[#183b32]">
              Recent Notifications
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              View your latest updates and alerts.
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeFilter === filter
                    ? "bg-[#285c49] text-white"
                    : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Empty State */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 px-5 py-14 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#edf3ef] text-2xl">
            🔔
          </div>

          <h3 className="font-semibold text-gray-700">
            No notifications available
          </h3>

          <p className="mt-2 max-w-md text-sm text-gray-500">
            You don't have any notifications to display right now.
            New updates will appear here when notification services
            are connected.
          </p>
        </div>
      </div>
    </div>
  );
}

export default ProviderNotifications;