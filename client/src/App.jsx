import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";
import Search from "./pages/Search.jsx";
import Results from "./pages/Results.jsx";
import MovieDetail from "./pages/MovieDetail.jsx";
import Favourites from "./pages/Favourites.jsx";
import NotFound from "./pages/NotFound.jsx";

// ✅ tambah
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Profile from "./pages/Profile.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        {/* halaman utama */}
        <Route index element={<Home />} />

        {/* halaman lain */}
        <Route path="search" element={<Search />} />
        <Route path="results" element={<Results />} />
        <Route path="movie/:imdbID" element={<MovieDetail />} />

        {/* ✅ auth pages */}
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />

        {/* ✅ protected pages */}
        <Route
          path="dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* ✅ sebaiknya favourites juga protected */}
        <Route
          path="favourites"
          element={
            <ProtectedRoute>
              <Favourites />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
