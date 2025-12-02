import ProtectedRoute from "../components/ProtectedRoute";

const AdminDashboard = () => {
  return (
    <ProtectedRoute requiredRole="admin">
      <div>admin page</div>
    </ProtectedRoute>
  );
};

export default AdminDashboard;
