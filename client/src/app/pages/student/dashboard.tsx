import { useEffect, useState } from "react";
import { Navbar } from "../../components/layout/navbar";
import { Sidebar } from "../../components/layout/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Progress } from "../../components/ui/progress";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { BookOpen, TrendingUp, ArrowRight, CheckCircle2, Trophy } from "lucide-react";
import { Link } from "react-router";
import api from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [progressData, setProgressData] = useState<any[]>([]);

  useEffect(() => {
    api.get('/progress').then(({ data }) => setProgressData(data)).catch(() => {});
  }, []);

  const totalProgress = progressData.length > 0
    ? Math.round(progressData.reduce((sum, c) => sum + c.progressPct, 0) / progressData.length)
    : 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Sidebar role="student" />

      <main className="ml-64 p-8">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold">Tableau de bord</h1>
          <p className="text-muted-foreground">Bonjour {user?.email} ! Voici votre progression.</p>
        </div>

        <div className="mb-8 grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Cours en cours</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{progressData.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Progression globale</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalProgress}%</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Cours terminés</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {progressData.filter((c) => c.completed).length}
              </div>
              <p className="text-xs text-muted-foreground">
                sur {progressData.length} cours
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Mes cours en cours</CardTitle>
              <CardDescription>Continuez là où vous vous êtes arrêté</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {progressData.length === 0 && <p className="text-sm text-muted-foreground">Aucun cours en cours</p>}
              {progressData.map((c) => (
                <div key={c.course._id} className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium">{c.course.title}</h4>
                    </div>
                    <Badge variant="outline">{c.progressPct}%</Badge>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Progression</span>
                      <span className="font-medium">{c.progressPct}%</span>
                    </div>
                    <Progress value={c.progressPct} indicatorClassName="bg-primary" />
                  </div>
                  <Link to={`/student/course/${c.course._id}`}>
                    <Button variant="ghost" size="sm" className="gap-2">
                      Continuer <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Activité récente</CardTitle>
                <CardDescription>Vos dernières actions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {progressData.flatMap((c) => c.quizzes.filter((q: any) => q.status !== 'not_attempted')).length === 0 ? (
                  <p className="text-sm text-muted-foreground">Aucune activité récente</p>
                ) : progressData.flatMap((c) =>
                  c.quizzes.filter((q: any) => q.status !== 'not_attempted').map((q: any, i: number) => (
                    <div key={i} className="flex items-start gap-4 border-b border-border pb-4 last:border-0 last:pb-0">
                      <div className={`rounded-full p-2 ${q.status === 'passed' ? 'bg-success/10' : 'bg-destructive/10'}`}>
                        <CheckCircle2 className={`h-4 w-4 ${q.status === 'passed' ? 'text-success' : 'text-destructive'}`} />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium">{q.quiz.title}</h4>
                        <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                          <span>{c.course.title}</span>
                          <span>•</span>
                          <span>{q.status === 'passed' ? 'Réussi' : 'Échoué'}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
