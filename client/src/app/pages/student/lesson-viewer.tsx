import { useState, useEffect } from "react";
import { useParams, Link } from "react-router";
import { Navbar } from "../../components/layout/navbar";
import { Card, CardContent } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { ChevronLeft } from "lucide-react";
import api from "../../../services/api";

export default function LessonViewer() {
  const { id } = useParams();
  const [lesson, setLesson] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/lessons/${id}`)
      .then(({ data }) => setLesson(data))
      .catch((err) => {
        setError(err.response?.status === 403
          ? "Cette leçon n'est pas encore disponible."
          : "Leçon introuvable.");
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return null;

  if (error) return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto max-w-4xl px-4 py-8">
        <p className="text-muted-foreground">{error}</p>
      </main>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="sticky top-16 z-40 border-b border-border bg-background/95 backdrop-blur">
        <div className="container mx-auto flex items-center gap-4 px-4 py-3">
          <Link to={lesson.course ? `/student/course/${lesson.course}` : '/student/courses'}>
            <Button variant="ghost" size="sm">
              <ChevronLeft className="h-4 w-4 mr-1" />
              Retour au cours
            </Button>
          </Link>
          <div>
            <h3 className="font-semibold">{lesson.title}</h3>
          </div>
        </div>
      </div>

      <main className="container mx-auto max-w-4xl px-4 py-8">
        <Card>
          <CardContent className="p-8">
            <div
              className="prose prose-slate max-w-none dark:prose-invert"
              dangerouslySetInnerHTML={{ __html: lesson.htmlContent }}
            />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
