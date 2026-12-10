import { useCallback, useEffect, useState } from "react";
import { Building2, Plus, Trash2, X, Users, ToggleLeft, ToggleRight } from "lucide-react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { departmentApi } from "../api/department.api";
import ConfirmDialog from "../../../components/feedback/ConfirmDialog";

export default function Departments() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [deletingDepartment, setDeletingDepartment] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState("");
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { name: "", description: "" },
  });

  const loadDepartments = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await departmentApi.list();
      setDepartments(data.departments || []);
    } catch (error) {
      toast.error(error.userMessage || "Could not load departments");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadDepartments(); }, [loadDepartments]);

  async function handleCreate(values) {
    try {
      await departmentApi.create({ name: values.name.trim(), description: values.description.trim() });
      toast.success("Department created");
      reset();
      setModalOpen(false);
      loadDepartments();
    } catch (error) {
      setError("root.server", { message: error.userMessage || "Could not create department" });
    }
  }

  async function handleDelete() {
    if (!deletingDepartment) return;
    setDeleteLoading(true);
    try {
      await departmentApi.remove(deletingDepartment._id);
      toast.success("Department deleted");
      setDeletingDepartment(null);
      loadDepartments();
    } catch (error) {
      toast.error(error.userMessage || "Could not delete department. It may still have employees assigned.");
    } finally {
      setDeleteLoading(false);
    }
  }

  async function handleToggleStatus(department) {
    setStatusUpdating(department._id);
    try {
      const nextStatus = !department.isActive;
      const { data } = await departmentApi.update(department._id, { isActive: nextStatus });
      setDepartments((current) => current.map((item) => item._id === department._id ? data.department : item));
      toast.success(`${department.name} marked ${nextStatus ? "active" : "inactive"}`);
    } catch (error) {
      toast.error(error.userMessage || "Could not update department status");
    } finally {
      setStatusUpdating("");
    }
  }

  return (
    <div className="page-stack">
      <div className="page-intro-row">
        <div>
          <span className="eyebrow">ORGANISATION STRUCTURE</span>
          <h2 className="section-title">Departments</h2>
          <p className="section-description">Group people by the teams and functions they work with.</p>
        </div>
        <button className="button button-primary" onClick={() => { reset(); setModalOpen(true); }}><Plus size={17} /> Add department</button>
      </div>

      {loading ? <div className="content-card table-loading">Loading departments…</div> : departments.length === 0 ? (
        <div className="content-card empty-state departments-empty">
          <Building2 size={30} />
          <strong>No departments created yet</strong>
          <span>Create your first department to organise employee records.</span>
          <button className="button button-primary button-small" onClick={() => setModalOpen(true)}>Add department</button>
        </div>
      ) : (
        <div className="department-grid">
          {departments.map((department, index) => (
            <article className="department-card" key={department._id}>
              <div className={`department-card-icon department-icon-${index % 4}`}><Building2 size={20} /></div>
              <div className="department-card-top">
                <span className={`status-pill ${department.isActive ? "status-active" : "status-inactive"}`}>
                  {department.isActive ? "Active" : "Inactive"}
                </span>
              </div>
              <h3>{department.name}</h3>
              <p>{department.description || "No description has been added."}</p>
              <div className="department-card-footer"><Users size={15} /><span>Department record</span></div>
              <div className="department-card-actions">
                <button type="button" className="department-status-button" onClick={() => handleToggleStatus(department)} disabled={statusUpdating === department._id}>
                  {department.isActive ? <ToggleRight size={19} /> : <ToggleLeft size={19} />}
                  {statusUpdating === department._id ? "Updating…" : department.isActive ? "Set inactive" : "Set active"}
                </button>
                <button type="button" className="row-action row-action-danger" onClick={() => setDeletingDepartment(department)} title="Delete department" aria-label={`Delete ${department.name}`}><Trash2 size={16} /></button>
              </div>
            </article>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setModalOpen(false)}>
          <form className="modal-card" onSubmit={handleSubmit(handleCreate)} noValidate>
            <div className="modal-heading">
              <div><span className="eyebrow">NEW TEAM</span><h3>Add department</h3></div>
              <button type="button" className="icon-button" onClick={() => setModalOpen(false)} aria-label="Close"><X size={19} /></button>
            </div>
            <div className="form-field">
              <label htmlFor="department-name">Department name <span>*</span></label>
              <input id="department-name" placeholder="e.g. Design" {...register("name", { required: "Department name is required", minLength: { value: 2, message: "Name must contain at least 2 characters" }, validate: (value) => Boolean(value.trim()) || "Department name is required" })} />
              {errors.name && <small className="field-error">{errors.name.message}</small>}
            </div>
            <div className="form-field">
              <label htmlFor="department-description">Description</label>
              <textarea id="department-description" rows="3" placeholder="What does this team look after?" {...register("description", { maxLength: { value: 300, message: "Description cannot exceed 300 characters" } })} />
              {errors.description && <small className="field-error">{errors.description.message}</small>}
            </div>
            {errors.root?.server && <p className="form-error">{errors.root.server.message}</p>}
            <div className="modal-actions">
              <button type="button" className="button button-secondary" onClick={() => setModalOpen(false)}>Cancel</button>
              <button type="submit" className="button button-primary" disabled={isSubmitting}>{isSubmitting ? "Creating…" : "Create department"}</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deletingDepartment)}
        title="Delete this department?"
        description={deletingDepartment ? `Are you sure you want to delete ${deletingDepartment.name}? Departments with active employees assigned cannot be deleted.` : "This action cannot be undone."}
        confirmText="Delete department"
        loading={deleteLoading}
        onCancel={() => !deleteLoading && setDeletingDepartment(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
