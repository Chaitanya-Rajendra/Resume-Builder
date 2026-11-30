import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import BaseCV from "./pages/BaseCV.jsx";
import Generate from "./pages/Generate.jsx";
import Home from "./pages/Home.jsx";
import Tracker from "./pages/Tracker.jsx";

export default function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/base-cv" element={<BaseCV />} />
          <Route path="/generate" element={<Generate />} />
          <Route path="/tracker" element={<Tracker />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="site-footer">
        Your job search, organized in one place.
      </footer>
    </div>
  );
}
