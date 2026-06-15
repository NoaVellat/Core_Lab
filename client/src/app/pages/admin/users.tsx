import { useState, useEffect, useRef } from "react";
import { Navbar } from "../../components/layout/navbar";
import { Sidebar } from "../../components/layout/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card";
import { Input } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import { Avatar, AvatarFallback } from "../../components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../../components/ui/dialog";
import { Search, Upload, MoreVertical } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../../components/ui/dropdown-menu";
import { toast } from "sonner";
import api from "../../../services/api";

export default function UserManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [users, setUsers] = useState<any[]>([]);
  const [importResult, setImportResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/users');
      setUsers(data);
    } catch {}
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    try {
      const { data } = await api.post('/users/import', formData);
      setImportResult(data);
      toast.success(`${data.created} utilisateur(s) créé(s)`);
      fetchUsers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de l\'import');
    }
    e.target.value = '';
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cet utilisateur ?')) return;
    try {
      await api.delete(`/users/${id}`);
      toast.success('Utilisateur supprimé');
      fetchUsers();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  const filteredUsers = users.filter(
    (user) => user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <Sidebar role="admin" />

      <main className="ml-64 p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="mb-2 text-3xl font-bold">Gestion des utilisateurs</h1>
            <p className="text-muted-foreground">Gérez les étudiants et leurs inscriptions</p>
          </div>
          <div className="flex gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={handleImport}
            />
            <Button variant="outline" className="gap-2" onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-4 w-4" />
              Importer CSV
            </Button>
            {importResult && (
              <Dialog open onOpenChange={() => setImportResult(null)}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Résultat de l'import</DialogTitle>
                    <DialogDescription>{importResult.created} compte(s) créé(s), {importResult.skipped} ignoré(s)</DialogDescription>
                  </DialogHeader>
                  {importResult.users?.length > 0 && (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {importResult.users.map((u: any, i: number) => (
                        <div key={i} className="flex items-center justify-between rounded-lg border p-2 text-sm">
                          <span>{u.email}</span>
                          <span className="font-mono text-muted-foreground">{u.tempPassword}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <DialogFooter>
                    <Button onClick={() => setImportResult(null)}>Fermer</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Tous les étudiants</CardTitle>
                <CardDescription>{filteredUsers.length} étudiants au total</CardDescription>
              </div>
              <div className="relative w-80">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Rechercher un étudiant..."
                  className="pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="pb-3 text-left font-medium">Utilisateur</th>
                    <th className="pb-3 text-left font-medium">Inscription</th>
                    <th className="pb-3 text-left font-medium">Statut</th>
                    <th className="pb-3 text-left font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user._id} className="border-b border-border">
                      <td className="py-4">
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarFallback className="bg-primary text-primary-foreground">
                              {user.email.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="font-medium">{user.email}</div>
                            <div className="text-xs text-muted-foreground capitalize">{user.role}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4">{new Date(user.createdAt).toLocaleDateString('fr-FR')}</td>
                      <td className="py-4">
                        <Badge variant={user.isFirstLogin ? "outline" : "success"}>
                          {user.isFirstLogin ? "Première connexion" : "Actif"}
                        </Badge>
                      </td>
                      <td className="py-4">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive" onClick={() => handleDelete(user._id)}>
                              Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
