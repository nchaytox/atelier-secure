import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/auth/supabase/client";
import { persistSession } from "@/auth/session";
import { useAuth } from "@/auth/AuthProvider";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Mail, Lock, User } from "lucide-react";
import { authFormSchema } from "@/validation/auth";

interface AuthFormProps {
  onSuccess: () => void;
}

export const AuthForm = ({ onSuccess }: AuthFormProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { toast } = useToast();
  const { refreshProfile } = useAuth();

  const handleSubmit = async (mode: 'login' | 'signup') => {
    try {
      setIsLoading(true);
      
      // Validation
      const result = authFormSchema.safeParse({ email, password });
      if (!result.success) {
        toast({
          variant: "destructive",
          title: "Erreur de validation",
          description: result.error.errors[0].message,
        });
        return;
      }

      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/`,
          },
        });

        if (error) {
          if (error.message.includes('already registered')) {
            toast({
              variant: "destructive",
              title: "Compte existant",
              description: "Cette adresse email est déjà utilisée. Essayez de vous connecter.",
            });
          } else {
            throw error;
          }
          return;
        }

        toast({
          title: "Compte créé avec succès !",
          description: "Vous pouvez maintenant vous connecter.",
        });
        
        // Auto-login after successful signup
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) throw signInError;
        const { data: sessionData } = await supabase.auth.getSession();
        persistSession(sessionData.session ?? null);
        await refreshProfile();
        onSuccess();
        
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          if (error.message.includes('Invalid login credentials')) {
            toast({
              variant: "destructive",
              title: "Erreur de connexion",
              description: "Email ou mot de passe incorrect.",
            });
          } else {
            throw error;
          }
          return;
        }

        toast({
          title: "Connexion réussie !",
          description: "Bon retour sur WorkshopHub.",
        });
        const { data: sessionData } = await supabase.auth.getSession();
        persistSession(sessionData.session ?? null);
        await refreshProfile();
        onSuccess();
      }

    } catch (error: any) {
      console.error('Auth error:', error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Une erreur inattendue s'est produite.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-accent/5 p-4">
      <Card className="w-full max-w-md card-glass">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center mb-4">
            <User className="h-6 w-6 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold">WorkshopHub</CardTitle>
          <CardDescription>
            Accédez à votre compte pour gérer vos réservations
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="login">Se connecter</TabsTrigger>
              <TabsTrigger value="signup">S'inscrire</TabsTrigger>
            </TabsList>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="votre@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Mot de passe</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                    disabled={isLoading}
                  />
                </div>
              </div>

              <TabsContent value="login">
                <Button
                  onClick={() => handleSubmit('login')}
                  disabled={isLoading}
                  className="w-full bg-primary hover:bg-primary-hover text-primary-foreground"
                >
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  Se connecter
                </Button>
              </TabsContent>

              <TabsContent value="signup">
                <Button
                  onClick={() => handleSubmit('signup')}
                  disabled={isLoading}
                  className="w-full bg-gradient-primary text-white"
                >
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : null}
                  Créer un compte
                </Button>
              </TabsContent>
            </div>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};
