import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { useNavigationTracker } from "../../hooks/useNavigationTracker";

export function PublicLayout() {
  useNavigationTracker();

  return (
    <div className="flex min-h-screen flex-col text-[#141413] dark:text-[#F5F5F4]">
      <Navbar />
      <main className="swiss-frame mx-auto w-full max-w-7xl flex-1 lg:border-x">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
