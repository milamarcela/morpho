import { Outlet } from "react-router-dom";
import { Footer } from "./components/layout/Footer";
import { Navbar } from "./components/layout/Navbar";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground selection:bg-primary selection:text-primary-foreground font-body">
      {/* Navbar fijo o superior */}
      <Navbar />

      {/* Contenido dinámico de las rutas */}
      <main className="flex-1 w-full">
        <Outlet />
      </main>

      {/* Footer al final */}
      <Footer />
    </div>
  );
}