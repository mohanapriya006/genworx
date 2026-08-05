import { Link } from 'react-router-dom';

const actions = [
  { path: 'doctors', title: 'Find doctors', description: 'Search doctors by specialty and view their open appointment slots.' },
  { path: 'appointments', title: 'My appointments', description: 'View, cancel, and track booked appointments.' },
  { path: 'waiting-list', title: 'Waiting list', description: 'Receive a notification when a cancelled slot becomes available.' }
];

export default function PatientDashboard() {
  return (
    <>
      <h1>Patient dashboard</h1>
      <div className="card-grid">
        {actions.map((action) => (
          <Link className="card card-link" to={`/patient/${action.path}`} key={action.path}>
            <h3>{action.title}</h3>
            <p>{action.description}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
