import { useAppStore } from '../store';
import { Dashboard } from '../components/dashboard/Dashboard';

export default function DashboardPage() {
  const user = useAppStore(state => state.user);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.firstName || 'there'}!
          </h1>
          <p className="text-gray-600 mt-1">
            Track your nutrition and reach your goals
          </p>
        </div>
      </div>
      
      <Dashboard />
    </div>
  );
}
