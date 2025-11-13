export type NotificationHistoryItem = {
  id: string;
  title: string;
  subtitle: string;
  createdAt: string; // (Backend ส่งมาเป็น ISO String)
  avatarType: string;
  avatarValue: string;
}
