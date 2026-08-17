import { Outlet } from "react-router-dom";
import { Toaster } from "sonner";
import { Navbar } from "./components/layout/Navbar";
import { Footer } from "./components/layout/Footer";

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <Toaster
        position="top-right"
        toastOptions={{
          classNames: {
            toast: "bg-card! text-foreground! border-border!",
            title: "font-medium",
            description: "text-muted-foreground!",
          },
        }}
      />
    </div>
  );
}

export default App;