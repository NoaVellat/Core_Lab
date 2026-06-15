import { useState, useEffect } from "react";
import { Navbar } from "../../components/layout/navbar";
import { Sidebar } from "../../components/layout/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../../components/ui/dialog";
import { Search, Plus, BookOpen, Users, MoreVertical, Trash } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../../components/ui/dropdown-menu";
import { toast } from "sonner";
import api from "../../../services/api";

export default function CourseManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [courses, setCourses] = useState<any[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [enrollCourseId, setEnrollCourseId] = useState<string | null>(null);
  const [studentIds, setStudentIds] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [enrollDialogOpen, setEnrollDialogOpen] = useState(false);

  const fetchCourses = async () => {
    try {
      const { data } = await api.get('/courses');
      setCourses(data);
    } catch {}
  };

  useEffect(() => { fetchCourses(); }, []);

  const handleCreate = async () => {
    if (!newTitle) return;
    try {
      await api.post('/courses', { title: newTitle, description: newDesc });
      toast.success('Cours créé');
      setNewTitle(''); setNewDesc(''); setDialogOpen(false);
      fetchCourses();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer ce cours ?')) return;
    try {
      await api.delete(`/courses/${id}`);
      toast.success('Cours supprimé');
      fetchCourses();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur');
    }
  };

  const handleEnroll = async () => {
    if (!enrollCourseId) return;
    const ids = studentIds.split(',').map(s => s.trim()).filter(Boolean);
    try {
      await api.post(`/courses/${enrollCourseId}/enroll`, { studentIds: ids });
      toast.success('Étudiants inscrits');
      setEnrollDialogOpen(false); setStudentIds(''); setEnrollCourseId(null);
      fetchCourses();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur');
    }
  };

  const filteredCourses = courses.filter((course) =>
    course.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Sidebar role="admin" />

      <main className="ml-64 p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="mb-2 text-3xl font-bold">Gestion des cours</h1>
            <p className="text-muted-foreground">Créez et gérez vos cours</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Créer un cours
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Créer un nouveau cours</DialogTitle>
                <DialogDescription>Remplissez les informations du cours</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Titre du cours</label>
                  <Input placeholder="Ex: Introduction à JavaScript" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Description</label>
                  <textarea
                    className="w-full rounded-lg border border-input bg-input-background px-3 py-2 text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    rows={4}
                    placeholder="Décrivez le contenu du cours..."
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>Annuler</Button>
                <Button onClick={handleCreate}>Créer le cours</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          {enrollDialogOpen && (
            <Dialog open onOpenChange={() => setEnrollDialogOpen(false)}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Inscrire des étudiants</DialogTitle>
                  <DialogDescription>Entrez les IDs des étudiants séparés par des virgules</DialogDescription>
                </DialogHeader>
                <Input placeholder="id1, id2, ..." value={studentIds} onChange={(e) => setStudentIds(e.target.value)} />
                <DialogFooter>
                  <Button variant="outline" onClick={() => setEnrollDialogOpen(false)}>Annuler</Button>
                  <Button onClick={handleEnroll}>Inscrire</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Tous les cours</CardTitle>
                <CardDescription>{filteredCourses.length} cours au total</CardDescription>
              </div>
              <div className="relative w-80">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Rechercher un cours..."
                  className="pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {filteredCourses.length === 0 && (
                <p className="text-sm text-muted-foreground">Aucun cours pour le moment</p>
              )}
              {filteredCourses.map((course) => (
                <Card key={course._id} className="overflow-hidden">
                  <div className="flex items-center justify-between p-6">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                        <BookOpen className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <div className="mb-2 flex items-center gap-2">
                          <h3 className="font-semibold">{course.title}</h3>
                        </div>
                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            <span>{course.enrolledStudents?.length || 0} étudiants</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <BookOpen className="h-4 w-4" />
                            <span>{course.lessons?.length || 0} leçons</span>
                          </div>
                          <div>
                            <span>Créé le {new Date(course.createdAt).toLocaleDateString('fr-FR')}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => { setEnrollCourseId(course._id); setEnrollDialogOpen(true); }}>
                          <Users className="mr-2 h-4 w-4" />
                          Inscrire des étudiants
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(course._id)}>
                          <Trash className="mr-2 h-4 w-4" />
                          Supprimer
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
