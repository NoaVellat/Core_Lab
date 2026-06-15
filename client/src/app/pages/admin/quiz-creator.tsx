import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { Navbar } from "../../components/layout/navbar";
import { Sidebar } from "../../components/layout/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Upload, Plus, Trash, Save, FileJson } from "lucide-react";
import { toast } from "sonner";
import api from "../../../services/api";

export default function QuizCreator() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [quizTitle, setQuizTitle] = useState("");
  const [courseId, setCourseId] = useState("");
  const [passingScore, setPassingScore] = useState(70);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [jsonPreview, setJsonPreview] = useState<any>(null);
  const [questions, setQuestions] = useState([
    {
      question: "",
      options: ["", "", "", ""],
      correctAnswer: 0,
    },
  ]);

  useEffect(() => {
    api.get('/courses').then(({ data }) => setCourses(data)).catch(() => {});
  }, []);

  const addQuestion = () => {
    setQuestions([
      ...questions,
      { question: "", options: ["", "", "", ""], correctAnswer: 0 },
    ]);
  };

  const removeQuestion = (index: number) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const updateQuestion = (index: number, field: string, value: any) => {
    const newQuestions = [...questions];
    newQuestions[index] = { ...newQuestions[index], [field]: value };
    setQuestions(newQuestions);
  };

  const updateOption = (qIndex: number, oIndex: number, value: string) => {
    const newQuestions = [...questions];
    newQuestions[qIndex].options[oIndex] = value;
    setQuestions(newQuestions);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    try {
      const parsed = JSON.parse(text);
      setJsonPreview(parsed);
      if (parsed.title) setQuizTitle(parsed.title);
      if (parsed.courseId) setCourseId(parsed.courseId);
      if (parsed.passingScore) setPassingScore(parsed.passingScore);
    } catch {
      toast.error('JSON invalide');
    }
    e.target.value = '';
  };

  const handleSave = async () => {
    if (!quizTitle || !courseId) {
      toast.error("Titre et cours sont requis");
      return;
    }
    setLoading(true);
    try {
      const payload = jsonPreview || {
        title: quizTitle,
        courseId,
        passingScore,
        questions: questions.map((q) => ({
          prompt: q.question,
          options: q.options,
          correctAnswers: [q.correctAnswer],
        })),
      };
      const formData = new FormData();
      if (jsonPreview) {
        const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
        formData.append('file', blob, 'quiz.json');
        formData.append('title', quizTitle);
        formData.append('courseId', courseId);
        formData.append('passingScore', String(passingScore));
        await api.post('/quizzes', formData);
      } else {
        await api.post('/quizzes', payload);
      }
      toast.success('QCM créé');
      navigate('/admin/courses');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Sidebar role="admin" />

      <main className="ml-64 p-8">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold">Créateur de QCM</h1>
          <p className="text-muted-foreground">Créez et gérez vos questionnaires</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Questions du QCM</CardTitle>
                    <CardDescription>
                      {questions.length} question{questions.length > 1 ? "s" : ""}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <input ref={fileInputRef} type="file" accept=".json,.csv" className="hidden" onChange={handleFileUpload} />
                    <Button variant="outline" size="sm" className="gap-2" onClick={() => fileInputRef.current?.click()}>
                      <FileJson className="h-4 w-4" />
                      Importer JSON/CSV
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {questions.map((q, qIndex) => (
                  <Card key={qIndex}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <Badge variant="outline">Question {qIndex + 1}</Badge>
                        {questions.length > 1 && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeQuestion(qIndex)}
                          >
                            <Trash className="h-4 w-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Question</label>
                        <Input
                          placeholder="Écrivez votre question..."
                          value={q.question}
                          onChange={(e) =>
                            updateQuestion(qIndex, "question", e.target.value)
                          }
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium">Réponses possibles</label>
                        <div className="space-y-2">
                          {q.options.map((option, oIndex) => (
                            <div key={oIndex} className="flex items-center gap-2">
                              <input
                                type="radio"
                                name={`correct-${qIndex}`}
                                checked={q.correctAnswer === oIndex}
                                onChange={() =>
                                  updateQuestion(qIndex, "correctAnswer", oIndex)
                                }
                                className="h-4 w-4"
                              />
                              <Input
                                placeholder={`Option ${oIndex + 1}`}
                                value={option}
                                onChange={(e) =>
                                  updateOption(qIndex, oIndex, e.target.value)
                                }
                              />
                            </div>
                          ))}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Sélectionnez la bonne réponse
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                <Button onClick={addQuestion} variant="outline" className="w-full gap-2">
                  <Plus className="h-4 w-4" />
                  Ajouter une question
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Informations du QCM</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Titre du QCM</label>
                  <Input placeholder="Ex: QCM Module 1" value={quizTitle} onChange={(e) => setQuizTitle(e.target.value)} />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Cours</label>
                  <select
                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                  >
                    <option value="">Sélectionner un cours</option>
                    {courses.map((c) => (
                      <option key={c._id} value={c._id}>{c.title}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Score de réussite (%)</label>
                  <Input type="number" placeholder="70" value={passingScore} onChange={(e) => setPassingScore(Number(e.target.value))} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-2 pt-6">
                <Button className="w-full gap-2" onClick={handleSave} disabled={loading}>
                  <Save className="h-4 w-4" />
                  {loading ? "Enregistrement..." : "Enregistrer le QCM"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
