
import "./App.css";
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
} from "react-router-dom";

import WaterAnalysis from "./pages/WaterAnalysis";
import AnalysisHistory from "./pages/AnalysisHistory";
import Dashboard from "./pages/Dashboard";

function AppRoutes() {
  const navigate = useNavigate();

  return (
    <Routes>
      <Route
        path="/"
        element={<Dashboard navigate={navigate} />}
      />

      <Route
        path="/analysis"
        element={<WaterAnalysis />}
      />

      <Route
        path="/history"
        element={<AnalysisHistory />}
      />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
