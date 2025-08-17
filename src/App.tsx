import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/components/Home";
import TeamSetup from "@/components/setup/TeamSetup";
import Game from "@/components/Game/Game";
import AdminPanel from "@/components/AdminPanel";
import Layout from "@/components/Layout";

const App = () => (
  <Router>
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/setup" element={<TeamSetup />} />
        <Route path="/game" element={<Game />} />
        <Route path="/admin" element={<AdminPanel />} />
      </Routes>
    </Layout>
  </Router>
);

export default App;
