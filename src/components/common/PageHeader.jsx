import Breadcrumbs from './Breadcrumbs';
import Img from './Img';
import { cx } from '../../utils/helpers';
import useDocumentTitle from '../../utils/useDocumentTitle';

export default function PageHeader({ eyebrow, title, lead, crumbs = [], image, aside, children, docTitle }) {
  useDocumentTitle(docTitle || (typeof title === 'string' ? title : undefined));
  return (
    <header className={cx('page-header', image && 'page-header--image')}>
      {image && <Img src={image} alt="" eager />}
      <div className="container">
        <Breadcrumbs items={crumbs} />
        <div className="page-header__inner" style={{ marginTop: 22 }}>
          <div>
            {eyebrow && <span className="eyebrow">{eyebrow}</span>}
            <h1>{title}</h1>
            {lead && <p className="lead">{lead}</p>}
          </div>
          {aside && <div>{aside}</div>}
        </div>
        {children}
      </div>
    </header>
  );
}
