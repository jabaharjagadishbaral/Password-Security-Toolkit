import { Routes, Route } from "react-router-dom";
import Shell from "./components/Shell";
import AmbientBackground from "./components/AmbientBackground";
import Dashboard from "./pages/Dashboard";
import Analyzer from "./pages/Analyzer";
import Generator from "./pages/Generator";
import LeakChecker from "./pages/LeakChecker";
import PolicyValidator from "./pages/PolicyValidator";
import HealthAudit from "./pages/HealthAudit";
import EntropyCalculator from "./pages/EntropyCalculator";

export default function App() {
  return (
    <>
      <AmbientBackground />
      <Shell>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/analyzer" element={<Analyzer />} />
          <Route path="/generator" element={<Generator />} />
          <Route path="/leak-checker" element={<LeakChecker />} />
          <Route path="/policy" element={<PolicyValidator />} />
          <Route path="/audit" element={<HealthAudit />} />
          <Route path="/entropy" element={<EntropyCalculator />} />
        </Routes>
      </Shell>
    </>
  );
}
