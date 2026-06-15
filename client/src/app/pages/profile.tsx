import { useEffect, useState } from "react";
import { Navbar } from "../components/layout/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import { Avatar, AvatarFallback } from "../components/ui/avatar";
import { BookOpen, Trophy, CheckCircle2, TrendingUp } from "lucide-react";
import { Link } from "react-router";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

export default function ProfilePage() {
  const { user } = useAuth();
  const [progressData, setProgressData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === "student") {
      api.get("/progress")
        .then(({ data }) => setProgressData(data))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  const initials = user?.email
    ? user.email.split("@")[0].slice(0, 2).toUpperCase()
    : "U";

  const totalCourses = progressData.length;
  const completedCourses = progressData.filter((c) => c.completed).length;
  const totalQuizzes = progressData.flatMap((c) => c.quizzes).length;
  const passedQuizzes = progressData
    .flatMap((c) => c.quizzes)
    .filter((q: any) => q.status === "passed").length;
  const avgProgress =
    totalCourses > 0
      ? Math.round(
          progressData.reduce((s, c) => s + c.progressPct, 0) / totalCourses
        )
      : 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto max-w-3xl px-4 py-10">
        <Card className="mb-8">
          <CardContent className="flex flex-col items-center gap-4 py-10 sm:flex-row sm:items-start sm:gap-8">
            <Avatar className="h-24 w-24 text-2xl">
              <AvatarFallback className="bg-primary text-primary-foreground text-3xl font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="text-center sm:text-left">
              <h1 className="mb-1 text-2xl font-bold">{user?.email}</h1>
              <Badge className="capitalize">{user?.role}</Badge>
              {user?.role === "student" && !loading && (
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div className="rounded-lg border border-border p-3 text-center">
                    <div className="text-2xl font-bold text-primary">{totalCourses}</div>
                    <div className="text-xs text-muted-foreground">Cours</div>
                  </div>
                  <div className="rounded-lg border border-border p-3 text-center">
                    <div className="text-2xl font-bold text-success">{completedCourses}</div>
                    <div className="text-xs text-muted-foreground">Terminés</div>
                  </div>
                  <div className="rounded-lg border border-border p-3 text-center">
                    <div className="text-2xl font-bold">{passedQuizzes}/{totalQuizzes}</div>
                    <div className="text-xs text-muted-foreground">QCM réussis</div>
                  </div>
                  <div className="rounded-lg border border-border p-3 text-center">
                    <div className="text-2xl font-bold">{avgProgress}%</div>
                    <div className="text-xs text-muted-foreground">Progression</div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {user?.role === "student" && !loading && progressData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" /> Mes cours
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {progressData.map((c) => (
                <Link
                  key={c.course._id}
                  to={`/student/course/${c.course._id}`}
                  className="block rounded-lg border border-border p-4 transition-colors hover:bg-accent"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="font-medium">{c.course.title}</h3>
                    {c.completed ? (
                      <Badge variant="success" className="flex items-center gap-1">
                        <Trophy className="h-3 w-3" /> Terminé
                      </Badge>
                    ) : (
                      <Badge variant="outline">{c.progressPct}%</Badge>
                    )}
                  </div>
                  <Progress value={c.progressPct} className="h-2" />
                  <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      {c.lessons.filter((l: any) => l.status === "completed").length}/
                      {c.lessons.length} leçons
                    </span>
                    <span className="flex items-center gap-1">
                      <TrendingUp className="h-3 w-3" />
                      {c.quizzes.filter((q: any) => q.status === "passed").length}/
                      {c.quizzes.length} QCM réussis
                    </span>
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>
        )}

        {user?.role === "admin" && (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Compte administrateur — accès à tous les outils de gestion.
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
