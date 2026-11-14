
import { Routes, Route } from "react-router-dom";

import PublicLayout from "../layouts/PublicLayout";
import HomePage from "../pages/public/HomePage";

function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        {/* Homepage */}
        <Route index element={<HomePage />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
