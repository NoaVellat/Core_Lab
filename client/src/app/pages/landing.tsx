import { ArrowRight, BookOpen, Users, TrendingUp, Award, CheckCircle2 } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Link } from "react-router";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted">
      <header className="border-b border-border bg-background/95 backdrop-blur">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-xl font-bold text-primary-foreground">C</span>
            </div>
            <span className="text-xl font-bold">CORELAB</span>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/login">
              <Button variant="outline">Se connecter</Button>
            </Link>
            <Link to="/register">
              <Button>S'inscrire</Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="container mx-auto px-4 py-24 text-center">
        <div className="mx-auto max-w-3xl">
          <h1 className="mb-6 text-5xl font-bold tracking-tight">
            La plateforme d'apprentissage moderne pour votre réussite
          </h1>
          <p className="mb-8 text-xl text-muted-foreground">
            CORELAB transforme l'éducation avec une plateforme intuitive, des cours interactifs et un suivi personnalisé de votre progression.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/register">
              <Button size="lg" className="gap-2">
                Commencer maintenant <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Button size="lg" variant="outline">
              Découvrir la démo
            </Button>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16">
        <div className="grid gap-8 md:grid-cols-3">
          <Card>
            <CardHeader>
              <BookOpen className="mb-4 h-12 w-12 text-primary" />
              <CardTitle>Cours Interactifs</CardTitle>
              <CardDescription>
                Des leçons riches en contenu avec vidéos, images et exercices pratiques
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <TrendingUp className="mb-4 h-12 w-12 text-primary" />
              <CardTitle>Suivi de Progression</CardTitle>
              <CardDescription>
                Visualisez votre évolution avec des graphiques détaillés et des statistiques en temps réel
              </CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Award className="mb-4 h-12 w-12 text-primary" />
              <CardTitle>Évaluations QCM</CardTitle>
              <CardDescription>
                Testez vos connaissances avec des quiz adaptatifs et obtenez des feedbacks instantanés
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-12 text-center text-3xl font-bold">Pourquoi choisir CORELAB ?</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {[
              "Interface moderne et intuitive",
              "Suivi personnalisé de progression",
              "Cours accessibles 24/7",
              "Notifications en temps réel",
              "Évaluations automatisées",
              "Tableaux de bord analytiques",
            ].map((feature) => (
              <div key={feature} className="flex items-start gap-3">
                <CheckCircle2 className="h-6 w-6 text-success shrink-0" />
                <span className="text-lg">{feature}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16">
        <h2 className="mb-12 text-center text-3xl font-bold">Nos statistiques</h2>
        <div className="grid gap-8 md:grid-cols-3">
          <Card>
            <CardContent className="pt-6 text-center">
              <div className="mb-2 text-4xl font-bold text-primary">10,000+</div>
              <div className="text-muted-foreground">Étudiants actifs</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 text-center">
              <div className="mb-2 text-4xl font-bold text-primary">500+</div>
              <div className="text-muted-foreground">Cours disponibles</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 text-center">
              <div className="mb-2 text-4xl font-bold text-primary">95%</div>
              <div className="text-muted-foreground">Taux de satisfaction</div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="bg-primary py-16 text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="mb-4 text-3xl font-bold">Prêt à commencer ?</h2>
          <p className="mb-8 text-lg opacity-90">
            Rejoignez des milliers d'étudiants qui transforment leur apprentissage avec CORELAB
          </p>
          <Link to="/login">
            <Button size="lg" variant="secondary" className="gap-2">
              Créer mon compte <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>

      <footer className="border-t border-border py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>&copy; 2026 CORELAB. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
}
