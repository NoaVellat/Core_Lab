import { useState, useEffect, useCallback } from "react";
import { Navbar } from "../components/layout/navbar";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { BookOpen, Bell } from "lucide-react";
import { toast } from "sonner";
import api from "../../services/api";

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState<any[]>([]);

  const fetchNotifications = useCallback(() => {
    api.get('/notifications').then(({ data }) => setNotifications(data)).catch(() => {});
  }, []);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const markRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
    } catch {
      toast.error('Erreur');
    }
  };

  const markAllRead = async () => {
    const unread = notifications.filter((n) => !n.read);
    await Promise.all(unread.map((n) => markRead(n._id)));
  };

  const unread = notifications.filter((n) => !n.read);
  const read = notifications.filter((n) => n.read);

  const NotificationItem = ({ notification }: { notification: any }) => (
    <Card className={!notification.read ? 'border-primary' : ''}>
      <CardContent className="flex items-start gap-4 p-4">
        <div className="rounded-full p-2 bg-primary/10">
          <BookOpen className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1">
          <div className="mb-1 flex items-start justify-between">
            <h4 className="font-medium">Nouvelle leçon disponible</h4>
            {!notification.read && <Badge variant="default">Nouveau</Badge>}
          </div>
          <p className="mb-2 text-sm text-muted-foreground">{notification.message}</p>
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {new Date(notification.createdAt).toLocaleString('fr-FR')}
            </span>
            {!notification.read && (
              <Button variant="ghost" size="sm" onClick={() => markRead(notification._id)}>
                Marquer comme lu
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto max-w-4xl px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="mb-2 text-3xl font-bold">Centre de notifications</h1>
            <p className="text-muted-foreground">
              {unread.length} notification{unread.length !== 1 ? 's' : ''} non lue{unread.length !== 1 ? 's' : ''}
            </p>
          </div>
          {unread.length > 0 && (
            <Button variant="outline" size="sm" onClick={markAllRead}>
              Tout marquer comme lu
            </Button>
          )}
        </div>

        <Tabs defaultValue="all">
          <TabsList className="mb-6">
            <TabsTrigger value="all">Toutes ({notifications.length})</TabsTrigger>
            <TabsTrigger value="unread">Non lues ({unread.length})</TabsTrigger>
            <TabsTrigger value="read">Lues ({read.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            {notifications.length === 0 && (
              <Card>
                <CardContent className="py-12 text-center">
                  <Bell className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                  <h3 className="mb-2 font-semibold">Aucune notification</h3>
                </CardContent>
              </Card>
            )}
            {notifications.map((n) => <NotificationItem key={n._id} notification={n} />)}
          </TabsContent>

          <TabsContent value="unread" className="space-y-4">
            {unread.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Bell className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
                  <h3 className="mb-2 font-semibold">Aucune notification non lue</h3>
                  <p className="text-sm text-muted-foreground">Vous êtes à jour !</p>
                </CardContent>
              </Card>
            ) : (
              unread.map((n) => <NotificationItem key={n._id} notification={n} />)
            )}
          </TabsContent>

          <TabsContent value="read" className="space-y-4">
            {read.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucune notification lue.</p>
            ) : (
              read.map((n) => <NotificationItem key={n._id} notification={n} />)
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
