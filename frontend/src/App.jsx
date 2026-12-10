
import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import ApplicationTracker from "./pages/ApplicationTracker";
import Dashboard from "./pages/Dashboard";
import ProjectTracker from "./pages/ProjectTracker";
import Resume from "./pages/Resume";

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/applications" element={<ApplicationTracker />} />
          <Route path="/projects" element={<ProjectTracker />} />
          <Route path="/resume" element={<Resume />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
