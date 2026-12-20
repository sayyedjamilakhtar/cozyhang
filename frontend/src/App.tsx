import { BrowserRouter, Routes, Route } from "react-router";
import HomePage from "./pages/HomePage";
import RoomPage from "./pages/RoomPage";
import LobbyPage from "./pages/LobbyPage";
import DashboardPage from "./pages/DashboardPage";
import NavBar from "./components/NavBar";
import AuthPage from "./pages/AuthPage";

const App = () => {
  return (
    <>
      <BrowserRouter>
        <NavBar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/room/:roomCode" element={<RoomPage />} />
          <Route path="/room/:roomCode/lobby" element={<LobbyPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/login" element={<AuthPage />} />
        </Routes>
      </BrowserRouter>
    </>
  );
};

export default App;
