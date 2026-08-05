import { Link, useParams } from 'react-router-dom';
import DoctorManagement from './DoctorManagement';

const dashboardSections = {
  doctor: {
    slots: {
      title: 'Manage slots',
      description: 'Create, edit, and delete your unbooked availability slots.'
    },
    appointments: {
      title: 'Appointments',
      description: 'Review your booked appointments and record completed consultations.'
    },
    services: {
      title: 'Services',
      description: 'Manage the services you offer, including duration and consultation price.'
    }
  },
  patient: {
    doctors: {
      title: 'Find doctors',
      description: 'Search specialists and view their open appointment slots.'
    },
    appointments: {
      title: 'My appointments',
      description: 'View, cancel, and track your booked appointments.'
    },
    'waiting-list': {
      title: 'Waiting list',
      description: 'Manage your waiting-list requests and receive available-slot notifications.'
    }
  }
};

export default function DashboardActionPage({ role }) {
  const { section } = useParams();
  const action = dashboardSections[role][section];
  const dashboardPath = `/${role}`;

  if (!action) {
    return (
      <section className="dashboard-section">
        <h1>Page not found</h1>
        <Link className="button" to={dashboardPath}>Back to dashboard</Link>
      </section>
    );
  }

  return (
    <section className="dashboard-section">
      <Link className="back-link" to={dashboardPath}>← Back to dashboard</Link>
      <h1>{action.title}</h1>
      <p>{action.description}</p>
      {role === 'doctor' && <DoctorManagement section={section} />}
    </section>
  );
}
