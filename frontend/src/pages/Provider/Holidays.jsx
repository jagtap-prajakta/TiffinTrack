import { useState } from "react";

function Holidays() {
  const [showForm, setShowForm] = useState(false);
  const [holidayName, setHolidayName] = useState("");
  const [holidayDate, setHolidayDate] = useState("");
  const [description, setDescription] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    // Backend integration will be added after the API is confirmed.
    alert("Holiday form is ready. Backend connection is pending.");

    setShowForm(false);
    setHolidayName("");
    setHolidayDate("");
    setDescription("");
  }

  return (
    <div className="min-h-screen bg-[#f7f8f5] p-4 md:p-7">
      {/* Heading */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-[#183b32]">
            Holidays
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage holidays and inform students about meal service closures.
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="rounded-lg bg-[#285c49] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#1e4839]"
        >
          + Add Holiday
        </button>
      </div>

      {/* Summary Cards */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { title: "Total Holidays", value: "—" },
          { title: "Upcoming Holidays", value: "—" },
          { title: "Past Holidays", value: "—" },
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

      {/* Holiday List */}
      <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-[#183b32]">
            Holiday Calendar
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Your scheduled holidays will be displayed here.
          </p>
        </div>

        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 px-5 py-14 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#edf3ef] text-2xl">
            📅
          </div>

          <h3 className="font-semibold text-gray-700">
            No holiday records available
          </h3>

          <p className="mt-2 max-w-md text-sm text-gray-500">
            Add a holiday to start managing your meal service calendar.
          </p>

          <button
            onClick={() => setShowForm(true)}
            className="mt-5 rounded-lg bg-[#285c49] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1e4839]"
          >
            Add First Holiday
          </button>
        </div>
      </div>

      {/* Add Holiday Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#183b32]">
                Add Holiday
              </h2>

              <button
                onClick={() => setShowForm(false)}
                className="text-xl text-gray-400 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-600">
                  Holiday Name
                </label>

                <input
                  type="text"
                  required
                  value={holidayName}
                  onChange={(e) => setHolidayName(e.target.value)}
                  placeholder="Enter holiday name"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#285c49]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-600">
                  Holiday Date
                </label>

                <input
                  type="date"
                  required
                  value={holidayDate}
                  onChange={(e) => setHolidayDate(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#285c49]"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-600">
                  Description
                </label>

                <textarea
                  rows="3"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter holiday details (optional)"
                  className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#285c49]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-[#285c49] px-5 py-2 text-sm font-medium text-white hover:bg-[#1e4839]"
                >
                  Save Holiday
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Holidays;