import { useState, useEffect } from "react";
import { Navbar } from "../../components/layout/navbar";
import { Sidebar } from "../../components/layout/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Progress } from "../../components/ui/progress";
import { Badge } from "../../components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Trophy, Target, TrendingUp } from "lucide-react";
import api from "../../../services/api";

export default function StudentProgress() {
  const [progressData, setProgressData] = useState<any[]>([]);

  useEffect(() => {
    api.get('/progress').then(({ data }) => setProgressData(data)).catch(() => {});
  }, []);

  const totalCourses = progressData.length;
  const completedCourses = progressData.filter((c) => c.progressPct === 100).length;
  const avgProgress = totalCourses > 0
    ? Math.round(progressData.reduce((sum, c) => sum + c.progressPct, 0) / totalCourses)
    : 0;

  const allAttempts = progressData.flatMap((c) =>
    c.quizzes.filter((q: any) => q.status !== 'not_attempted').map((q: any) => ({
      quiz: q.quiz.title,
      score: q.score ?? 0,
    }))
  );

  const passedQuizzes = progressData.flatMap((c) =>
    c.quizzes.filter((q: any) => q.status === 'passed')
  ).length;
  const totalAttempted = allAttempts.length;
  const avgScore = totalAttempted > 0
    ? Math.round(allAttempts.reduce((sum, a) => sum + a.score, 0) / totalAttempted)
    : 0;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Sidebar role="student" />

      <main className="ml-64 p-8">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold">Ma progression</h1>
          <p className="text-muted-foreground">Suivez votre évolution et vos performances</p>
        </div>

        <div className="mb-8 grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Cours complétés</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completedCourses} / {totalCourses}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Moyenne générale</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgScore}%</div>
              <p className="text-xs text-muted-foreground">{passedQuizzes} quiz réussi{passedQuizzes !== 1 ? 's' : ''}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Progression globale</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgProgress}%</div>
            </CardContent>
          </Card>
        </div>

        {allAttempts.length > 0 && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Résultats des quiz</CardTitle>
              <CardDescription>Scores de vos tentatives</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={allAttempts.slice(-10)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="quiz" stroke="var(--color-muted-foreground)" tick={{ fontSize: 11 }} />
                  <YAxis stroke="var(--color-muted-foreground)" domain={[0, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--color-card)',
                      border: '1px solid var(--color-border)',
                      borderRadius: '0.5rem',
                    }}
                  />
                  <Bar dataKey="score" fill="var(--color-success)" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Détails par cours</CardTitle>
            <CardDescription>Progression détaillée de chaque cours</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {progressData.length === 0 && (
              <p className="text-sm text-muted-foreground">Aucun cours inscrit.</p>
            )}
            {progressData.map((c) => {
              const passed = c.quizzes.filter((q: any) => q.status === 'passed').length;
              const total = c.quizzes.length;
              return (
                <div key={c.course._id} className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium">{c.course.title}</h4>
                      <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                        <span>Quiz réussis : {passed} / {total}</span>
                        <Badge variant={c.progressPct === 100 ? 'success' : 'default'}>
                          {c.progressPct === 100 ? 'Terminé' : 'En cours'}
                        </Badge>
                      </div>
                    </div>
                    <span className="text-2xl font-bold">{c.progressPct}%</span>
                  </div>
                  <Progress value={c.progressPct} />
                </div>
              );
            })}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
