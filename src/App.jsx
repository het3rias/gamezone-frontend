import { Outlet, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { categoriasService } from './api/servicios.js';
import useCarga from './utils/useCarga.js';
import Home from './pages/Home.jsx';
import Productos from './pages/Productos.jsx';
import ProductoDetalle from './pages/ProductoDetalle.jsx';
import Categorias from './pages/Categorias.jsx';
import Ofertas from './pages/Ofertas.jsx';
import Nosotros from './pages/Nosotros.jsx';
import { Blog, BlogDetalle } from './pages/Blog.jsx';
import Contacto from './pages/Contacto.jsx';
import Login from './pages/Login.jsx';
import Registro from './pages/Registro.jsx';
import Carrito from './pages/Carrito.jsx';
import Checkout from './pages/Checkout.jsx';
import { CompraOk, CompraError, PagoFallido } from './pages/Compra.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import { ProductosAdmin, ProductoVer, ProductoForm } from './pages/admin/Productos.jsx';
import CategoriasAdmin from './pages/admin/Categorias.jsx';
import { UsuariosAdmin, UsuarioAdminForm } from './pages/admin/Usuarios.jsx';
import { OrdenesAdmin, OrdenDetalle } from './pages/admin/Ordenes.jsx';
import Perfil from './pages/admin/Perfil.jsx';

function TiendaLayout() {
  const { datos } = useCarga(() => categoriasService.listar(), []);
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar categorias={datos || []} />
      <div className="flex-grow-1"><Outlet /></div>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<TiendaLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/productos" element={<Productos />} />
        <Route path="/productos/:id" element={<ProductoDetalle />} />
        <Route path="/categorias" element={<Categorias />} />
        <Route path="/ofertas" element={<Ofertas />} />
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:id" element={<BlogDetalle />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/iniciar-sesion" element={<Login />} />
        <Route path="/crear-cuenta" element={<Registro />} />
        <Route path="/carrito" element={<Carrito />} />
        <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
        <Route path="/compra-exitosa" element={<CompraOk />} />
        <Route path="/pago-fallido" element={<PagoFallido />} />
        <Route path="/compra-fallida" element={<ProtectedRoute><CompraError /></ProtectedRoute>} />
      </Route>

      <Route path="/admin" element={<ProtectedRoute roles={['ADMIN', 'VENDEDOR']}><AdminLayout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="productos" element={<ProductosAdmin />} />
        <Route path="productos/nuevo" element={<ProtectedRoute roles={['ADMIN']}><ProductoForm /></ProtectedRoute>} />
        <Route path="productos/:id" element={<ProductoVer />} />
        <Route path="productos/:id/editar" element={<ProtectedRoute roles={['ADMIN']}><ProductoForm /></ProtectedRoute>} />
        <Route path="ordenes" element={<OrdenesAdmin />} />
        <Route path="ordenes/:id" element={<OrdenDetalle />} />
        <Route path="categorias" element={<ProtectedRoute roles={['ADMIN']}><CategoriasAdmin /></ProtectedRoute>} />
        <Route path="usuarios" element={<ProtectedRoute roles={['ADMIN']}><UsuariosAdmin /></ProtectedRoute>} />
        <Route path="usuarios/nuevo" element={<ProtectedRoute roles={['ADMIN']}><UsuarioAdminForm /></ProtectedRoute>} />
        <Route path="usuarios/:id/editar" element={<ProtectedRoute roles={['ADMIN']}><UsuarioAdminForm /></ProtectedRoute>} />
        <Route path="perfil" element={<Perfil />} />
      </Route>

      <Route path="*" element={<main className="container my-5 text-center"><h1>404</h1><p>Página no encontrada.</p></main>} />
    </Routes>
  );
}
