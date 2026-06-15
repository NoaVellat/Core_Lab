import { useEffect, useState } from "react";
import { Navbar } from "../../components/layout/navbar";
import { Sidebar } from "../../components/layout/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Users, BookOpen, TrendingUp, Activity } from "lucide-react";
import api from "../../../services/api";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ users: 0, courses: 0, passRate: 0, attempts: 0 });
  const [results, setResults] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      api.get('/users'),
      api.get('/courses'),
      api.get('/admin/results'),
    ]).then(([usersRes, coursesRes, resultsRes]) => {
      const attempts = resultsRes.data;
      const passed = attempts.filter((a: any) => a.passed).length;
      const passRate = attempts.length > 0 ? Math.round((passed / attempts.length) * 100) : 0;
      setStats({ users: usersRes.data.length, courses: coursesRes.data.length, passRate, attempts: attempts.length });
      setResults(attempts.slice(0, 10));
    }).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Sidebar role="admin" />

      <main className="ml-64 p-8">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold">Tableau de bord administrateur</h1>
          <p className="text-muted-foreground">Vue d'ensemble de la plateforme CORELAB</p>
        </div>

        <div className="mb-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total étudiants</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.users}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Cours actifs</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.courses}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Taux de réussite</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.passRate}%</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Tentatives QCM</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.attempts}</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Derniers résultats QCM</CardTitle>
            <CardDescription>Tentatives récentes des étudiants</CardDescription>
          </CardHeader>
          <CardContent>
            {results.length === 0 ? (
              <p className="text-muted-foreground text-sm">Aucun résultat pour le moment</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="pb-3 text-left font-medium">Étudiant</th>
                      <th className="pb-3 text-left font-medium">QCM</th>
                      <th className="pb-3 text-left font-medium">Score</th>
                      <th className="pb-3 text-left font-medium">Résultat</th>
                      <th className="pb-3 text-left font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.map((r: any, i) => (
                      <tr key={i} className="border-b border-border">
                        <td className="py-3">{r.student?.email || 'Inconnu'}</td>
                        <td className="py-3">{r.quiz?.title || 'QCM'}</td>
                        <td className="py-3">{r.score}%</td>
                        <td className="py-3">
                          <Badge variant={r.passed ? "success" : "destructive"}>
                            {r.passed ? "Réussi" : "Échoué"}
                          </Badge>
                        </td>
                        <td className="py-3 text-muted-foreground">{new Date(r.createdAt).toLocaleDateString('fr-FR')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
