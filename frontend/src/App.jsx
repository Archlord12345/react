import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { APropos } from './pages/APropos';
import { Babillard } from './pages/Babillard';
import { EvenementsEtNouvelles } from './pages/EvenementsEtNouvelles';
import { Personnels } from './pages/Personnels';
import { Direction } from './pages/Direction';
import { NosDiplomes } from './pages/NosDiplomes';
import { Brochure } from './pages/Brochure';
import { Cours } from './pages/Cours';
import { Programmes } from './pages/Programmes';
import { Recherche } from './pages/Recherche';
import { ProfilPersonnel } from './pages/ProfilPersonnel';
import { ArticleDetails } from './pages/ArticleDetails';

// Admin Pages
import { AdminLayout } from './layouts/AdminLayout';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminArticles } from './pages/admin/AdminArticles';
import { AdminPersonnels } from './pages/admin/AdminPersonnels';
import { AdminRecherche } from './pages/admin/AdminRecherche';
import { AdminEtudes } from './pages/admin/AdminEtudes';
import { AdminSettings } from './pages/admin/AdminSettings';
import { AdminBrochures } from './pages/admin/AdminBrochures';
import { AdminLogin } from './pages/admin/AdminLogin';
import { AdminSucces } from './pages/admin/AdminSucces';
import { AdminDebouches } from './pages/admin/AdminDebouches';
import { AdminComptes } from './pages/admin/AdminComptes';
import { AdminLaboratoire } from './pages/admin/AdminLaboratoire';
import { AdminJury } from './pages/admin/AdminJury';
import { AdminAccueil } from './pages/admin/AdminAccueil';
import { RequireAdmin } from './components/admin/RequireAdmin';

function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/a-propos" element={<APropos />} />
          <Route path="/direction" element={<Direction />} />
          <Route path="/nos-diplomes" element={<NosDiplomes />} />
          <Route path="/brochure" element={<Brochure />} />
          <Route path="/babillard" element={<Babillard />} />
          <Route path="/evenements-et-nouvelles" element={<EvenementsEtNouvelles />} />
          <Route path="/article/:id" element={<ArticleDetails />} />
          <Route path="/enseignants-permanents" element={<Personnels type="permanents" />} />
          <Route path="/personnel/:id" element={<ProfilPersonnel />} />
          <Route path="/cours-et-horaire" element={<Cours />} />
          <Route path="/programmes-de-1er-cycle" element={<Programmes type="1er-cycle" />} />
          <Route path="/programmes-de-cycle-superieur" element={<Programmes type="cycle-superieur" />} />
          <Route path="/axes-de-recherche" element={<Recherche type="axes" />} />
          <Route path="/centres-et-instituts" element={<Recherche type="centres" />} />
          <Route path="/publications" element={<Recherche type="publications" />} />
          <Route path="/seminaires-et-colloques" element={<Recherche type="seminaires" />} />
          <Route path="/theses-et-memoires" element={<Recherche type="theses" />} />

          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<RequireAdmin />}>
            <Route element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="articles" element={<AdminArticles />} />
              <Route path="personnels" element={<AdminPersonnels />} />
              <Route path="recherche" element={<AdminRecherche />} />
              <Route path="etudes" element={<AdminEtudes />} />
              <Route path="settings" element={<AdminSettings />} />
              <Route path="brochures" element={<AdminBrochures />} />
              <Route path="succes" element={<AdminSucces />} />
              <Route path="debouches" element={<AdminDebouches />} />
              <Route path="comptes" element={<AdminComptes />} />
              <Route path="laboratoire" element={<AdminLaboratoire />} />
              <Route path="direction" element={<AdminJury />} />
              <Route path="accueil" element={<AdminAccueil />} />
            </Route>
          </Route>

          <Route path="*" element={<div className="container py-5"><h2>Page non trouvée</h2></div>} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
