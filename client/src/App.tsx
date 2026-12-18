import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Navigate,
} from "react-router-dom";

import { GraduationCap, Search, Users } from "lucide-react";

import SearchPage from "./pages/searchPage";
import InstructorsPage from "./pages/instructorPage";

function App() {
  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
      isActive
        ? "bg-white text-indigo-700 shadow-sm ring-1 ring-slate-200"
        : "text-slate-600 hover:text-slate-900"
    }`;

  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased">
        <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/85 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-200">
                <GraduationCap size={22} />
              </div>

              <div className="leading-tight">
                <h1 className="text-base font-bold tracking-tight text-slate-900">
                  InstructorMatch
                </h1>
                <p className="hidden text-xs text-slate-500 sm:block">
                  Instructor scheduling and management
                </p>
              </div>
            </div>

            <nav
              aria-label="Primary"
              className="flex gap-1 rounded-xl bg-slate-100 p-1"
            >
              <NavLink to="/search" className={navClass}>
                <Search size={16} />
                <span>
                  Find<span className="hidden sm:inline"> instructors</span>
                </span>
              </NavLink>

              <NavLink to="/instructors" className={navClass}>
                <Users size={16} />
                Directory
              </NavLink>
            </nav>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <Routes>
            <Route path="/" element={<Navigate to="/search" replace />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/instructors" element={<InstructorsPage />} />
            <Route path="*" element={<Navigate to="/search" replace />} />
          </Routes>
        </main>

        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:px-6 lg:px-8">
            <span>© {new Date().getFullYear()} InstructorMatch</span>
            <span>All class times are shown in California local time</span>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;