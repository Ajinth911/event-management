import './NotFound.css';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Button from '../components/common/Button';

export default function NotFound() {
  return (
    <div className="ev-notfound">
      <Helmet>
        <title>Page Not Found — EventVibe Hub</title>
      </Helmet>
      <div className="ev-notfound__card">
        <span className="ev-notfound__code">404</span>
        <h1>Page Not Found</h1>
        <p>The page you are looking for doesn&rsquo;t exist or may have moved.</p>
        <div className="ev-notfound__actions">
          <Link to="/">
            <Button variant="gradient">Go to Event Page</Button>
          </Link>
          <Link to="/admin">
            <Button variant="outline">Admin Dashboard</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

