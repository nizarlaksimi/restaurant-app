"use client";


import { useState } from "react";

type StaffMember = {
  id: number;
  name: string;
  role: string;
};

type Department = {
  id: number;
  name: string;
  staff: StaffMember[];
};

type ModalState =
  | { type: "department" }
  | { type: "staff"; departmentId: number }
  | { type: "deleteDepartment"; departmentId: number; departmentName: string }
  | { type: "deleteStaff"; departmentId: number; staffId: number; staffName: string }
  | { type: "editStaff"; departmentId: number; staffId: number; currentName: string; currentRole: string };

export default function StaffPage() {
  const [departments, setDepartments] = useState<Department[]>([
    { id: 1, name: "Kitchen", staff: [] },
  ]);
  const [activeDepartment, setActiveDepartment] = useState(1);
  const [modal, setModal] = useState<ModalState | null>(null);
  const [formName, setFormName] = useState("");
  const [formRole, setFormRole] = useState("");

  const closeModal = () => setModal(null);

  const openDepartmentModal = () => {
    setFormName("");
    setModal({ type: "department" });
  };

  const openStaffModal = (departmentId: number) => {
    setFormName("");
    setFormRole("");
    setModal({ type: "staff", departmentId });
  };

  const openDeleteDepartmentModal = (dept: Department) => {
    setModal({ type: "deleteDepartment", departmentId: dept.id, departmentName: dept.name });
  };

  const openDeleteStaffModal = (departmentId: number, member: StaffMember) => {
    setModal({ type: "deleteStaff", departmentId, staffId: member.id, staffName: member.name });
  };

  const openEditStaffModal = (departmentId: number, member: StaffMember) => {
    setFormName(member.name);
    setFormRole(member.role);
    setModal({ type: "editStaff", departmentId, staffId: member.id, currentName: member.name, currentRole: member.role });
  };

  const handleSubmit = () => {
    if (!modal) return;

    if (modal.type === "department") {
      if (!formName.trim()) return;
      const newId = Date.now();
      setDepartments((prev) => [
        ...prev,
        { id: newId, name: formName.trim(), staff: [] },
      ]);
      setActiveDepartment(newId);
    }

    if (modal.type === "staff") {
      if (!formName.trim()) return;
      setDepartments((prev) =>
        prev.map((dept) =>
          dept.id === modal.departmentId
            ? {
                ...dept,
                staff: [
                  ...dept.staff,
                  { id: Date.now(), name: formName.trim(), role: formRole.trim() },
                ],
              }
            : dept
        )
      );
    }

    if (modal.type === "editStaff") {
      if (!formName.trim()) return;
      setDepartments((prev) =>
        prev.map((dept) =>
          dept.id === modal.departmentId
            ? {
                ...dept,
                staff: dept.staff.map((m) =>
                  m.id === modal.staffId
                    ? { ...m, name: formName.trim(), role: formRole.trim() }
                    : m
                ),
              }
            : dept
        )
      );
    }

    closeModal();
  };

  const confirmDeleteDepartment = () => {
    if (!modal || modal.type !== "deleteDepartment") return;
    const remaining = departments.filter((d) => d.id !== modal.departmentId);
    setDepartments(remaining);
    if (activeDepartment === modal.departmentId) {
      setActiveDepartment(remaining[0]?.id ?? -1);
    }
    closeModal();
  };

  const confirmDeleteStaff = () => {
    if (!modal || modal.type !== "deleteStaff") return;
    setDepartments((prev) =>
      prev.map((dept) =>
        dept.id === modal.departmentId
          ? { ...dept, staff: dept.staff.filter((m) => m.id !== modal.staffId) }
          : dept
      )
    );
    closeModal();
  };

  const current = departments.find((d) => d.id === activeDepartment) || departments[0];

  // Initials avatar
  const initials = (name: string) =>
    name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="text-white">

      {/* DEPARTMENT BAR */}
      <div className="flex gap-2 mb-6 items-center flex-wrap">
        {departments.map((dept) => (
          <div
            key={dept.id}
            className={`
              group flex items-center gap-1.5
              px-4 py-2 rounded-xl border transition-all duration-300
              hover:scale-105 active:scale-95 backdrop-blur-xl cursor-pointer select-none
              ${activeDepartment === dept.id
                ? "bg-white text-black border-white"
                : "bg-white/5 border-white/10 hover:bg-white/10 text-white"}
            `}
            onClick={() => setActiveDepartment(dept.id)}
          >
            <span>{dept.name}</span>
            {departments.length > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); openDeleteDepartmentModal(dept); }}
                className={`
                  w-4 h-4 rounded-full flex items-center justify-center
                  text-[10px] leading-none opacity-0 group-hover:opacity-100
                  transition-all duration-200
                  ${activeDepartment === dept.id
                    ? "text-black/40 hover:text-black hover:bg-black/10"
                    : "text-zinc-500 hover:text-red-400 hover:bg-red-400/10"}
                `}
              >
                ✕
              </button>
            )}
          </div>
        ))}

        <button
          onClick={openDepartmentModal}
          className="px-4 py-2 rounded-xl bg-white/10 border border-white/10
            backdrop-blur-xl transition-all duration-300
            hover:scale-110 active:scale-95 hover:bg-white/20"
        >
          +
        </button>
      </div>

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{current?.name}</h1>
        <button
          onClick={() => current && openStaffModal(current.id)}
          className="bg-white text-black px-4 py-2 rounded-xl font-semibold
            transition-all duration-300 hover:scale-105 active:scale-95"
        >
          + Add Staff
        </button>
      </div>

      {/* STAFF GRID */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {current?.staff.length === 0 && (
          <div className="col-span-full text-center py-16 text-zinc-600 text-sm border border-white/5 rounded-2xl">
            No staff yet — click <span className="text-zinc-400 font-medium">+ Add Staff</span> to get started
          </div>
        )}

        {current?.staff.map((member) => (
          <div
            key={member.id}
            className="bg-white/5 border border-white/10 backdrop-blur-xl
              rounded-2xl p-4 transition-all duration-300
              hover:scale-[1.03] hover:bg-white/10
              flex flex-col items-center gap-3"
          >
            {/* Avatar */}
            <div className="w-16 h-16 rounded-full bg-white/10 border border-white/10 flex items-center justify-center text-xl font-semibold tracking-wide">
              {initials(member.name)}
            </div>

            {/* Info */}
            <div className="text-center">
              <p className="font-semibold">{member.name}</p>
              {member.role && (
                <p className="text-zinc-400 text-sm mt-0.5">{member.role}</p>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-2 w-full">
              <button
                onClick={() => openEditStaffModal(current.id, member)}
                className="flex-1 py-1 rounded-lg text-sm bg-white/10 border border-white/10
                  hover:bg-white/20 transition-all duration-200 active:scale-95"
              >
                Edit
              </button>
              <button
                onClick={() => openDeleteStaffModal(current.id, member)}
                className="flex-1 py-1 rounded-lg text-sm bg-red-500/20 text-red-400
                  hover:bg-red-500/30 transition-all duration-200 active:scale-95"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL */}
      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            className="bg-zinc-900 border border-white/10 rounded-2xl p-6 w-80 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >

            {/* DELETE DEPARTMENT */}
            {modal.type === "deleteDepartment" && (
              <>
                <div>
                  <h2 className="text-lg font-bold mb-1">Remove Department</h2>
                  <p className="text-zinc-400 text-sm leading-relaxed">
                    Delete{" "}
                    <span className="text-white font-medium">{modal.departmentName}</span>{" "}
                    and all its staff? This can't be undone.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={closeModal} className="flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all active:scale-95">Cancel</button>
                  <button onClick={confirmDeleteDepartment} className="flex-1 py-2 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all active:scale-95">Delete</button>
                </div>
              </>
            )}

            {/* DELETE STAFF */}
            {modal.type === "deleteStaff" && (
              <>
                <div>
                  <h2 className="text-lg font-bold mb-1">Remove Staff</h2>
                  <p className="text-zinc-400 text-sm leading-relaxed">
                    Remove{" "}
                    <span className="text-white font-medium">{modal.staffName}</span>{" "}
                    from this department?
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={closeModal} className="flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all active:scale-95">Cancel</button>
                  <button onClick={confirmDeleteStaff} className="flex-1 py-2 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all active:scale-95">Remove</button>
                </div>
              </>
            )}

            {/* ADD DEPARTMENT */}
            {modal.type === "department" && (
              <>
                <h2 className="text-lg font-bold">New Department</h2>
                <input
                  autoFocus
                  type="text"
                  placeholder="e.g. Kitchen"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-2
                    text-white placeholder-zinc-500 outline-none focus:border-white/30"
                />
                <div className="flex gap-2">
                  <button onClick={closeModal} className="flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all active:scale-95">Cancel</button>
                  <button onClick={handleSubmit} className="flex-1 py-2 rounded-xl bg-white text-black font-semibold hover:bg-zinc-200 transition-all active:scale-95">Add</button>
                </div>
              </>
            )}

            {/* ADD / EDIT STAFF */}
            {(modal.type === "staff" || modal.type === "editStaff") && (
              <>
                <h2 className="text-lg font-bold">
                  {modal.type === "staff" ? "New Staff Member" : "Edit Staff Member"}
                </h2>
                <input
                  autoFocus
                  type="text"
                  placeholder="Full name"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-2
                    text-white placeholder-zinc-500 outline-none focus:border-white/30"
                />
                <input
                  type="text"
                  placeholder="Role (optional)"
                  value={formRole}
                  onChange={(e) => setFormRole(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                  className="bg-white/5 border border-white/10 rounded-xl px-4 py-2
                    text-white placeholder-zinc-500 outline-none focus:border-white/30"
                />
                <div className="flex gap-2">
                  <button onClick={closeModal} className="flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/20 transition-all active:scale-95">Cancel</button>
                  <button onClick={handleSubmit} className="flex-1 py-2 rounded-xl bg-white text-black font-semibold hover:bg-zinc-200 transition-all active:scale-95">
                    {modal.type === "staff" ? "Add" : "Save"}
                  </button>
                </div>
              </>
            )}

          </div>
        </div>
      )}
    </div>
  );
}