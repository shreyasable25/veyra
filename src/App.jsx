import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import PageLoader from './components/common/PageLoader';
import Layout from './components/layout/Layout';
const Home = lazy(() => import('./pages/Home'));
const Explore = lazy(() => import('./pages/Explore'));
const RoomCategories = lazy(() => import('./pages/RoomCategories'));
const RoomDetail = lazy(() => import('./pages/RoomDetail'));
const Interiors = lazy(() => import('./pages/Interiors'));
const ModularKitchen = lazy(() => import('./pages/ModularKitchen'));
const Wardrobes = lazy(() => import('./pages/Wardrobes'));
const FlooringMaterials = lazy(() => import('./pages/FlooringMaterials'));
const WallsPaint = lazy(() => import('./pages/WallsPaint'));
const CeilingLighting = lazy(() => import('./pages/CeilingLighting'));
const DoorsPartitions = lazy(() => import('./pages/DoorsPartitions'));
const Furniture = lazy(() => import('./pages/Furniture'));
const ReadySolutions = lazy(() => import('./pages/ReadySolutions'));
const PackageDetail = lazy(() => import('./pages/PackageDetail'));
const MaterialComparison = lazy(() => import('./pages/MaterialComparison'));
const Vendors = lazy(() => import('./pages/Vendors'));
const VendorProfile = lazy(() => import('./pages/VendorProfile'));
const QuoteRequest = lazy(() => import('./pages/QuoteRequest'));
const DesignStudio = lazy(() => import('./pages/DesignStudio'));
const BudgetPlanner = lazy(() => import('./pages/BudgetPlanner'));
const Projects = lazy(() => import('./pages/Projects'));
const ProjectDetails = lazy(() => import('./pages/ProjectDetails'));
const Favorites = lazy(() => import('./pages/Favorites'));
const Collections = lazy(() => import('./pages/Collections'));
const CollectionDetail = lazy(() => import('./pages/CollectionDetail'));
const Transformations = lazy(() => import('./pages/Transformations'));
const SearchResults = lazy(() => import('./pages/SearchResults'));
const Profile = lazy(() => import('./pages/Profile'));
const ItemDetail = lazy(() => import('./pages/ItemDetail'));
const NotFound = lazy(() => import('./pages/NotFound'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Terms = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Terms })));
const Privacy = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Privacy })));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const Admin = lazy(() => import('./pages/Admin'));
import { RequireAuth, RequireAdmin, GuestOnly } from './components/auth/Guards';

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="explore" element={<Explore />} />
        <Route path="rooms" element={<RoomCategories />} />
        <Route path="rooms/:slug" element={<RoomDetail />} />
        <Route path="interiors" element={<Interiors />} />
        <Route path="interiors/:id" element={<ItemDetail type="interior" />} />
        <Route path="modular-kitchen" element={<ModularKitchen />} />
        <Route path="modular-kitchen/:id" element={<ItemDetail type="kitchen" />} />
        <Route path="wardrobes" element={<Wardrobes />} />
        <Route path="wardrobes/:id" element={<ItemDetail type="wardrobe" />} />
        <Route path="materials" element={<FlooringMaterials />} />
        <Route path="materials/:id" element={<ItemDetail type="material" />} />
        <Route path="walls-paint" element={<WallsPaint />} />
        <Route path="walls-paint/:id" element={<ItemDetail types={['wall', 'paint']} />} />
        <Route path="ceiling-lighting" element={<CeilingLighting />} />
        <Route path="ceiling-lighting/:id" element={<ItemDetail types={['ceiling', 'light']} />} />
        <Route path="doors-partitions" element={<DoorsPartitions />} />
        <Route path="doors-partitions/:id" element={<ItemDetail type="door" />} />
        <Route path="furniture" element={<Furniture />} />
        <Route path="furniture/:id" element={<ItemDetail type="furniture" />} />
        <Route path="ready-solutions" element={<ReadySolutions />} />
        <Route path="ready-solutions/:id" element={<PackageDetail />} />
        <Route path="compare" element={<MaterialComparison />} />
        <Route path="vendors" element={<Vendors />} />
        <Route path="vendors/:id" element={<VendorProfile />} />
        <Route path="quote" element={<QuoteRequest />} />
        <Route path="design-studio" element={<DesignStudio />} />
        <Route path="budget-planner" element={<BudgetPlanner />} />
        <Route path="transformations" element={<Transformations />} />
        <Route path="search" element={<SearchResults />} />
        <Route element={<GuestOnly />}>
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
        </Route>
        <Route element={<RequireAuth />}>
          <Route path="projects" element={<Projects />} />
          <Route path="projects/:id" element={<ProjectDetails />} />
          <Route path="favorites" element={<Favorites />} />
          <Route path="collections" element={<Collections />} />
          <Route path="collections/:id" element={<CollectionDetail />} />
          <Route path="profile" element={<Profile />} />
        </Route>
        <Route element={<RequireAdmin />}>
          <Route path="admin" element={<Admin />} />
        </Route>
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="terms" element={<Terms />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
    </Suspense>
  );
}
