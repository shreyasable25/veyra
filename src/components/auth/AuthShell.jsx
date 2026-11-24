import Img from '../common/Img';
import Logo from '../layout/Logo';
import { pick } from '../../data/images';
import useDocumentTitle from '../../utils/useDocumentTitle';


/** Split-screen frame shared by sign-in, sign-up and password pages */
export default function AuthShell({ title, lead, children, image = pick('living', 2), quote }) {
  useDocumentTitle(title);
  return (
    <div className="auth">
      <aside className="auth__art">
        <Img src={image} alt="" eager />
        <div className="auth__art-shade" />
        <div className="auth__art-copy">
          <Logo />
          <p className="serif">{quote || 'Every corner of your home, thoughtfully designed.'}</p>
          <ul>
            <li>Save designs, materials and vendors</li>
            <li>Plan projects and track budgets</li>
            <li>Request quotes from professionals</li>
          </ul>
        </div>
      </aside>
      <section className="auth__panel">
        <div className="auth__card">
          <h1>{title}</h1>
          {lead && <p className="muted" style={{ marginTop: 8 }}>{lead}</p>}
          <div style={{ marginTop: 28 }}>{children}</div>
        </div>
      </section>
    </div>
  );
}
