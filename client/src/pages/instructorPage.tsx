import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  BookOpen,
  MapPin,
  Plus,
  Search,
  Pencil,
  Trash2,
  Loader2,
  AlertCircle,
  RefreshCw,
  ChevronDown,
} from "lucide-react";

import { Instructor, InstructorInput } from "../types/instructor";

import {
  getInstructors,
  createInstructor,
  updateInstructor,
  deleteInstructor,
  getErrorMessage,
} from "../services/api";

import { SUBJECTS, DAYS } from "../constants/instructors";
import InstructorForm from "../components/InstructorForm";

const avatarColors = [
  "from-indigo-500 to-violet-500",
  "from-sky-500 to-indigo-500",
  "from-emerald-500 to-teal-500",
  "from-rose-500 to-orange-400",
  "from-fuchsia-500 to-purple-500",
  "from-amber-500 to-orange-500",
];

function avatarColor(name: string): string {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) % 997;
  return avatarColors[hash % avatarColors.length];
}

function initialsOf(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("");
}

const MAX_VISIBLE_SUBJECTS = 3;

export default function InstructorsPage() {
  const [instructors, setInstructors] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [subjectFilter, setSubjectFilter] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [selected, setSelected] = useState<Instructor>();
  const [deleting, setDeleting] = useState<string | null>(null);

  const loadInstructors = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getInstructors();
      setInstructors(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadInstructors();
  }, [loadInstructors]);

  const filteredInstructors = useMemo(() => {
    const query = search.trim().toLowerCase();

    return instructors.filter((instructor) => {
      const searchable = [
        instructor.name,
        instructor.email,
        instructor.city,
        instructor.zipCode,
        instructor.id,
        ...instructor.subjects,
      ]
        .join(" ")
        .toLowerCase();

      return (
        searchable.includes(query) &&
        (!subjectFilter || instructor.subjects.includes(subjectFilter))
      );
    });
  }, [instructors, search, subjectFilter]);

  const subjectCount = new Set(
    instructors.flatMap((instructor) => instructor.subjects)
  ).size;

  const cityCount = new Set(
    instructors.map((instructor) => instructor.city.trim().toLowerCase())
  ).size;

  const handleSave = async (data: InstructorInput) => {
    const saved = selected
      ? await updateInstructor(selected.id, data)
      : await createInstructor(data);

    setInstructors((previous) =>
      selected
        ? previous.map((item) => (item.id === saved.id ? saved : item))
        : [...previous, saved]
    );

    setFormOpen(false);
    setSelected(undefined);
  };

  const handleDelete = async (instructor: Instructor) => {
    const confirmed = window.confirm(
      `Delete ${instructor.name}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeleting(instructor.id);
      setError("");

      await deleteInstructor(instructor.id);

      setInstructors((previous) =>
        previous.filter((item) => item.id !== instructor.id)
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeleting(null);
    }
  };

  const openCreateForm = () => {
    setSelected(undefined);
    setFormOpen(true);
  };

  const openEditForm = (instructor: Instructor) => {
    setSelected(instructor);
    setFormOpen(true);
  };

  const stats = [
    {
      label: "Total instructors",
      value: instructors.length,
      icon: Users,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Subjects offered",
      value: subjectCount,
      icon: BookOpen,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Cities covered",
      value: cityCount,
      icon: MapPin,
      color: "bg-sky-50 text-sky-600",
    },
  ];

  const hasFilters = search.trim() !== "" || subjectFilter !== "";

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Instructor directory
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Manage instructor profiles, subjects, grade ranges and weekly
            availability.
          </p>
        </div>

        {!formOpen && (
          <button
            onClick={openCreateForm}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200"
          >
            <Plus size={18} />
            Add instructor
          </button>
        )}
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className={`rounded-xl p-3 ${stat.color}`}>
                <Icon size={22} />
              </div>

              <div>
                <p className="text-sm text-slate-500">{stat.label}</p>
                <p className="mt-0.5 text-3xl font-bold tracking-tight text-slate-900">
                  {loading && !instructors.length ? "—" : stat.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {formOpen && (
        <InstructorForm
          key={selected?.id || "new"}
          instructor={selected}
          onSave={handleSave}
          onCancel={() => {
            setFormOpen(false);
            setSelected(undefined);
          }}
        />
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <div className="flex items-center gap-2">
            <AlertCircle size={18} />
            {error}
          </div>

          <button
            onClick={loadInstructors}
            className="flex items-center gap-2 rounded-lg px-3 py-1.5 font-medium transition hover:bg-red-100"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      )}

      {/* Directory */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap gap-3 border-b border-slate-200 bg-slate-50/60 p-5">
          <div className="relative min-w-[220px] flex-1">
            <Search
              size={18}
              className="pointer-events-none absolute left-3.5 top-3 text-slate-400"
            />

            <input
              aria-label="Search instructor directory"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, city or ZIP code"
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
            />
          </div>

          <select
            aria-label="Filter by subject"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm shadow-sm outline-none transition hover:border-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
          >
            <option value="">All subjects</option>

            {SUBJECTS.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>

          {hasFilters && (
            <button
              onClick={() => {
                setSearch("");
                setSubjectFilter("");
              }}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-indigo-600 transition hover:bg-indigo-50"
            >
              Clear filters
            </button>
          )}
        </div>

        {loading ? (
          <div
            role="status"
            className="flex min-h-[320px] flex-col items-center justify-center gap-3"
          >
            <Loader2 size={30} className="animate-spin text-indigo-600" />
            <p className="text-sm text-slate-500">Loading instructors...</p>
          </div>
        ) : filteredInstructors.length === 0 ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 p-6 text-center">
            <div className="rounded-full bg-slate-100 p-5 text-slate-400">
              <Users size={32} strokeWidth={1.5} />
            </div>

            <h3 className="font-semibold text-slate-900">
              {error ? "Directory unavailable" : "No instructors found"}
            </h3>

            <p className="max-w-sm text-sm text-slate-500">
              {error
                ? "Check that the API is running, then select Retry."
                : "Adjust your search or filters, or add a new instructor."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr className="text-xs font-semibold text-slate-500">
                  <th scope="col" className="px-6 py-3.5">Instructor</th>
                  <th scope="col" className="px-6 py-3.5">Subjects</th>
                  <th scope="col" className="px-6 py-3.5">Grades</th>
                  <th scope="col" className="px-6 py-3.5">Location</th>
                  <th scope="col" className="px-6 py-3.5">Availability</th>
                  <th scope="col" className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredInstructors.map((instructor) => {
                  const extra =
                    instructor.subjects.length - MAX_VISIBLE_SUBJECTS;
                  const availableDays = new Set(
                    instructor.availability.map((slot) => slot.dayOfWeek)
                  );

                  return (
                    <tr
                      key={instructor.id}
                      className="align-top transition hover:bg-indigo-50/30"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-sm font-semibold text-white shadow-sm ${avatarColor(
                              instructor.name
                            )}`}
                          >
                            {initialsOf(instructor.name)}
                          </div>

                          <div>
                            <p className="whitespace-nowrap text-sm font-semibold text-slate-900">
                              {instructor.name}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {instructor.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex max-w-[260px] flex-wrap gap-1.5">
                          {instructor.subjects
                            .slice(0, MAX_VISIBLE_SUBJECTS)
                            .map((subject) => (
                              <span
                                key={subject}
                                className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700"
                              >
                                {subject}
                              </span>
                            ))}

                          {extra > 0 && (
                            <span
                              title={instructor.subjects
                                .slice(MAX_VISIBLE_SUBJECTS)
                                .join(", ")}
                              className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700"
                            >
                              +{extra} more
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-sm text-slate-700">
                        {instructor.gradeBands
                          .map(
                            (band) =>
                              `${band.minGrade === 0 ? "K" : band.minGrade}–${
                                band.maxGrade
                              }`
                          )
                          .join(", ")}
                      </td>

                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-slate-800">
                          {instructor.city}, {instructor.state}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {instructor.zipCode}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        {instructor.availability.length ? (
                          <details className="group text-sm">
                            <summary className="flex cursor-pointer list-none flex-col gap-2">
                              <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                                {instructor.availability.length} time windows
                                <ChevronDown
                                  size={14}
                                  className="transition-transform group-open:rotate-180"
                                />
                              </span>

                              <span className="flex gap-1" aria-hidden="true">
                                {DAYS.map((day, index) => (
                                  <span
                                    key={day}
                                    title={day}
                                    className={`flex h-5 w-5 items-center justify-center rounded text-[10px] font-semibold ${
                                      availableDays.has(index)
                                        ? "bg-emerald-100 text-emerald-700"
                                        : "bg-slate-100 text-slate-300"
                                    }`}
                                  >
                                    {day[0]}
                                  </span>
                                ))}
                              </span>
                            </summary>

                            <div className="mt-3 space-y-1">
                              {instructor.availability.map((slot, i) => (
                                <p
                                  key={i}
                                  className="whitespace-nowrap text-xs text-slate-600"
                                >
                                  <span className="font-medium text-slate-700">
                                    {DAYS[slot.dayOfWeek]}
                                  </span>
                                  : {slot.startTime}–{slot.endTime}
                                </p>
                              ))}
                            </div>
                          </details>
                        ) : (
                          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200">
                            Not configured
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            aria-label={`Edit ${instructor.name}`}
                            title="Edit instructor"
                            onClick={() => openEditForm(instructor)}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            aria-label={`Delete ${instructor.name}`}
                            title="Delete instructor"
                            disabled={deleting === instructor.id || formOpen}
                            onClick={() => handleDelete(instructor)}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:opacity-40"
                          >
                            {deleting === instructor.id ? (
                              <Loader2 size={17} className="animate-spin" />
                            ) : (
                              <Trash2 size={17} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && (
          <div className="border-t border-slate-200 bg-slate-50/60 px-6 py-4 text-sm text-slate-500">
            Showing{" "}
            <strong className="font-semibold text-slate-700">
              {filteredInstructors.length}
            </strong>{" "}
            of {instructors.length} instructors
          </div>
        )}
      </section>
    </div>
  );
}