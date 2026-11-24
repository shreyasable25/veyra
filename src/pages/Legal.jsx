import { Link } from 'react-router-dom';
import PageHeader from '../components/common/PageHeader';

const UPDATED = '24 November 2026';

const TERMS = [
  ['Using Veyra', 'Veyra helps you discover interior ideas, materials, furniture and professionals, and plan projects and budgets. You must be at least 18 to create an account, and you are responsible for keeping your password secure.'],
  ['Your account', 'Give accurate information when you register. You can edit your details, change your password or delete your account at any time from your profile. We may suspend accounts that misuse the service.'],
  ['Prices and information', 'Prices, sizes and specifications are indicative and may vary by city, site, brand and professional. Always confirm details and a written quotation before hiring anyone or buying materials.'],
  ['Professionals and quotations', 'Vendors listed on Veyra are independent businesses. Quotation requests are passed on to help you get in touch; any agreement you make is between you and the professional.'],
  ['Your content', 'You keep ownership of anything you upload, such as photos and notes. You give Veyra permission to store and display it so the service works for you.'],
  ['Acceptable use', "Don't upload unlawful or offensive content, try to break or overload the service, or access other people's accounts."],
  ['Changes', 'We may update these terms as Veyra grows. Continued use after an update means you accept the revised terms.'],
];
const PRIVACY = [
  ['What we collect', 'Account details (name, email, and optionally mobile number and city), what you save (favourites, collections, projects, budget plans), quotation requests, contact messages and recently viewed items.'],
  ['How we use it', 'To run your account, show your saved items, pass quotation requests to the right professionals, reply to messages and improve Veyra. We do not sell your personal data.'],
  ['Who can see it', 'Your saved items are private to your account. Administrators can see account details, quotation requests and messages so they can support you and manage the platform.'],
  ['Passwords', 'Passwords are never stored in plain text; they are stored as salted hashes.'],
  ['Where it is stored', 'In this version, data is stored in your browser. When the Veyra server is connected, it will be stored securely on that server instead.'],
  ['Your choices', 'You can edit your profile, clear your saved data or delete your account from Profile → Account & security. Contact us to ask about the data we hold.'],
];

function LegalPage({ title, lead, sections, crumb }) {
  return (
    <>
      <PageHeader eyebrow={`Last updated ${UPDATED}`} title={title} lead={lead} crumbs={[{ label: crumb }]} />
      <section className="section section--tight">
        <div className="container legal">
          <nav className="legal__toc" aria-label="Sections">
            {sections.map(([h], i) => (
              <a key={h} href={`#s${i + 1}`} onClick={(e) => { e.preventDefault(); document.getElementById(`s${i + 1}`)?.scrollIntoView({ behavior: 'smooth' }); }}>{i + 1}. {h}</a>
            ))}
          </nav>
          <div className="legal__body">
            {sections.map(([h, p], i) => (
              <section key={h} id={`s${i + 1}`}>
                <h2>{i + 1}. {h}</h2>
                <p>{p}</p>
              </section>
            ))}
            <p className="demo-note" style={{ marginTop: 32 }}>This is a starting template written for a student project, not legal advice. Have it reviewed before Veyra is used by the public. Questions? <Link to="/contact" style={{ textDecoration: 'underline', marginLeft: 4 }}>Contact us</Link>.</p>
          </div>
        </div>
      </section>
    </>
  );
}

export const Terms = () => <LegalPage title="Terms of Use" crumb="Terms of Use" lead="The rules for using Veyra, in plain language." sections={TERMS} />;
export const Privacy = () => <LegalPage title="Privacy Policy" crumb="Privacy Policy" lead="What we collect, why, and the choices you have." sections={PRIVACY} />;
