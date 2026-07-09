import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { BookmarkProvider } from './context/BookmarkContext.jsx';

import Home from './pages/Home.jsx';
import Countries from './pages/Countries.jsx';
import CountryDetail from './pages/CountryDetail.jsx';
import StateDetail from './pages/StateDetail.jsx';
import DistrictDetail from './pages/DistrictDetail.jsx';
import LocalBodyDetail from './pages/LocalBodyDetail.jsx';
import RepresentativeProfile from './pages/RepresentativeProfile.jsx';
import Search from './pages/Search.jsx';
import Departments from './pages/Departments.jsx';
import Bookmarks from './pages/Bookmarks.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import NotFound from './pages/NotFound.jsx';

import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import ManageRepresentatives from './pages/admin/ManageRepresentatives.jsx';
import ManageDepartments from './pages/admin/ManageDepartments.jsx';
import ManageLocations from './pages/admin/ManageLocations.jsx';
import AIConsole from './pages/admin/AIConsole.jsx';

const App = () => (
  <BookmarkProvider>
    <Routes>
      <Route element={<Layout />}>
        {/* Public / user routes */}
        <Route path="/" element={<Home />} />
        <Route path="/countries" element={<Countries />} />
        <Route path="/countries/:countryId" element={<CountryDetail />} />
        <Route path="/states/:stateId" element={<StateDetail />} />
        <Route path="/districts/:districtId" element={<DistrictDetail />} />
        <Route path="/local-bodies/:localBodyId" element={<LocalBodyDetail />} />
        <Route path="/representatives/:id" element={<RepresentativeProfile />} />
        <Route path="/search" element={<Search />} />
        <Route path="/departments" element={<Departments />} />

        <Route
          path="/bookmarks"
          element={
            <ProtectedRoute>
              <Bookmarks />
            </ProtectedRoute>
          }
        />

        {/* Admin routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/representatives"
          element={
            <ProtectedRoute adminOnly>
              <ManageRepresentatives />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/departments"
          element={
            <ProtectedRoute adminOnly>
              <ManageDepartments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/locations"
          element={
            <ProtectedRoute adminOnly>
              <ManageLocations />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/ai-assistant"
          element={
            <ProtectedRoute adminOnly>
              <AIConsole />
            </ProtectedRoute>
          }
        />

        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Route>

      {/* Auth routes (no layout chrome distractions, but keep navbar) */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
    </Routes>
  </BookmarkProvider>
);

export default App;
