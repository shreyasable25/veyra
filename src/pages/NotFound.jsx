import { Link } from 'react-router-dom';
import Img from '../components/common/Img';
import { pick } from '../data/images';
import useDocumentTitle from '../utils/useDocumentTitle';


export default function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <div className="container not-found">
      <div>
        <span className="eyebrow">Error 404</span>
        <h1 style={{ marginTop: 14 }}>This room doesn't exist — yet.</h1>
        <p className="lead" style={{ marginTop: 14 }}>The page you're looking for may have moved. Let's get you somewhere beautiful.</p>
        <div className="row" style={{ marginTop: 28 }}>
          <Link to="/" className="btn btn--primary">Back home</Link>
          <Link to="/explore" className="btn btn--outline">Explore Veyra</Link>
        </div>
      </div>
      <Img src={pick('living', 2)} alt="" ratio="4x3" />
    </div>
  );
}
