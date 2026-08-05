import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <>
      <header className="navbar">
        <Link className="brand" to="/">MediBook</Link>

        <nav>
          {user ? (
            <>
              <span className="welcome">Hi, {user.name}</span>
              <Link to={user.role === 'doctor' ? '/doctor' : '/patient'}>
                Dashboard
              </Link>
              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link className="primary-link" to="/register">Register</Link>
            </>
          )}
        </nav>
      </header>

      <main className="container">
        <Outlet />
      </main>
    </>
  );
}