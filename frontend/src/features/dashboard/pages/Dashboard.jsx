import { useEffect, useState } from "react";
import { ArrowUpRight, BriefcaseBusiness, Building2, Users, UserRoundPlus, CalendarDays, Mail, Phone, MapPin, BadgeCheck } from "lucide-react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import useAuth from "../../auth/hooks/useAuth";
import { employeeApi } from "../../employees/api/employee.api";
import { departmentApi } from "../../departments/api/department.api";
import { formatDate } from "../../../utils/formatters";

function StatCard({ label, value, note, icon: Icon, tone }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={20} strokeWidth={1.8} /></div>
      <div className="stat-card-bottom">
        <p>{label}</p>
        <strong>{value}</strong>
        <span>{note}</span>
      </div>
    </article>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [employeeTotal, setEmployeeTotal] = useState(0);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [myProfile, setMyProfile] = useState(null);

  useEffect(() => {
    if (user?.role !== "Admin") {
      let active = true;
      employeeApi.getMyProfile()
        .then(({ data }) => active && setMyProfile(data.employee))
        .catch((error) => toast.error(error.userMessage || "Could not load your overview"))
        .finally(() => active && setLoading(false));
      return () => { active = false; };
    }
    let active = true;

    Promise.all([
      employeeApi.list({ page: 1, limit: 6, sortBy: "createdAt", order: "desc" }),
      departmentApi.list(),
    ])
      .then(([employeeResponse, departmentResponse]) => {
        if (!active) return;
        setEmployees(employeeResponse.data.employees || []);
        setEmployeeTotal(employeeResponse.data.totalEmployees || 0);
        setDepartments(departmentResponse.data.departments || []);
      })
      .catch((error) => toast.error(error.userMessage || "Could not load dashboard data"))
      .finally(() => active && setLoading(false));

    return () => { active = false; };
  }, [user?.role]);

  if (user?.role !== "Admin") {
    const employeeName = myProfile?.user?.name || user?.name || "there";
    const joined = myProfile?.joiningDate ? new Date(myProfile.joiningDate) : null;
    const tenureMonths = joined && !Number.isNaN(joined.getTime())
      ? Math.max(0, (new Date().getFullYear() - joined.getFullYear()) * 12 + new Date().getMonth() - joined.getMonth())
      : null;
    const tenureLabel = tenureMonths === null ? "Not available" : tenureMonths < 12 ? `${tenureMonths} month${tenureMonths === 1 ? "" : "s"}` : `${Math.floor(tenureMonths / 12)} yr${Math.floor(tenureMonths / 12) === 1 ? "" : "s"} ${tenureMonths % 12} mo`;

    return (
      <div className="page-stack">
        <section className="welcome-panel employee-welcome">
          <div className="welcome-copy">
            <span className="eyebrow eyebrow-light">YOUR WORKSPACE</span>
            <h2>Good to see you, {employeeName.split(" ")[0]}.</h2>
            <p>Here’s a quick look at your role, team and employment details. Your information is available whenever you need it.</p>
            <Link className="button button-light" to="/profile">View full profile <ArrowUpRight size={16} /></Link>
          </div>
          <div className="welcome-illustration"><Users size={76} strokeWidth={1} /></div>
        </section>

        {loading ? <div className="content-card table-loading">Loading your workspace…</div> : myProfile ? <>
          <div className="stats-grid employee-stats-grid">
            <StatCard label="Employee ID" value={myProfile.employeeId || "—"} note="Your company identifier" icon={BadgeCheck} tone="tone-sage" />
            <StatCard label="Department" value={myProfile.department?.name || "—"} note={myProfile.designation || "Your team"} icon={Building2} tone="tone-sand" />
            <StatCard label="Time with the team" value={tenureLabel} note={joined ? `Since ${formatDate(myProfile.joiningDate)}` : "Joining date unavailable"} icon={CalendarDays} tone="tone-blue" />
          </div>

          <section className="content-card employee-overview-card">
            <div className="card-heading">
              <div><span className="eyebrow">AT A GLANCE</span><h2>Your work information</h2></div>
              <Link to="/profile" className="text-link">Full profile <ArrowUpRight size={15} /></Link>
            </div>
            <div className="employee-overview-details">
              <div className="profile-detail"><div className="profile-detail-icon"><BriefcaseBusiness size={17} /></div><div><span>Designation</span><strong>{myProfile.designation || "Not provided"}</strong></div></div>
              <div className="profile-detail"><div className="profile-detail-icon"><Building2 size={17} /></div><div><span>Department</span><strong>{myProfile.department?.name || "Not assigned"}</strong></div></div>
              <div className="profile-detail"><div className="profile-detail-icon"><Mail size={17} /></div><div><span>Work email</span><strong>{myProfile.user?.email || user?.email || "Not provided"}</strong></div></div>
              <div className="profile-detail"><div className="profile-detail-icon"><Phone size={17} /></div><div><span>Phone</span><strong>{myProfile.phone || "Not provided"}</strong></div></div>
              <div className="profile-detail"><div className="profile-detail-icon"><CalendarDays size={17} /></div><div><span>Joining date</span><strong>{formatDate(myProfile.joiningDate)}</strong></div></div>
              <div className="profile-detail"><div className="profile-detail-icon"><MapPin size={17} /></div><div><span>Employment type</span><strong>{myProfile.employmentType || "Not provided"}</strong></div></div>
            </div>
          </section>
        </> : (
          <section className="content-card empty-state employee-profile-empty">
            <Users size={28} /><strong>Your employee profile is not available</strong>
            <span>Please contact your administrator to link an employee record to your account.</span>
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="page-stack">
      <section className="welcome-panel">
        <div className="welcome-copy">
          <span className="eyebrow eyebrow-light">YOUR PEOPLE AT A GLANCE</span>
          <h2>Good morning, {user?.name?.split(" ")[0]}.</h2>
          <p>Here’s what’s happening across your team. Keep your people records tidy and your day moving.</p>
          <Link className="button button-light" to="/employees/new"> <UserRoundPlus size={16} /> Add an employee</Link>
        </div>
        <div className="welcome-aside">
          <span className="welcome-aside-label">TEAM OVERVIEW</span>
          <strong>{employeeTotal.toLocaleString("en-IN")}</strong>
          <span>people in your records</span>
          <div className="welcome-rule" />
          <span className="welcome-small">A clear picture starts with good records.</span>
        </div>
      </section>

      <div className="section-heading-row">
        <div>
          <span className="eyebrow">OVERVIEW</span>
          <h2 className="section-title">Your organisation</h2>
        </div>
        <span className="muted-small">Updated just now</span>
      </div>

      <div className="stats-grid">
        <StatCard label="Total employees" value={loading ? "—" : employeeTotal} note="Active employee records" icon={Users} tone="tone-sage" />
        <StatCard label="Departments" value={loading ? "—" : departments.length} note="Across your organisation" icon={Building2} tone="tone-sand" />
        <StatCard label="Full-time team" value={loading ? "—" : employees.filter((item) => item.employmentType === "Full-time").length} note="Among latest records" icon={BriefcaseBusiness} tone="tone-blue" />
      </div>

      <section className="content-card">
        <div className="card-heading">
          <div>
            <span className="eyebrow">RECENT RECORDS</span>
            <h2>Recently added employees</h2>
          </div>
          <Link to="/employees" className="text-link">View all <ArrowUpRight size={15} /></Link>
        </div>

        {loading ? (
          <div className="table-loading">Loading employee records…</div>
        ) : employees.length === 0 ? (
          <div className="empty-state compact-empty">
            <Users size={26} />
            <strong>No employee records yet</strong>
            <span>Add your first employee to get started.</span>
            <Link className="button button-primary button-small" to="/employees/new">Add employee</Link>
          </div>
        ) : (
          <div className="recent-list">
            {employees.slice(0, 5).map((employee) => (
              <div className="recent-row" key={employee._id}>
                <div className="avatar avatar-table">{employee.user?.name?.charAt(0)?.toUpperCase() || "E"}</div>
                <div className="recent-person">
                  <strong>{employee.user?.name || "Unknown employee"}</strong>
                  <span>{employee.designation || "—"} · {employee.department?.name || "No department"}</span>
                </div>
                <span className="employee-id">{employee.employeeId}</span>
                <span className="recent-date">{formatDate(employee.joiningDate)}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
