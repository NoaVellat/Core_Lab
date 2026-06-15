import { useState, useEffect } from "react";
import { Navbar } from "../../components/layout/navbar";
import { Sidebar } from "../../components/layout/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { Progress } from "../../components/ui/progress";
import { Search, BookOpen, Trophy } from "lucide-react";
import { Link } from "react-router";
import api from "../../../services/api";

export default function CourseCatalog() {
  const [searchTerm, setSearchTerm] = useState("");
  const [courses, setCourses] = useState<any[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, number>>({});
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    api.get('/courses').then(({ data }) => setCourses(data)).catch(() => {});
    api.get('/progress').then(({ data }) => {
      const map: Record<string, number> = {};
      const cmap: Record<string, boolean> = {};
      data.forEach((c: any) => {
        map[c.course._id] = c.progressPct;
        cmap[c.course._id] = c.completed;
      });
      setProgressMap(map);
      setCompletedMap(cmap);
    }).catch(() => {});
  }, []);

  const filteredCourses = courses.filter((course) =>
    course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (course.description || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Sidebar role="student" />

      <main className="ml-64 p-8">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold">Catalogue des cours</h1>
          <p className="text-muted-foreground">Explorez et inscrivez-vous à de nouveaux cours</p>
        </div>

        <div className="mb-8">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Rechercher un cours..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {filteredCourses.length === 0 && (
          <p className="text-sm text-muted-foreground">Aucun cours disponible.</p>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => {
            const progress = progressMap[course._id] ?? 0;
            const done = completedMap[course._id] ?? false;
            return (
              <Card key={course._id} className={`flex flex-col ${done ? 'border-success/50' : ''}`}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <CardTitle>{course.title}</CardTitle>
                      <CardDescription className="mt-1">{course.description}</CardDescription>
                    </div>
                    {done && (
                      <div className="flex shrink-0 items-center gap-1 rounded-full bg-success/10 px-2 py-1 text-xs font-medium text-success">
                        <Trophy className="h-3 w-3" /> Terminé
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="flex-1">
                  <div className="mb-4 flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <BookOpen className="h-4 w-4" />
                      <span>{course.lessons?.length || 0} leçons</span>
                    </div>
                  </div>

                  <div className="mb-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Progression</span>
                      <span className="font-medium">{progress}%</span>
                    </div>
                    <Progress value={progress} />
                  </div>

                  <Link to={`/student/course/${course._id}`}>
                    <Button className="w-full" variant={done ? "outline" : "default"}>
                      {done ? "Revoir" : progress > 0 ? "Continuer" : "Commencer"}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </main>
    </div>
  );
}
