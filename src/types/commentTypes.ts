// (อาจจะต้อง Import AuthUser ถ้าต้องการข้อมูล User ที่ซับซ้อน)

// 1. ✍️ [Type] (นี่คือ Type "CommentDto" ที่มาจาก .NET)
export type CommentDto = {
  id: number;
  content: string;
  createdAt: string; // (Backend ส่งมาเป็น ISO String)

  // ข้อมูลผู้เขียน (Author)
  userId: string; // (Guid)
  username: string;
  profileImageUrl?: string; // (รูปโปรไฟล์)
}
