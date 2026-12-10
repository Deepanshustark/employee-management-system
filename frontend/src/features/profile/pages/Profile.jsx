import { useEffect, useState } from "react";
import { BriefcaseBusiness, CalendarDays, Mail, MapPin, Phone, UserRound } from "lucide-react";
import toast from "react-hot-toast";
import { employeeApi } from "../../employees/api/employee.api";
import { formatDate, formatCurrency } from "../../../utils/formatters";
import useAuth from "../../auth/hooks/useAuth";

function Detail({ icon: Icon, label, value }) {
  return (
    <div className="profile-detail">
      <div className="profile-detail-icon"><Icon size={17} /></div>
      <div><span>{label}</span><strong>{value || "Not provided"}</strong></div>
    </div>
  );
}

export default function Profile() {
  const { user } = useAuth();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    employeeApi.getMyProfile()
      .then(({ data }) => setEmployee(data.employee))
      .catch((error) => toast.error(error.userMessage || "Could not load your profile"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="content-card table-loading">Loading your profile…</div>;
  if (!employee) return <div className="content-card empty-state"><UserRound size={28} /><strong>Profile not available</strong><span>Please contact your administrator.</span></div>;

  return (
    <div className="page-stack">
      <section className="profile-hero">
        <div className="avatar profile-avatar">{user?.name?.charAt(0)?.toUpperCase() || "U"}</div>
        <div className="profile-hero-copy">
          <span className="eyebrow eyebrow-light">EMPLOYEE PROFILE</span>
          <h2>{employee.user?.name}</h2>
          <p>{employee.designation} · {employee.department?.name}</p>
        </div>
        <div className="profile-id-block"><span>EMPLOYEE ID</span><strong>{employee.employeeId}</strong></div>
      </section>

      <div className="profile-columns">
        <section className="content-card profile-section">
          <div className="card-heading"><div><span className="eyebrow">PERSONAL DETAILS</span><h2>About you</h2></div></div>
          <div className="profile-details-grid">
            <Detail icon={Mail} label="Email address" value={employee.user?.email} />
            <Detail icon={Phone} label="Phone number" value={employee.phone} />
            <Detail icon={MapPin} label="Address" value={employee.address} />
            <Detail icon={CalendarDays} label="Date of birth" value={formatDate(employee.dateOfBirth)} />
          </div>
        </section>

        <section className="content-card profile-section">
          <div className="card-heading"><div><span className="eyebrow">WORK INFORMATION</span><h2>Your role</h2></div></div>
          <div className="profile-details-grid profile-details-single">
            <Detail icon={BriefcaseBusiness} label="Department" value={employee.department?.name} />
            <Detail icon={UserRound} label="Designation" value={employee.designation} />
            <Detail icon={CalendarDays} label="Joining date" value={formatDate(employee.joiningDate)} />
            <Detail icon={BriefcaseBusiness} label="Employment type" value={employee.employmentType} />
            <Detail icon={CalendarDays} label="Monthly salary" value={formatCurrency(employee.salary)} />
          </div>
        </section>
      </div>
    </div>
  );
}
