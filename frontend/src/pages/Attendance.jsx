import { useEffect, useState } from "react";
import { getEmployees, getAttendance, markAttendance, getAttendanceSummary } from "../api/api";
import { Spinner, EmptyState, ErrorBanner, SuccessBanner, LoadingRows } from "../components/UI";

function today() {
  return new Date().toISOString().split("T")[0];
}

export default function Attendance() {
  const [employees, setEmployees]     = useState([]);
  const [selectedEmp, setSelectedEmp] = useState("");
  const [records, setRecords]         = useState([]);
  const [summary, setSummary]         = useState(null);
  const [loadingEmps, setLoadingEmps] = useState(true);
  const [loadingRecs, setLoadingRecs] = useState(false);
  const [saving, setSaving]           = useState(false);
  const [error, setError]             = useState("");
  const [success, setSuccess]         = useState("");
  const [formError, setFormError]     = useState("");
  const [form, setForm]               = useState({ date: today(), status: "Present" });
  const [filterDate, setFilterDate]   = useState("");

  useEffect(() => {
    getEmployees()
      .then((r) => setEmployees(r.data))
      .catch(() => setError("Failed to load employees."))
      .finally(() => setLoadingEmps(false));
  }, []);

  const loadRecords = (empId, date = "") => {
    if (!empId) return;
    setLoadingRecs(true);
    Promise.all([getAttendance(empId, date || undefined), getAttendanceSummary(empId)])
      .then(([r, s]) => { setRecords(r.data); setSummary(s.data); })
      .catch(() => setError("Failed to load attendance records."))
      .finally(() => setLoadingRecs(false));
  };

  const handleSelectEmployee = (id) => {
    setSelectedEmp(id);
    setFilterDate("");
    setRecords([]);
    setSummary(null);
    setFormError("");
    setSuccess("");
    if (id) loadRecords(id);
  };

  const handleFilterDate = (d) => {
    setFilterDate(d);
    loadRecords(selectedEmp, d);
  };

  const handleMark = async (e) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      await markAttendance({ employee_id: selectedEmp, ...form });
      const emp = employees.find((e) => e.employee_id === selectedEmp);
      setSuccess(`Attendance marked as ${form.status} for ${emp?.full_name} on ${form.date}.`);
      loadRecords(selectedEmp, filterDate);
    } catch (err) {
      setFormError(err.response?.data?.detail || "Failed to mark attendance.");
    } finally {
      setSaving(false);
    }
  };

  const selectedEmpObj = employees.find((e) => e.employee_id === selectedEmp);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Attendance</h1>
        <p className="text-gray-400 text-sm mt-0.5">Mark and review daily attendance records</p>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError("")} />

      {/* Step 1: Select Employee */}
      <div className="card p-6 space-y-4">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          Step 1 · Select Employee
        </h2>
        {loadingEmps ? (
          <div className="flex items-center gap-2 text-gray-400 text-sm">
            <Spinner size="sm" /> Loading employees…
          </div>
        ) : employees.length === 0 ? (
          <p className="text-gray-400 text-sm">No employees found. Add employees first.</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-52 overflow-y-auto pr-1">
            {employees.map((emp) => (
              <button key={emp.employee_id} onClick={() => handleSelectEmployee(emp.employee_id)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border text-left transition-all duration-150
                  ${selectedEmp === emp.employee_id
                    ? "bg-gray-900 border-gray-900 text-white"
                    : "bg-white border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50"
                  }`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0
                  ${selectedEmp === emp.employee_id ? "bg-white/20 text-white" : "bg-gray-100 text-gray-600"}`}>
                  {emp.full_name.charAt(0).toUpperCase()}
                </div>
                <div className="overflow-hidden">
                  <p className="text-xs font-semibold truncate">{emp.full_name}</p>
                  <p className={`text-xs truncate ${selectedEmp === emp.employee_id ? "text-gray-300" : "text-gray-400"}`}>
                    {emp.department}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {selectedEmp && (
        <>
          {/* Summary cards */}
          {summary && (
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "Total Days Logged", value: summary.total_days,   color: "border-gray-200 bg-white text-gray-900" },
                { label: "Present Days",       value: summary.present_days, color: "border-emerald-200 bg-emerald-50 text-emerald-700" },
                { label: "Absent Days",        value: summary.absent_days,  color: "border-red-200 bg-red-50 text-red-600" },
              ].map((s) => (
                <div key={s.label} className={`rounded-xl border p-4 shadow-sm ${s.color}`}>
                  <p className={`text-2xl font-bold`}>{s.value}</p>
                  <p className="text-gray-500 text-xs mt-1">{s.label}</p>
                </div>
              ))}
            </div>
          )}

          {/* Step 2: Mark Attendance */}
          <div className="card p-6 space-y-4">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
              Step 2 · Mark Attendance for{" "}
              <span className="text-gray-700">{selectedEmpObj?.full_name}</span>
            </h2>

            <SuccessBanner message={success} onDismiss={() => setSuccess("")} />
            <ErrorBanner message={formError} onDismiss={() => setFormError("")} />

            <form onSubmit={handleMark} className="flex flex-wrap items-end gap-4">
              <div>
                <label className="label">Date *</label>
                <input type="date" className="input w-48" value={form.date} max={today()}
                  onChange={(e) => setForm({ ...form, date: e.target.value })} required />
              </div>
              <div>
                <label className="label">Status *</label>
                <div className="flex gap-2">
                  {["Present", "Absent"].map((s) => (
                    <button type="button" key={s} onClick={() => setForm({ ...form, status: s })}
                      className={`px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all duration-150
                        ${form.status === s
                          ? s === "Present"
                            ? "bg-emerald-600 border-emerald-600 text-white"
                            : "bg-red-600 border-red-600 text-white"
                          : "bg-white border-gray-300 text-gray-600 hover:border-gray-400"
                        }`}>
                      {s === "Present" ? "✅" : "❌"} {s}
                    </button>
                  ))}
                </div>
              </div>
              <button type="submit" className="btn-primary flex items-center gap-2" disabled={saving}>
                {saving ? <Spinner size="sm" /> : null}
                Mark Attendance
              </button>
            </form>
          </div>

          {/* Step 3: View Records */}
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50 flex-wrap gap-3">
              <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Attendance Records
              </h2>
              <div className="flex items-center gap-3">
                <label className="text-xs text-gray-400">Filter by date:</label>
                <input type="date" className="input !w-44 !py-1.5" value={filterDate} max={today()}
                  onChange={(e) => handleFilterDate(e.target.value)} />
                {filterDate && (
                  <button className="text-gray-400 hover:text-gray-600 text-sm transition-colors"
                    onClick={() => handleFilterDate("")}>
                    ✕ Clear
                  </button>
                )}
              </div>
            </div>
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Day</th>
                  <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody>
                {loadingRecs ? (
                  <LoadingRows cols={3} rows={4} />
                ) : records.length === 0 ? (
                  <tr>
                    <td colSpan={3}>
                      <EmptyState
                        icon="📅"
                        title={filterDate ? "No records for this date" : "No attendance records yet"}
                        subtitle={filterDate ? "Try a different date" : "Mark attendance above to get started"}
                      />
                    </td>
                  </tr>
                ) : (
                  records.map((rec, i) => {
                    const d = new Date(rec.date + "T00:00:00");
                    return (
                      <tr key={rec.id}
                        className="border-b border-gray-100 hover:bg-gray-50 transition-colors animate-fade-up"
                        style={{ animationDelay: `${i * 30}ms` }}>
                        <td className="px-6 py-4">
                          <span className="font-mono text-sm text-gray-700">{rec.date}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-gray-400">
                            {d.toLocaleDateString("en-US", { weekday: "long" })}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {rec.status === "Present" ? (
                            <span className="badge-present">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                              Present
                            </span>
                          ) : (
                            <span className="badge-absent">
                              <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" />
                              Absent
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {!selectedEmp && !loadingEmps && employees.length > 0 && (
        <div className="card">
          <EmptyState
            icon="👆"
            title="Select an employee above"
            subtitle="Choose an employee to view and mark their attendance"
          />
        </div>
      )}
    </div>
  );
}
