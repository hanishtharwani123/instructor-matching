import { FormEvent, ReactNode, useState } from "react";
import {
  Search,
  MapPin,
  CalendarDays,
  GraduationCap,
  SlidersHorizontal,
  Users,
  Clock,
  AlertCircle,
  Loader2,
  CheckCircle2,
  RotateCcw,
  ChevronDown,
  Mail,
} from "lucide-react";

import { SearchRequirements, InstructorMatch } from "../types/instructor";
import { searchInstructors, getErrorMessage } from "../services/api";
import { SUBJECTS, DAYS } from "../constants/instructors";

const initialForm: SearchRequirements = {
  subject: "",
  grade: "",
  dayOfWeek: "",
  startTime: "",
  endTime: "",
  startDate: "",
  endDate: "",
  city: "",
  zipCode: "",
};

const fieldClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 disabled:bg-slate-50";

const locationLabels = {
  same_zip: "Same ZIP code",
  same_city: "Same city",
  other_city: "Different city",
};

const locationStyles = {
  same_zip: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  same_city: "bg-blue-50 text-blue-700 ring-blue-200",
  other_city: "bg-amber-50 text-amber-700 ring-amber-200",
};

const locationRail = {
  same_zip: "border-l-emerald-500",
  same_city: "border-l-blue-500",
  other_city: "border-l-amber-400",
};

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

function formatTime(time: string): string {
  const [hour, minute] = time.split(":").map(Number);

  return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${
    hour % 24 >= 12 ? "PM" : "AM"
  }`;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}

function SectionTitle({
  icon,
  children,
}: {
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2.5 text-sm font-semibold text-slate-900">
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
        {icon}
      </span>
      {children}
    </div>
  );
}

/** Seven-day strip: grey = available, green = day that matches the request. */
function DayStrip({
  availability,
  matchedDays,
}: {
  availability: { dayOfWeek: number }[];
  matchedDays: Set<number>;
}) {
  const available = new Set(availability.map((slot) => slot.dayOfWeek));

  return (
    <div className="flex gap-1.5" aria-hidden="true">
      {DAYS.map((day, index) => {
        const style = matchedDays.has(index)
          ? "bg-emerald-600 text-white"
          : available.has(index)
          ? "bg-indigo-100 text-indigo-700"
          : "bg-slate-100 text-slate-300";

        return (
          <span
            key={day}
            title={day}
            className={`flex h-7 w-7 items-center justify-center rounded-md text-xs font-semibold ${style}`}
          >
            {day[0]}
          </span>
        );
      })}
    </div>
  );
}

function InstructorCard({ instructor }: { instructor: InstructorMatch }) {
  const initials = instructor.name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

  const matchedDays = new Set(
    instructor.matchedAvailability.map((slot) => slot.dayOfWeek)
  );

  return (
    <article
      className={`rounded-xl border border-l-4 border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md ${
        locationRail[instructor.locationMatch]
      }`}
    >
      {/* Identity */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-4">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-sm font-semibold text-white shadow-sm ${avatarColor(
              instructor.name
            )}`}
          >
            {initials}
          </div>

          <div className="min-w-0">
            <h4 className="truncate text-base font-semibold text-slate-900">
              {instructor.name}
            </h4>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-500">
              <Mail size={14} className="shrink-0 text-slate-400" />
              <span className="truncate">{instructor.email}</span>
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset ${
            locationStyles[instructor.locationMatch]
          }`}
        >
          {locationLabels[instructor.locationMatch]}
        </span>
      </div>

      {/* Subjects */}
      <div className="mt-4 flex flex-wrap gap-2">
        {instructor.subjects.map((subject) => (
          <span
            key={subject}
            className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
          >
            {subject}
          </span>
        ))}
      </div>

      {/* Facts */}
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div className="flex items-start gap-2.5">
          <GraduationCap size={17} className="mt-0.5 shrink-0 text-slate-400" />
          <div>
            <dt className="text-xs text-slate-500">Grades taught</dt>
            <dd className="font-medium text-slate-800">
              {instructor.gradeBands
                .map(
                  (band) =>
                    `${band.minGrade === 0 ? "K" : band.minGrade}–${
                      band.maxGrade
                    }`
                )
                .join(", ")}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-2.5">
          <MapPin size={17} className="mt-0.5 shrink-0 text-slate-400" />
          <div>
            <dt className="text-xs text-slate-500">Address</dt>
            <dd className="font-medium text-slate-800">
              {instructor.streetAddress}, {instructor.city}, {instructor.state}{" "}
              {instructor.zipCode}
            </dd>
          </div>
        </div>
      </dl>

      {/* Matching availability */}
      <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
            <CheckCircle2 size={16} />
            Available for this class
          </div>
          <DayStrip
            availability={instructor.availability}
            matchedDays={matchedDays}
          />
        </div>

        <ul className="mt-3 space-y-1.5">
          {instructor.matchedAvailability.map((slot, index) => (
            <li
              key={index}
              className="flex items-center gap-2 text-sm text-emerald-900"
            >
              <Clock size={15} className="shrink-0 text-emerald-600" />
              <span className="font-medium">{DAYS[slot.dayOfWeek]}</span>
              <span className="text-emerald-700">
                {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Weekly availability */}
      <details className="group mt-4">
        <summary className="flex cursor-pointer list-none items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700">
          View full weekly availability
          <ChevronDown
            size={16}
            className="transition-transform group-open:rotate-180"
          />
        </summary>

        <div className="mt-3 divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200">
          {[...instructor.availability]
            .sort(
              (a, b) =>
                a.dayOfWeek - b.dayOfWeek ||
                a.startTime.localeCompare(b.startTime)
            )
            .map((slot, index) => (
              <div
                key={index}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm odd:bg-slate-50/60"
              >
                <span className="font-medium text-slate-700">
                  {DAYS[slot.dayOfWeek]}
                </span>
                <span className="text-slate-500">
                  {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
                </span>
              </div>
            ))}
        </div>
      </details>
    </article>
  );
}

function ResultSkeleton() {
  return (
    <div className="space-y-4 p-5" role="status" aria-live="polite">
      <span className="sr-only">Finding eligible instructors...</span>
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="animate-pulse rounded-xl border border-slate-200 p-5"
        >
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-full bg-slate-200" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-1/3 rounded bg-slate-200" />
              <div className="h-3 w-1/2 rounded bg-slate-100" />
            </div>
          </div>
          <div className="mt-5 h-3 w-2/3 rounded bg-slate-100" />
          <div className="mt-3 h-16 rounded-lg bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

function SearchPage() {
  const [form, setForm] = useState<SearchRequirements>(initialForm);
  const [matches, setMatches] = useState<InstructorMatch[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const updateField = (field: keyof SearchRequirements, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
    setSearched(false);
    setMatches([]);
  };

  const handleSearch = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (form.startTime >= form.endTime) {
      setError("Class end time must be after the start time.");
      return;
    }

    if (form.startDate > form.endDate) {
      setError("Class end date cannot precede the start date.");
      return;
    }

    if (!/^\d{5}$/.test(form.zipCode)) {
      setError("Enter a valid 5-digit ZIP code.");
      return;
    }

    if (!form.city.trim()) {
      setError("Please enter the school city.");
      return;
    }

    // Ensure the selected weekday occurs within the date range.
    const start = new Date(`${form.startDate}T00:00:00Z`);
    const end = new Date(`${form.endDate}T00:00:00Z`);

    const daysUntilFirstClass =
      (Number(form.dayOfWeek) - start.getUTCDay() + 7) % 7;

    const firstClass = new Date(start);
    firstClass.setUTCDate(firstClass.getUTCDate() + daysUntilFirstClass);

    if (firstClass > end) {
      setError(
        "The selected weekday does not occur within the class date range."
      );
      return;
    }

    try {
      setLoading(true);
      setSearched(false);
      setMatches([]);

      const response = await searchInstructors({
        ...form,
        city: form.city.trim(),
      });

      setMatches(response.matches);
      setSearched(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const resetSearch = () => {
    setForm(initialForm);
    setMatches([]);
    setSearched(false);
    setError("");
  };

  const exactLocationMatches = matches.filter(
    (instructor) => instructor.locationMatch === "same_zip"
  ).length;

  const sameCityMatches = matches.filter(
    (instructor) => instructor.locationMatch === "same_city"
  ).length;

  const otherCityMatches =
    matches.length - exactLocationMatches - sameCityMatches;

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div className="max-w-2xl">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Find the right instructor
        </h2>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Enter the subject, grade, schedule and school location. We'll list
          every instructor who qualifies and is free at that time, closest
          first.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[400px_minmax(0,1fr)]">
        {/* Search form */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:sticky lg:top-24">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/60 px-6 py-4">
            <div className="flex items-center gap-2.5">
              <SlidersHorizontal size={18} className="text-indigo-600" />
              <h3 className="font-semibold text-slate-900">
                Class requirements
              </h3>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={resetSearch}
              title="Reset filters"
              aria-label="Reset filters"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-40"
            >
              <RotateCcw size={16} />
            </button>
          </div>

          <form onSubmit={handleSearch} className="p-6">
            <fieldset disabled={loading} className="space-y-7">
              {/* Academic requirements */}
              <section className="space-y-4">
                <SectionTitle icon={<GraduationCap size={16} />}>
                  Subject and grade
                </SectionTitle>

                <Field label="Subject">
                  <select
                    required
                    className={fieldClass}
                    value={form.subject}
                    onChange={(e) => updateField("subject", e.target.value)}
                  >
                    <option value="">Select subject</option>
                    {SUBJECTS.map((subject) => (
                      <option key={subject} value={subject}>
                        {subject}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Grade level">
                  <select
                    required
                    className={fieldClass}
                    value={form.grade}
                    onChange={(e) => updateField("grade", e.target.value)}
                  >
                    <option value="">Select grade</option>
                    {Array.from({ length: 13 }, (_, grade) => (
                      <option key={grade} value={grade}>
                        {grade === 0 ? "Kindergarten" : `Grade ${grade}`}
                      </option>
                    ))}
                  </select>
                </Field>
              </section>

              {/* Weekly schedule */}
              <section className="space-y-4 border-t border-slate-100 pt-6">
                <SectionTitle icon={<CalendarDays size={16} />}>
                  Class schedule
                </SectionTitle>

                <Field label="Day of the week">
                  <select
                    required
                    className={fieldClass}
                    value={form.dayOfWeek}
                    onChange={(e) => updateField("dayOfWeek", e.target.value)}
                  >
                    <option value="">Select day</option>
                    {DAYS.map((day, index) => (
                      <option key={day} value={index}>
                        {day}
                      </option>
                    ))}
                  </select>
                </Field>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="Start time">
                    <input
                      required
                      type="time"
                      className={fieldClass}
                      value={form.startTime}
                      onChange={(e) => updateField("startTime", e.target.value)}
                    />
                  </Field>

                  <Field label="End time">
                    <input
                      required
                      type="time"
                      className={fieldClass}
                      value={form.endTime}
                      onChange={(e) => updateField("endTime", e.target.value)}
                    />
                  </Field>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="Start date">
                    <input
                      required
                      type="date"
                      className={fieldClass}
                      value={form.startDate}
                      max={form.endDate || undefined}
                      onChange={(e) => updateField("startDate", e.target.value)}
                    />
                  </Field>

                  <Field label="End date">
                    <input
                      required
                      type="date"
                      className={fieldClass}
                      min={form.startDate || undefined}
                      value={form.endDate}
                      onChange={(e) => updateField("endDate", e.target.value)}
                    />
                  </Field>
                </div>

                <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-500">
                  Classes repeat weekly within the date range. All times are
                  California local time.
                </p>
              </section>

              {/* School location */}
              <section className="space-y-4 border-t border-slate-100 pt-6">
                <SectionTitle icon={<MapPin size={16} />}>
                  School location
                </SectionTitle>

                <div className="grid grid-cols-5 gap-3">
                  <div className="col-span-3">
                    <Field label="City">
                      <input
                        required
                        className={fieldClass}
                        placeholder="e.g. Sacramento"
                        value={form.city}
                        onChange={(e) => updateField("city", e.target.value)}
                      />
                    </Field>
                  </div>

                  <div className="col-span-2">
                    <Field label="ZIP code">
                      <input
                        required
                        inputMode="numeric"
                        maxLength={5}
                        pattern="[0-9]{5}"
                        className={fieldClass}
                        placeholder="95814"
                        value={form.zipCode}
                        onChange={(e) => updateField("zipCode", e.target.value)}
                      />
                    </Field>
                  </div>
                </div>
              </section>

              {/* Validation error */}
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Search size={18} />
                )}
                {loading ? "Searching..." : "Find instructors"}
              </button>
            </fieldset>
          </form>
        </section>

        {/* Search results */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/60 px-6 py-4">
            <div className="flex items-center gap-2.5">
              <Users size={19} className="text-indigo-600" />
              <h3 className="font-semibold text-slate-900">
                Matching instructors
              </h3>
            </div>

            {searched && (
              <span className="rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white">
                {matches.length} found
              </span>
            )}
          </div>

          {/* Match summary */}
          {searched && matches.length > 0 && (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-slate-200 px-6 py-3 text-sm text-slate-600">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                <strong className="text-slate-900">
                  {exactLocationMatches}
                </strong>{" "}
                same ZIP
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                <strong className="text-slate-900">{sameCityMatches}</strong>{" "}
                same city
              </span>
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <strong className="text-slate-900">{otherCityMatches}</strong>{" "}
                other cities
              </span>
            </div>
          )}

          {loading ? (
            <ResultSkeleton />
          ) : !searched || matches.length === 0 ? (
            <div className="flex min-h-[480px] flex-col items-center justify-center px-8 text-center">
              <div className="mb-5 rounded-full bg-indigo-50 p-6 text-indigo-600 ring-8 ring-indigo-50/50">
                <Search size={34} strokeWidth={1.5} />
              </div>

              <h4 className="text-lg font-semibold text-slate-900">
                {searched
                  ? "No instructors match these requirements"
                  : "Your matches will appear here"}
              </h4>

              <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
                {searched
                  ? "Try a different time slot, a wider date range or another subject or grade."
                  : "Fill in the class requirements and select Find instructors."}
              </p>

              {searched && (
                <button
                  type="button"
                  onClick={resetSearch}
                  className="mt-5 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-indigo-600 transition hover:bg-indigo-50"
                >
                  Start a new search
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4 p-5 sm:p-6">
              <p className="text-xs text-slate-500">
                Ranked by location: same ZIP code first, then same city.
              </p>

              {matches.map((instructor) => (
                <InstructorCard key={instructor.id} instructor={instructor} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default SearchPage;