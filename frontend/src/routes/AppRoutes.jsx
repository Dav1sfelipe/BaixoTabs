import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { Spinner } from '../components/States.jsx';
import { PublicLayout } from '../layouts/PublicLayout.jsx';
import Home from '../pages/Home.jsx';
import NotFound from '../pages/NotFound.jsx';
import { RequireAuth } from './guards.jsx';

const Songs = lazy(() => import('../pages/Songs.jsx'));
const Song = lazy(() => import('../pages/Song.jsx'));
const Artists = lazy(() => import('../pages/Artists.jsx'));
const Artist = lazy(() => import('../pages/Artist.jsx'));
const Genres = lazy(() => import('../pages/Genres.jsx'));
const Search = lazy(() => import('../pages/Search.jsx'));
const Favorites = lazy(() => import('../pages/Favorites.jsx'));
const About = lazy(() => import('../pages/About.jsx'));
const Profile = lazy(() => import('../pages/Profile.jsx'));
const Login = lazy(() => import('../pages/Login.jsx'));
const Register = lazy(() => import('../pages/Register.jsx'));
const ForgotPassword = lazy(() => import('../pages/ForgotPassword.jsx'));
const ResetPassword = lazy(() => import('../pages/ResetPassword.jsx'));

// O painel fica em arquivos separados: visitantes nao baixam esse codigo.
const AdminLayout = lazy(() => import('../layouts/AdminLayout.jsx'));
const Dashboard = lazy(() => import('../pages/admin/Dashboard.jsx'));
const Statistics = lazy(() => import('../pages/admin/Statistics.jsx'));
const AdminSongs = lazy(() => import('../pages/admin/AdminSongs.jsx'));
const SongEditor = lazy(() => import('../pages/admin/SongEditor.jsx'));
const AdminArtists = lazy(() => import('../pages/admin/AdminArtists.jsx'));
const AdminAlbums = lazy(() => import('../pages/admin/AdminAlbums.jsx'));
const AdminGenres = lazy(() => import('../pages/admin/AdminGenres.jsx'));
const AdminUsers = lazy(() => import('../pages/admin/AdminUsers.jsx'));

function ScrollManager() {
  const { pathname, hash } = useLocation();
  const type = useNavigationType();
  useEffect(() => {
    if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView(), 150);
    else if (type !== 'POP') window.scrollTo(0, 0);
  }, [pathname, hash, type]);
  return null;
}

export function AppRoutes() {
  return (
    <>
      <ScrollManager />
      <Suspense fallback={<Spinner />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="musicas" element={<Songs />} />
            <Route path="musicas/:slug" element={<Song />} />
            <Route path="artistas" element={<Artists />} />
            <Route path="artistas/:slug" element={<Artist />} />
            <Route path="generos" element={<Genres />} />
            <Route path="busca" element={<Search />} />
            <Route path="sobre" element={<About />} />
            <Route path="entrar" element={<Login />} />
            <Route path="cadastro" element={<Register />} />
            <Route path="recuperar-senha" element={<ForgotPassword />} />
            <Route path="redefinir-senha" element={<ResetPassword />} />
            <Route element={<RequireAuth />}>
              <Route path="favoritos" element={<Favorites />} />
              <Route path="perfil" element={<Profile />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route element={<RequireAuth admin />}>
            <Route path="admin" element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="musicas" element={<AdminSongs />} />
              <Route path="musicas/nova" element={<SongEditor key="nova" />} />
              <Route path="musicas/:id" element={<SongEditor />} />
              <Route path="artistas" element={<AdminArtists />} />
              <Route path="albuns" element={<AdminAlbums />} />
              <Route path="generos" element={<AdminGenres />} />
              <Route path="usuarios" element={<AdminUsers />} />
              <Route path="estatisticas" element={<Statistics />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
