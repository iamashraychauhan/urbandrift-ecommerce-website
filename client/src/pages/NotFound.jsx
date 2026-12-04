import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container page-msg">
      <h1 className="big-404">404</h1>
      <p>We couldn't find that page.</p>
      <Link to="/" className="btn">Back to home</Link>
    </div>
  );
}
