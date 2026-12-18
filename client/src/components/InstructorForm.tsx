import { FormEvent, ReactNode, useState } from "react";
import {
  Plus,
  Trash2,
  Save,
  X,
  Loader2,
  AlertCircle,
  User,
  BookOpen,
  GraduationCap,
  MapPin,
  CalendarClock,
  Check,
} from "lucide-react";
import { SUBJECTS, GRADE_BANDS, DAYS } from "../constants/instructors";
import {
  Instructor,
  InstructorInput,
  Availability,
} from "../types/instructor";
import { getErrorMessage } from "../services/api";

interface Props {
  instructor?: Instructor;
  onSave: (data: InstructorInput) => Promise<void>;
  onCancel: () => void;
}

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-50";

const emptyForm: InstructorInput = {
  name: "",
  email: "",
  subjects: [],
  gradeBands: [],
  streetAddress: "",
  city: "",
  state: "CA",
  zipCode: "",
  availability: [],
};

function FormSection({
  icon,
  title,
  hint,
  action,
  children,
  first = false,
}: {
  icon: ReactNode;
  title: string;
  hint?: string;
  action?: ReactNode;
  children: ReactNode;
  first?: boolean;
}) {
  return (
    <section className={first ? "" : "border-t border-slate-100 pt-7"}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            {icon}
          </span>
          <div>
            <h4 className="font-semibold text-slate-900">{title}</h4>
            {hint && <p className="mt-0.5 text-xs text-slate-500">{hint}</p>}
          </div>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Label({ text, children }: { text: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-slate-700">{text}</span>
      {children}
    </label>
  );
}

export default function InstructorForm({
  instructor,
  onSave,
  onCancel,
}: Props) {
  const [form, setForm] = useState<InstructorInput>(
    instructor
      ? {
          name: instructor.name,
          email: instructor.email,
          subjects: instructor.subjects,
          gradeBands: instructor.gradeBands,
          streetAddress: instructor.streetAddress,
          city: instructor.city,
          state: instructor.state,
          zipCode: instructor.zipCode,
          availability: instructor.availability,
        }
      : emptyForm
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function updateField<K extends keyof InstructorInput>(
    key: K,
    value: InstructorInput[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  const toggleSubject = (subject: string) => {
    updateField(
      "subjects",
      form.subjects.includes(subject)
        ? form.subjects.filter((item) => item !== subject)
        : [...form.subjects, subject]
    );
  };

  const toggleGrade = (minGrade: number, maxGrade: number) => {
    const exists = form.gradeBands.some(
      (band) => band.minGrade === minGrade && band.maxGrade === maxGrade
    );

    updateField(
      "gradeBands",
      exists
        ? form.gradeBands.filter(
            (band) => band.minGrade !== minGrade || band.maxGrade !== maxGrade
          )
        : [...form.gradeBands, { minGrade, maxGrade }]
    );
  };

  const addAvailability = () => {
    updateField("availability", [
      ...form.availability,
      {
        dayOfWeek: 1,
        startTime: "",
        endTime: "",
      },
    ]);
  };

  const updateAvailability = (index: number, updates: Partial<Availability>) => {
    updateField(
      "availability",
      form.availability.map((slot, i) =>
        i === index ? { ...slot, ...updates } : slot
      )
    );
  };

  const removeAvailability = (index: number) => {
    updateField(
      "availability",
      form.availability.filter((_, i) => i !== index)
    );
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim() || !form.streetAddress.trim() || !form.city.trim()) {
      setError("Please complete all instructor details.");
      return;
    }

    if (!form.subjects.length) {
      setError("Select at least one subject.");
      return;
    }

    if (!form.gradeBands.length) {
      setError("Select at least one grade band.");
      return;
    }

    if (!/^\d{5}$/.test(form.zipCode)) {
      setError("Enter a valid 5-digit ZIP code.");
      return;
    }

    for (const slot of form.availability) {
      if (!slot.startTime || !slot.endTime || slot.startTime >= slot.endTime) {
        setError(
          "Every availability window must have a valid start and end time."
        );
        return;
      }
    }

    for (let i = 0; i < form.availability.length; i++) {
      for (let j = i + 1; j < form.availability.length; j++) {
        const first = form.availability[i];
        const second = form.availability[j];

        if (
          first.dayOfWeek === second.dayOfWeek &&
          first.startTime < second.endTime &&
          second.startTime < first.endTime
        ) {
          setError("Availability windows on the same day cannot overlap.");
          return;
        }
      }
    }

    try {
      setSaving(true);

      await onSave({
        ...form,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        city: form.city.trim(),
        streetAddress: form.streetAddress.trim(),
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const chipClass = (selected: boolean) =>
    `flex items-center justify-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-100 ${
      selected
        ? "border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm"
        : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
    }`;

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-200/60">
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-slate-50/60 px-6 py-5">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            {instructor ? `Edit ${instructor.name}` : "Add instructor"}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Profile, subjects, grade ranges, location and weekly availability.
          </p>
        </div>

        <button
          type="button"
          aria-label="Close instructor form"
          onClick={onCancel}
          disabled={saving}
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-200/60 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-40"
        >
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-7 p-6 sm:p-8">
        <FormSection first icon={<User size={17} />} title="Personal information">
          <div className="grid gap-4 md:grid-cols-2">
            <Label text="Full name">
              <input
                required
                className={inputClass}
                value={form.name}
                placeholder="Enter full name"
                onChange={(e) => updateField("name", e.target.value)}
              />
            </Label>

            <Label text="Email address">
              <input
                required
                type="email"
                className={inputClass}
                value={form.email}
                placeholder="instructor@example.com"
                onChange={(e) => updateField("email", e.target.value)}
              />
            </Label>
          </div>
        </FormSection>

        <FormSection
          icon={<BookOpen size={17} />}
          title="Subject expertise"
          hint={`${form.subjects.length} selected`}
        >
          <div className="flex flex-wrap gap-2">
            {SUBJECTS.map((subject) => {
              const selected = form.subjects.includes(subject);

              return (
                <button
                  key={subject}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleSubject(subject)}
                  className={chipClass(selected)}
                >
                  {selected && <Check size={15} />}
                  {subject}
                </button>
              );
            })}
          </div>
        </FormSection>

        <FormSection
          icon={<GraduationCap size={17} />}
          title="Eligible grade bands"
          hint={`${form.gradeBands.length} selected`}
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {GRADE_BANDS.map((band) => {
              const selected = form.gradeBands.some(
                (item) =>
                  item.minGrade === band.minGrade &&
                  item.maxGrade === band.maxGrade
              );

              return (
                <button
                  key={band.label}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleGrade(band.minGrade, band.maxGrade)}
                  className={`${chipClass(selected)} py-3`}
                >
                  {selected && <Check size={15} />}
                  Grades {band.label}
                </button>
              );
            })}
          </div>
        </FormSection>

        <FormSection icon={<MapPin size={17} />} title="Location">
          <div className="space-y-4">
            <Label text="Street address">
              <input
                required
                className={inputClass}
                value={form.streetAddress}
                onChange={(e) => updateField("streetAddress", e.target.value)}
              />
            </Label>

            <div className="grid gap-4 sm:grid-cols-3">
              <Label text="City">
                <input
                  required
                  className={inputClass}
                  value={form.city}
                  onChange={(e) => updateField("city", e.target.value)}
                />
              </Label>

              <Label text="State">
                <input
                  readOnly
                  className={`${inputClass} cursor-not-allowed bg-slate-50 text-slate-500`}
                  value="California"
                />
              </Label>

              <Label text="ZIP code">
                <input
                  required
                  inputMode="numeric"
                  maxLength={5}
                  pattern="[0-9]{5}"
                  className={inputClass}
                  value={form.zipCode}
                  onChange={(e) => updateField("zipCode", e.target.value)}
                />
              </Label>
            </div>
          </div>
        </FormSection>

        <FormSection
          icon={<CalendarClock size={17} />}
          title="Weekly availability"
          hint="Recurring windows, in California local time."
          action={
            <button
              type="button"
              onClick={addAvailability}
              className="flex items-center gap-2 rounded-lg bg-indigo-50 px-3.5 py-2 text-sm font-medium text-indigo-700 transition hover:bg-indigo-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <Plus size={16} />
              Add time window
            </button>
          }
        >
          {!form.availability.length && (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/60 p-6 text-center text-sm text-slate-500">
              No availability yet. This instructor won't appear in
              schedule-based searches until you add a time window.
            </div>
          )}

          <div className="space-y-3">
            {form.availability.map((slot, index) => (
              <div
                key={index}
                className="grid items-end gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-[1.2fr_1fr_1fr_auto]"
              >
                <Label text="Day">
                  <select
                    className={inputClass}
                    value={slot.dayOfWeek}
                    onChange={(e) =>
                      updateAvailability(index, {
                        dayOfWeek: Number(e.target.value),
                      })
                    }
                  >
                    {DAYS.map((day, value) => (
                      <option key={day} value={value}>
                        {day}
                      </option>
                    ))}
                  </select>
                </Label>

                <Label text="From">
                  <input
                    required
                    type="time"
                    className={inputClass}
                    value={slot.startTime}
                    onChange={(e) =>
                      updateAvailability(index, { startTime: e.target.value })
                    }
                  />
                </Label>

                <Label text="Until">
                  <input
                    required
                    type="time"
                    className={inputClass}
                    value={slot.endTime}
                    onChange={(e) =>
                      updateAvailability(index, { endTime: e.target.value })
                    }
                  />
                </Label>

                <button
                  type="button"
                  aria-label={`Remove availability window ${index + 1}`}
                  title="Remove time window"
                  onClick={() => removeAvailability(index)}
                  className="rounded-lg p-3 text-slate-400 transition hover:bg-red-50 hover:text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>
        </FormSection>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            <AlertCircle size={17} className="mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={saving}
            onClick={onCancel}
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-100 disabled:opacity-60"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}

            {saving ? "Saving..." : "Save instructor"}
          </button>
        </div>
      </form>
    </section>
  );
}