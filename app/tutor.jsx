import ProtectedRoute from '../src/components/ProtectedRoute';
import TutorDashboard from '../src/pages/TutorDashboard';

export default function TutorRoute() {
  return (
    <ProtectedRoute role="TUTOR">
      <TutorDashboard />
    </ProtectedRoute>
  );
}
