import { Link } from 'react-router-dom';

const specialties = ['Dermatology', 'ENT', 'Cardiology', 'Dentistry', 'General Medicine'];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <p className="eyebrow">Appointment booking made simple</p>
        <h1>Find the right doctor and book a convenient time.</h1>
        <p>Search specialists, view available slots, and manage appointments online.</p>
        <Link className="button" to="/register">Get started</Link>
      </section>

      <section>
        <h2>Browse by specialty</h2>
        <div className="card-grid">
          {specialties.map((specialty) => (
            <article className="card" key={specialty}>
              <h3>{specialty}</h3>
              <p>Find available doctors and appointment slots.</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}