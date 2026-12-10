import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronLeft, ChevronRight, Pencil, Plus, Search, SlidersHorizontal, Trash2, Users,
} from "lucide-react";
import toast from "react-hot-toast";
import ConfirmDialog from "../../../components/feedback/ConfirmDialog";
import { employeeApi } from "../api/employee.api";
import { departmentApi } from "../../departments/api/department.api";
import { formatDate, formatCurrency } from "../../../utils/formatters";

const employmentTypes = ["Full-time", "Part-time", "Contract", "Intern"];

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [meta, setMeta] = useState({ totalEmployees: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [deletingEmployee, setDeletingEmployee] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await employeeApi.list({
        search: search.trim() || undefined,
        department: department || undefined,
        employmentType: employmentType || undefined,
        sortBy,
        order,
        page,
        limit,
      });
      setEmployees(data.employees || []);
      setMeta({
        totalEmployees: data.totalEmployees || 0,
        totalPages: data.totalPages || 0,
      });
    } catch (error) {
      toast.error(error.userMessage || "Unable to load employees");
    } finally {
      setLoading(false);
    }
  }, [search, department, employmentType, sortBy, order, page, limit]);

  useEffect(() => {
    const timer = setTimeout(fetchEmployees, 250);
    return () => clearTimeout(timer);
  }, [fetchEmployees, refreshKey]);

  useEffect(() => {
    departmentApi.list()
      .then(({ data }) => setDepartments((data.departments || []).filter((item) => item.isActive)))
      .catch(() => toast.error("Could not load departments"));
  }, []);

  function updateFilter(setter, value) {
    setter(value);
    setPage(1);
  }

  async function handleDelete() {
    if (!deletingEmployee) return;
    setDeleteLoading(true);
    try {
      await employeeApi.remove(deletingEmployee._id);
      toast.success("Employee moved to inactive records");
      setDeletingEmployee(null);
      setRefreshKey((value) => value + 1);
    } catch (error) {
      toast.error(error.userMessage || "Could not delete employee");
    } finally {
      setDeleteLoading(false);
    }
  }

  const startRecord = meta.totalEmployees === 0 ? 0 : (page - 1) * limit + 1;
  const endRecord = Math.min(page * limit, meta.totalEmployees);

  return (
    <div className="page-stack">
      <section className="page-intro-row">
        <div>
          <span className="eyebrow">PEOPLE DIRECTORY</span>
          <h2 className="section-title">Employees</h2>
          <p className="section-description">A single place for your team’s details and employment records.</p>
        </div>
        <Link to="/employees/new" className="button button-primary"><Plus size={17} /> Add employee</Link>
      </section>

      <section className="content-card directory-card">
        <div className="directory-toolbar">
          <div className="search-box">
            <Search size={18} />
            <input
              value={search}
              onChange={(event) => updateFilter(setSearch, event.target.value)}
              placeholder="Search name, email or employee ID"
              aria-label="Search employees"
            />
            {search && <button className="clear-search" onClick={() => updateFilter(setSearch, "")}>Clear</button>}
          </div>
          <div className="filter-controls">
            <label className="select-wrap">
              <SlidersHorizontal size={15} />
              <select value={department} onChange={(event) => updateFilter(setDepartment, event.target.value)}>
                <option value="">All departments</option>
                {departments.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}
              </select>
            </label>
            <label className="select-wrap">
              <select value={employmentType} onChange={(event) => updateFilter(setEmploymentType, event.target.value)}>
                <option value="">All employment types</option>
                {employmentTypes.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </label>
            <label className="select-wrap">
              <select value={`${sortBy}:${order}`} onChange={(event) => {
                const [field, direction] = event.target.value.split(":");
                setSortBy(field);
                setOrder(direction);
                setPage(1);
              }}>
                <option value="createdAt:desc">Recently added</option>
                <option value="createdAt:asc">Oldest added</option>
                <option value="name:asc">Name A–Z</option>
                <option value="name:desc">Name Z–A</option>
                <option value="joiningDate:desc">Latest joining</option>
                <option value="joiningDate:asc">Earliest joining</option>
              </select>
            </label>
          </div>
        </div>

        <div className="table-summary">
          <span><strong>{meta.totalEmployees}</strong> employee{meta.totalEmployees === 1 ? "" : "s"} found</span>
          {(search || department || employmentType) && (
            <button className="text-button" onClick={() => {
              setSearch(""); setDepartment(""); setEmploymentType(""); setPage(1);
            }}>Clear filters</button>
          )}
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Employee ID</th>
                <th>Department</th>
                <th>Employment</th>
                <th>Joining date</th>
                <th>Salary</th>
                <th className="actions-heading">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" className="table-message">Loading employee records…</td></tr>
              ) : employees.length === 0 ? (
                <tr><td colSpan="7">
                  <div className="empty-state table-empty">
                    <Users size={28} />
                    <strong>No employees found</strong>
                    <span>Try changing your search or filters.</span>
                  </div>
                </td></tr>
              ) : employees.map((employee) => (
                <tr key={employee._id}>
                  <td>
                    <div className="table-person">
                      <div className="avatar avatar-table">{employee.user?.name?.charAt(0)?.toUpperCase() || "E"}</div>
                      <div>
                        <strong>{employee.user?.name || "Unknown"}</strong>
                        <span>{employee.user?.email || "—"}</span>
                      </div>
                    </div>
                  </td>
                  <td><span className="employee-id">{employee.employeeId}</span></td>
                  <td>{employee.department?.name || "—"}</td>
                  <td><span className="type-pill">{employee.employmentType}</span></td>
                  <td>{formatDate(employee.joiningDate)}</td>
                  <td>{formatCurrency(employee.salary)}</td>
                  <td>
                    <div className="row-actions">
                      <Link className="row-action" to={`/employees/${employee._id}/edit`} title="View and edit"><Pencil size={16} /></Link>
                      <button className="row-action row-action-danger" onClick={() => setDeletingEmployee(employee)} title="Soft delete"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pagination-row">
          <span>Showing {startRecord}–{endRecord} of {meta.totalEmployees}</span>
          <div className="pagination-controls">
            <label className="page-size-select">
              Rows
              <select value={limit} onChange={(event) => { setLimit(Number(event.target.value)); setPage(1); }}>
                <option value="10">10</option>
                <option value="20">20</option>
                <option value="50">50</option>
              </select>
            </label>
            <button className="pagination-button" disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)} aria-label="Previous page"><ChevronLeft size={17} /></button>
            <span className="page-indicator">{page} / {Math.max(meta.totalPages, 1)}</span>
            <button className="pagination-button" disabled={page >= meta.totalPages || loading} onClick={() => setPage((value) => value + 1)} aria-label="Next page"><ChevronRight size={17} /></button>
          </div>
        </div>
      </section>
      <ConfirmDialog
        open={Boolean(deletingEmployee)}
        title="Remove this employee?"
        description={deletingEmployee ? `${deletingEmployee.user?.name || deletingEmployee.employeeId} will be moved out of active employee records. Their login access will also be disabled.` : "This employee will be moved out of active records."}
        confirmText="Remove employee"
        loading={deleteLoading}
        onCancel={() => !deleteLoading && setDeletingEmployee(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
