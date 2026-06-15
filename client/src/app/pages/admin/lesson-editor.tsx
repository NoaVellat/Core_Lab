import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { Navbar } from "../../components/layout/navbar";
import { Sidebar } from "../../components/layout/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs";
import { Eye, Save, Upload } from "lucide-react";
import { toast } from "sonner";
import api from "../../../services/api";

export default function LessonEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [courseId, setCourseId] = useState("");
  const [availableAt, setAvailableAt] = useState("");
  const [courses, setCourses] = useState<any[]>([]);
  const [htmlContent, setHtmlContent] = useState(`<h1>Titre de la leçon</h1>\n<p>Contenu de votre leçon ici...</p>`);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/courses').then(({ data }) => setCourses(data)).catch(() => {});
    if (id) {
      api.get(`/lessons/${id}`).then(({ data }) => {
        setTitle(data.title);
        setHtmlContent(data.htmlContent);
        setCourseId(data.course?._id || data.course || "");
        setAvailableAt(data.availableAt ? new Date(data.availableAt).toISOString().slice(0, 16) : "");
      }).catch(() => {});
    }
  }, [id]);

  const handleSave = async () => {
    if (!title || !courseId || !availableAt) {
      toast.error("Titre, cours et date de publication sont requis");
      return;
    }
    setLoading(true);
    try {
      if (id) {
        await api.put(`/lessons/${id}`, { title, htmlContent, courseId, availableAt });
        toast.success("Leçon mise à jour");
      } else {
        await api.post('/lessons', { title, htmlContent, courseId, availableAt });
        toast.success("Leçon créée");
        navigate('/admin/lesson-editor');
      }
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
          <h1 className="mb-2 text-3xl font-bold">Éditeur de leçons</h1>
          <p className="text-muted-foreground">Créez et modifiez vos leçons</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Tabs defaultValue="edit">
              <TabsList className="mb-4">
                <TabsTrigger value="edit">Éditer</TabsTrigger>
                <TabsTrigger value="preview">Prévisualiser</TabsTrigger>
              </TabsList>

              <TabsContent value="edit">
                <Card>
                  <CardHeader>
                    <CardTitle>Contenu HTML</CardTitle>
                    <CardDescription>
                      Collez votre contenu HTML ou importez un fichier
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-2">
                      <Button variant="outline" className="gap-2">
                        <Upload className="h-4 w-4" />
                        Importer HTML
                      </Button>
                      <Button variant="outline" className="gap-2">
                        <Upload className="h-4 w-4" />
                        Ajouter des images
                      </Button>
                    </div>

                    <textarea
                      className="w-full rounded-lg border border-input bg-input-background px-3 py-2 font-mono text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      rows={20}
                      value={htmlContent}
                      onChange={(e) => setHtmlContent(e.target.value)}
                      placeholder="<h1>Titre de votre leçon</h1>..."
                    />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="preview">
                <Card>
                  <CardHeader>
                    <CardTitle>Prévisualisation</CardTitle>
                    <CardDescription>Aperçu du rendu de la leçon</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div
                      className="prose prose-slate max-w-none dark:prose-invert"
                      dangerouslySetInnerHTML={{ __html: htmlContent }}
                    />
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Informations de la leçon</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Titre de la leçon</label>
                  <Input placeholder="Ex: Introduction aux Hooks" value={title} onChange={(e) => setTitle(e.target.value)} />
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
                  <label className="text-sm font-medium">Date de disponibilité</label>
                  <Input type="datetime-local" value={availableAt} onChange={(e) => setAvailableAt(e.target.value)} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-2 pt-6">
                <Button className="w-full gap-2" onClick={handleSave} disabled={loading}>
                  <Save className="h-4 w-4" />
                  {loading ? "Enregistrement..." : "Enregistrer la leçon"}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
