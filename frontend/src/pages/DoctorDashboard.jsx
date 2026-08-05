import { Link } from 'react-router-dom';

const actions = [
  { path: 'slots', title: 'Manage slots', description: 'Create, edit, and delete unbooked availability slots.' },
  { path: 'appointments', title: 'Appointments', description: 'View booked appointments and mark consultations as completed.' },
  { path: 'services', title: 'Services', description: 'Manage services, duration, and consultation price.' }
];

export default function DoctorDashboard() {
  return (
    <>
      <h1>Doctor dashboard</h1>
      <div className="card-grid">
        {actions.map((action) => (
          <Link className="card card-link" to={`/doctor/${action.path}`} key={action.path}>
            <h3>{action.title}</h3>
            <p>{action.description}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
