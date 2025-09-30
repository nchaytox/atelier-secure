import { Button } from "@/components/ui/button";
import { Calendar, LogOut, User as UserIcon } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/auth/AuthProvider";

export const Header = () => {
  const navigate = useNavigate();
  const { user, profile, isAuthenticated, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    navigate("/login");
  };

  return (
    <header className="bg-white border-b border-border sticky top-0 z-50 backdrop-blur-sm bg-white/95">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <button type="button" className="flex items-center space-x-2" onClick={() => navigate("/") }>
          <Calendar className="h-8 w-8 text-primary" />
          <span className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            WorkshopHub
          </span>
        </button>

        <nav className="flex items-center space-x-4">
          {isAuthenticated && user ? (
            <>
              <Button
                variant="ghost"
                onClick={() => navigate("/me/bookings")}
                className="text-foreground hover:text-primary"
              >
                Mes réservations
              </Button>

              {profile?.role === "admin" && (
                <Button
                  variant="ghost"
                  onClick={() => navigate("/admin")}
                  className="text-foreground hover:text-primary"
                >
                  Administration
                </Button>
              )}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-10 w-10 rounded-full">
                    <UserIcon className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem className="flex items-center space-x-2">
                    <UserIcon className="h-4 w-4" />
                    <span>{user.email}</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={handleSignOut}
                    className="flex items-center space-x-2 text-destructive"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Se déconnecter</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center space-x-2">
              <Button
                variant="ghost"
                onClick={() => navigate("/login")}
                className="text-foreground hover:text-primary"
              >
                Se connecter
              </Button>
              <Button
                onClick={() => navigate("/login?mode=signup")}
                className="bg-primary hover:bg-primary-hover text-primary-foreground"
              >
                S'inscrire
              </Button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};
