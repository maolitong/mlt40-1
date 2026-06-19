import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import MainMenu from "@/pages/MainMenu";
import BattleScene from "@/pages/BattleScene";
import MetaProgress from "@/pages/MetaProgress";
import LevelEditor from "@/pages/LevelEditor";
import Replay from "@/pages/Replay";

export default function App() {
  return (
    <Router>
      <div className="w-screen h-screen overflow-hidden bg-deep-space">
        <Routes>
          <Route path="/" element={<MainMenu />} />
          <Route path="/battle/:levelId" element={<BattleScene />} />
          <Route path="/meta" element={<MetaProgress />} />
          <Route path="/editor" element={<LevelEditor />} />
          <Route path="/replay" element={<Replay />} />
        </Routes>
      </div>
    </Router>
  );
}
