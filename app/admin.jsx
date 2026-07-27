import ProtectedRoute from '../src/components/ProtectedRoute';
import AdminDashboard from '../src/pages/AdminDashboard';

export default function AdminRoute() {
  return (
    <ProtectedRoute role="ADMIN">
      <AdminDashboard />
    </ProtectedRoute>
  );
}
