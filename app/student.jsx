import ProtectedRoute from '../src/components/ProtectedRoute';
import StudentDashboard from '../src/pages/StudentDashboard';

export default function StudentRoute() {
  return (
    <ProtectedRoute role="STUDENT">
      <StudentDashboard />
    </ProtectedRoute>
  );
}
