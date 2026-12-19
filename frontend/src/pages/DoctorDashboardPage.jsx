import DashboardShell from '../components/DashboardShell';

export default function DoctorDashboardPage() {
  return <DashboardShell endpoint="/doctor/dashboard" expectedRole="DOCTOR" />;
}
