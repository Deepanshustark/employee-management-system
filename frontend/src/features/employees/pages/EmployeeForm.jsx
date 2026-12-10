import { useEffect, useState } from "react";
import { ArrowLeft, Save, UserRound } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { employeeApi } from "../api/employee.api";
import { departmentApi } from "../../departments/api/department.api";

const initialForm = {
  name: "", email: "", password: "", department: "", designation: "", phone: "",
  address: "", dateOfBirth: "", joiningDate: new Date().toISOString().slice(0, 10),
  employmentType: "Full-time", salary: "",
};

export default function EmployeeForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(editing);
  const {
    register, handleSubmit, reset, setError, formState: { errors, isSubmitting },
  } = useForm({ defaultValues: initialForm });

  useEffect(() => {
    let active = true;
    departmentApi.list()
      .then(({ data }) => active && setDepartments((data.departments || []).filter((item) => item.isActive)))
      .catch(() => toast.error("Could not load departments"));

    if (!editing) return () => { active = false; };

    employeeApi.getById(id)
      .then(({ data }) => {
        if (!active) return;
        const employee = data.employee;
        reset({
          name: employee.user?.name || "",
          email: employee.user?.email || "",
          password: "",
          department: employee.department?._id || "",
          designation: employee.designation || "",
          phone: employee.phone || "",
          address: employee.address || "",
          dateOfBirth: employee.dateOfBirth ? new Date(employee.dateOfBirth).toISOString().slice(0, 10) : "",
          joiningDate: employee.joiningDate ? new Date(employee.joiningDate).toISOString().slice(0, 10) : "",
          employmentType: employee.employmentType || "Full-time",
          salary: employee.salary ?? "",
        });
      })
      .catch((error) => toast.error(error.userMessage || "Could not load employee"))
      .finally(() => active && setLoading(false));

    return () => { active = false; };
  }, [editing, id, reset]);

  async function onSubmit(values) {
    const payload = {
      ...values,
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      salary: Number(values.salary),
      dateOfBirth: values.dateOfBirth || undefined,
      address: values.address || "",
    };
    if (editing) delete payload.password;

    try {
      if (editing) {
        await employeeApi.update(id, payload);
        toast.success("Employee details updated");
      } else {
        await employeeApi.create(payload);
        toast.success("Employee added to the team");
      }
      navigate("/employees");
    } catch (error) {
      setError("root.server", { message: error.userMessage || "Could not save employee" });
    }
  }

  if (loading) return <div className="content-card table-loading">Loading employee details…</div>;

  return (
    <div className="page-stack form-page">
      <div className="page-intro-row">
        <div>
          <Link to="/employees" className="back-link"><ArrowLeft size={16} /> Back to employees</Link>
          <span className="eyebrow">{editing ? "EMPLOYEE RECORD" : "TEAM SETUP"}</span>
          <h2 className="section-title">{editing ? "Edit employee" : "Add an employee"}</h2>
          <p className="section-description">{editing ? "Keep this employee’s information accurate and up to date." : "Add the personal and employment details for a new team member."}</p>
        </div>
      </div>

      <form className="content-card employee-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="form-section-heading">
          <div className="form-section-icon"><UserRound size={19} /></div>
          <div><h3>Personal information</h3><p>Basic details used for the employee account.</p></div>
        </div>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="name">Full name <span>*</span></label>
            <input id="name" placeholder="e.g. Aditi Sharma" {...register("name", { required: "Full name is required", minLength: { value: 2, message: "Name must contain at least 2 characters" }, validate: (value) => Boolean(value.trim()) || "Name is required" })} />
            {errors.name && <small className="field-error">{errors.name.message}</small>}
          </div>
          <div className="form-field">
            <label htmlFor="email">Work email <span>*</span></label>
            <input id="email" type="email" placeholder="name@company.com" {...register("email", { required: "Email is required", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email address" } })} />
            {errors.email && <small className="field-error">{errors.email.message}</small>}
          </div>
          {!editing && <div className="form-field">
            <label htmlFor="password">Temporary password <span>*</span></label>
            <input id="password" type="password" placeholder="At least 8 characters" autoComplete="new-password" {...register("password", { required: "Temporary password is required", minLength: { value: 8, message: "Password must be at least 8 characters" } })} />
            <small>Share this securely with the employee.</small>
            {errors.password && <small className="field-error">{errors.password.message}</small>}
          </div>}
          <div className="form-field">
            <label htmlFor="phone">Phone number <span>*</span></label>
            <input id="phone" placeholder="+91 98765 43210" {...register("phone", { required: "Phone number is required", minLength: { value: 7, message: "Enter a valid phone number" } })} />
            {errors.phone && <small className="field-error">{errors.phone.message}</small>}
          </div>
          <div className="form-field">
            <label htmlFor="dateOfBirth">Date of birth</label>
            <input id="dateOfBirth" type="date" {...register("dateOfBirth")} />
          </div>
          <div className="form-field form-field-wide">
            <label htmlFor="address">Address</label>
            <textarea id="address" rows="2" placeholder="Street, city, state" {...register("address")} />
          </div>
        </div>

        <div className="form-divider" />
        <div className="form-section-heading">
          <div className="form-section-icon form-section-icon-warm"><Save size={18} /></div>
          <div><h3>Employment details</h3><p>Role, department and compensation information.</p></div>
        </div>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="department">Department <span>*</span></label>
            <select id="department" {...register("department", { required: "Please select a department" })}>
              <option value="">Select department</option>
              {departments.map((department) => <option key={department._id} value={department._id}>{department.name}</option>)}
            </select>
            {errors.department && <small className="field-error">{errors.department.message}</small>}
          </div>
          <div className="form-field">
            <label htmlFor="designation">Designation <span>*</span></label>
            <input id="designation" placeholder="e.g. Product Designer" {...register("designation", { required: "Designation is required", minLength: { value: 2, message: "Enter a valid designation" } })} />
            {errors.designation && <small className="field-error">{errors.designation.message}</small>}
          </div>
          <div className="form-field">
            <label htmlFor="joiningDate">Joining date <span>*</span></label>
            <input id="joiningDate" type="date" {...register("joiningDate", { required: "Joining date is required" })} />
            {errors.joiningDate && <small className="field-error">{errors.joiningDate.message}</small>}
          </div>
          <div className="form-field">
            <label htmlFor="employmentType">Employment type</label>
            <select id="employmentType" {...register("employmentType")}>
              <option>Full-time</option><option>Part-time</option><option>Contract</option><option>Intern</option>
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="salary">Monthly salary (₹) <span>*</span></label>
            <input id="salary" type="number" min="0" step="1" placeholder="e.g. 45000" {...register("salary", { required: "Salary is required", valueAsNumber: true, min: { value: 0, message: "Salary cannot be negative" }, validate: (value) => Number.isFinite(value) || "Enter a valid salary" })} />
            {errors.salary && <small className="field-error">{errors.salary.message}</small>}
          </div>
        </div>

        {errors.root?.server && <p className="form-error form-server-error">{errors.root.server.message}</p>}
        <div className="form-actions">
          <Link to="/employees" className="button button-secondary">Cancel</Link>
          <button className="button button-primary" type="submit" disabled={isSubmitting}>
            <Save size={16} /> {isSubmitting ? "Saving…" : editing ? "Save changes" : "Create employee"}
          </button>
        </div>
      </form>
    </div>
  );
}
