// src/types/todo.ts

export interface TodoListCategory {
  id: number;
  title: string;
  userId: string; // Guid ใน .NET จะเป็น string ใน TS
  // todoItems?: TodoItem[]; // ไม่ต้องดึงมาทั้งหมดก็ได้ถ้าไม่จำเป็น
}

export interface TodoItem {
  id: number;
  title: string;
  isCompleted: boolean;
  createdAt: string; // DateTime ใน .NET จะเป็น string ใน TS
  priority?: string; // High, Medium, Low
  deadline?: string; // DateTime ใน .NET จะเป็น string ใน TS
  todoListCategoryId: number;
}

// สำหรับ Request DTOs
export interface CreateTodoCategoryDto {
  title: string;
}

export interface CreateTodoItemDto {
  title: string;
  categoryId: number; // ID ของ Category ที่จะเพิ่ม Item เข้าไป
  priority?: string;
  deadline?: string;
}

export interface UpdateTodoDto {
  title?: string;
  isCompleted?: boolean;
  priority?: string;
  deadline?: string;
}
