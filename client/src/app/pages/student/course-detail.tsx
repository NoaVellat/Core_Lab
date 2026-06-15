import { useState, useEffect } from "react";
import { useParams, Link } from "react-router";
import { Navbar } from "../../components/layout/navbar";
import { Sidebar } from "../../components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Progress } from "../../components/ui/progress";
import { BookOpen, CheckCircle2, Lock, PlayCircle, FileText, Trophy } from "lucide-react";
import api from "../../../services/api";

export default function CourseDetail() {
  const { id } = useParams();
  const [courseProgress, setCourseProgress] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/progress').then(({ data }) => {
      const found = data.find((c: any) => c.course._id === id);
      setCourseProgress(found || null);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return null;
  if (!courseProgress) return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Sidebar role="student" />
      <main className="ml-64 p-8">
        <Link to="/student/courses"><Button variant="ghost" className="mb-4">← Retour aux cours</Button></Link>
        <p className="text-muted-foreground">Cours introuvable ou non inscrit.</p>
      </main>
    </div>
  );

  const { course, lessons, quizzes, progressPct, completed } = courseProgress;

  const getQuizForLesson = (lessonId: string) =>
    quizzes.find((q: any) => q.quiz.lesson === lessonId);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Sidebar role="student" />

      <main className="ml-64 p-8">
        <div className="mb-6">
          <Link to="/student/courses">
            <Button variant="ghost" className="mb-4">← Retour aux cours</Button>
          </Link>
        </div>

        {completed && (
          <div className="mb-6 flex items-center gap-4 rounded-xl border-2 border-success/40 bg-success/5 p-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-success/15">
              <Trophy className="h-7 w-7 text-success" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-success">Félicitations, cours terminé !</h3>
              <p className="text-sm text-muted-foreground">
                Vous avez complété toutes les leçons et réussi tous les QCM de ce cours.
              </p>
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-3xl">{course.title}</CardTitle>
                {course.description && (
                  <p className="text-base text-muted-foreground">{course.description}</p>
                )}
              </CardHeader>
              <CardContent>
                <div className="mb-4 flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4" />
                    <span>{lessons.length} leçons</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    <span>{quizzes.length} QCM</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Votre progression</span>
                    <span className="font-medium">{progressPct}%</span>
                  </div>
                  <Progress value={progressPct} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Contenu du cours</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {lessons.length === 0 && (
                  <p className="text-sm text-muted-foreground">Aucune leçon pour le moment.</p>
                )}
                {lessons.map((lesson: any) => {
                  const isLocked = lesson.status === 'locked';
                  const isCompleted = lesson.status === 'completed';
                  const Icon = isLocked ? Lock : isCompleted ? CheckCircle2 : PlayCircle;
                  const quiz = getQuizForLesson(lesson._id);

                  return (
                    <div key={lesson._id}>
                      <Link
                        to={isLocked ? '#' : `/student/lesson/${lesson._id}`}
                        className={`flex items-center justify-between rounded-lg p-3 transition-colors ${
                          isLocked
                            ? 'cursor-not-allowed bg-muted/50 opacity-50'
                            : 'hover:bg-accent'
                        }`}
                        onClick={(e) => { if (isLocked) e.preventDefault(); }}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className={`h-5 w-5 ${
                            isCompleted ? 'text-success' :
                            isLocked ? 'text-muted-foreground' : 'text-primary'
                          }`} />
                          <span className="font-medium">{lesson.title}</span>
                        </div>
                        {isCompleted && <Badge variant="success">Terminé</Badge>}
                        {isLocked && <Badge variant="outline">Verrouillé</Badge>}
                      </Link>

                      {quiz && (
                        <Link
                          to={isLocked ? '#' : `/student/quiz/${quiz.quiz._id}`}
                          className={`ml-8 flex items-center justify-between rounded-lg p-3 transition-colors ${
                            isLocked
                              ? 'cursor-not-allowed bg-muted/50 opacity-50'
                              : 'hover:bg-accent'
                          }`}
                          onClick={(e) => { if (isLocked) e.preventDefault(); }}
                        >
                          <div className="flex items-center gap-3">
                            <FileText className={`h-5 w-5 ${
                              quiz.status === 'passed' ? 'text-success' :
                              quiz.status === 'failed' ? 'text-destructive' : 'text-warning'
                            }`} />
                            <span className="font-medium">{quiz.quiz.title}</span>
                          </div>
                          {quiz.status === 'passed' && <Badge variant="success">Réussi</Badge>}
                          {quiz.status === 'failed' && <Badge variant="destructive">Échoué</Badge>}
                          {quiz.status === 'not_attempted' && <Badge variant="outline">À faire</Badge>}
                        </Link>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Prochaine leçon</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {(() => {
                  const next = lessons.find((l: any) => l.status === 'available');
                  if (!next) return <p className="text-sm text-muted-foreground">Toutes les leçons sont terminées ou verrouillées.</p>;
                  return (
                    <>
                      <div>
                        <h4 className="mb-1 font-medium">{next.title}</h4>
                      </div>
                      <Link to={`/student/lesson/${next._id}`}>
                        <Button className="w-full gap-2">
                          <PlayCircle className="h-5 w-5" />
                          Commencer la leçon
                        </Button>
                      </Link>
                    </>
                  );
                })()}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
