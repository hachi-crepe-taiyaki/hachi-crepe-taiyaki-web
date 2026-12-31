import { Link } from 'react-router-dom';

export default function Index() {
  return <>
    <nav>
      <Link to="/login">Login</Link>
    </nav>
  </>
}