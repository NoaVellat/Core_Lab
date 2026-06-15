import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { Navbar } from "../../components/layout/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Progress } from "../../components/ui/progress";
import { Badge } from "../../components/ui/badge";
import * as RadioGroup from "@radix-ui/react-radio-group";
import { XCircle, Trophy, CheckCircle2, XIcon } from "lucide-react";
import { toast } from "sonner";
import api from "../../../services/api";

type ReviewItem = {
  prompt: string;
  options: string[];
  correctAnswers: number[];
  chosen: number;
  correct: boolean;
};

type Result = {
  score: number;
  passed: boolean;
  passingScore: number;
  review: ReviewItem[];
};

export default function QuizPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showReview, setShowReview] = useState(false);

  useEffect(() => {
    api.get(`/quizzes/${id}`)
      .then(({ data }) => setQuiz(data))
      .catch(() => toast.error('Quiz introuvable'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading || !quiz) return null;

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const answers = quiz.questions.map((_: any, i: number) => selectedAnswers[i] ?? -1);
      const { data } = await api.post(`/quizzes/${id}/attempt`, { answers });
      setResult(data);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de la soumission');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    setResult(null);
    setShowReview(false);
    setCurrentQuestion(0);
    setSelectedAnswers({});
  };

  if (result) {
    if (showReview) {
      return (
        <div className="min-h-screen bg-background">
          <Navbar />
          <main className="container mx-auto max-w-2xl px-4 py-8">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold">Correction détaillée</h2>
              <Badge variant={result.passed ? "success" : "destructive"}>{result.score}%</Badge>
            </div>
            <div className="space-y-4">
              {result.review.map((item, idx) => (
                <Card key={idx} className={`border-2 ${item.correct ? 'border-success/40' : 'border-destructive/40'}`}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start gap-2">
                      {item.correct
                        ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                        : <XIcon className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />}
                      <CardTitle className="text-base font-medium">{item.prompt}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {item.options.map((opt, i) => {
                      const isChosen = item.chosen === i;
                      const isCorrect = item.correctAnswers.includes(i);
                      let cls = "flex items-center gap-2 rounded-lg border p-3 text-sm";
                      if (isCorrect) cls += " border-success bg-success/10 text-success font-medium";
                      else if (isChosen && !isCorrect) cls += " border-destructive bg-destructive/10 text-destructive line-through";
                      else cls += " border-border text-muted-foreground";
                      return (
                        <div key={i} className={cls}>
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs">
                            {String.fromCharCode(65 + i)}
                          </span>
                          {opt}
                          {isCorrect && <CheckCircle2 className="ml-auto h-4 w-4" />}
                          {isChosen && !isCorrect && <XIcon className="ml-auto h-4 w-4" />}
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="mt-6 space-y-3">
              {!result.passed && (
                <Button onClick={handleRetry} className="w-full">Réessayer le quiz</Button>
              )}
              <Button variant="outline" onClick={() => setShowReview(false)} className="w-full">
                Retour aux résultats
              </Button>
            </div>
          </main>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto max-w-2xl px-4 py-8">
          <Card>
            <CardContent className="p-8 text-center">
              <div className={`mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full ${
                result.passed ? 'bg-success/10' : 'bg-destructive/10'
              }`}>
                {result.passed
                  ? <Trophy className="h-12 w-12 text-success" />
                  : <XCircle className="h-12 w-12 text-destructive" />}
              </div>
              <h1 className="mb-2 text-3xl font-bold">
                {result.passed ? 'Félicitations !' : 'Pas encore réussi'}
              </h1>
              <p className="mb-6 text-muted-foreground">
                {result.passed
                  ? 'Vous avez réussi le quiz !'
                  : `Score minimum requis : ${result.passingScore}%. Continuez à apprendre et réessayez.`}
              </p>
              <div className="mb-8">
                <div className="mb-2 text-5xl font-bold">{result.score}%</div>
                <div className="mt-2 text-sm text-muted-foreground">
                  {result.review.filter((r) => r.correct).length} / {result.review.length} bonnes réponses
                </div>
              </div>
              <div className="space-y-3">
                <Button variant="outline" onClick={() => setShowReview(true)} className="w-full">
                  Voir la correction
                </Button>
                {!result.passed && (
                  <Button onClick={handleRetry} className="w-full">Réessayer</Button>
                )}
                <Button variant="outline" onClick={() => navigate('/student/dashboard')} className="w-full">
                  Retour au tableau de bord
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const question = quiz.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / quiz.questions.length) * 100;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="sticky top-16 z-40 border-b border-border bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 py-3">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-semibold">{quiz.title}</h3>
            <Badge variant="outline">Question {currentQuestion + 1} / {quiz.questions.length}</Badge>
          </div>
          <Progress value={progress} />
        </div>
      </div>

      <main className="container mx-auto max-w-2xl px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">{question.prompt}</CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup.Root
              value={selectedAnswers[currentQuestion]?.toString()}
              onValueChange={(value) =>
                setSelectedAnswers({ ...selectedAnswers, [currentQuestion]: parseInt(value) })
              }
            >
              <div className="space-y-3">
                {question.options.map((option: string, index: number) => (
                  <label
                    key={index}
                    className={`flex items-center gap-3 rounded-lg border-2 p-4 cursor-pointer transition-colors ${
                      selectedAnswers[currentQuestion] === index
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:bg-accent'
                    }`}
                  >
                    <RadioGroup.Item value={index.toString()} className="h-5 w-5 shrink-0 rounded-full border-2 border-primary">
                      <RadioGroup.Indicator className="flex items-center justify-center">
                        <div className="h-2.5 w-2.5 rounded-full bg-primary" />
                      </RadioGroup.Indicator>
                    </RadioGroup.Item>
                    <span>{option}</span>
                  </label>
                ))}
              </div>
            </RadioGroup.Root>
          </CardContent>
        </Card>

        <div className="mt-8 flex items-center justify-between">
          <Button variant="outline" onClick={() => setCurrentQuestion(currentQuestion - 1)} disabled={currentQuestion === 0}>
            Précédent
          </Button>
          {currentQuestion === quiz.questions.length - 1 ? (
            <Button
              onClick={handleSubmit}
              disabled={Object.keys(selectedAnswers).length !== quiz.questions.length || submitting}
            >
              {submitting ? 'Envoi...' : 'Terminer le quiz'}
            </Button>
          ) : (
            <Button onClick={() => setCurrentQuestion(currentQuestion + 1)} disabled={selectedAnswers[currentQuestion] === undefined}>
              Suivant
            </Button>
          )}
        </div>
      </main>
    </div>
  );
}
