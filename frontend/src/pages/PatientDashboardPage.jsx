import DashboardShell from '../components/DashboardShell';

export default function PatientDashboardPage() {
  return <DashboardShell endpoint="/patient/dashboard" expectedRole="PATIENT" />;
}
