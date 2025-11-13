'use client';

// React Imports
import React, { useState, useEffect, FormEvent, ChangeEvent } from 'react';

// MUI Imports (ตามที่คุณยืนยัน)
import Grid from '@mui/material/Grid2'; // 👈 [ถูกต้อง] ใช้ Grid2
import {
  Typography,
  Card,
  CardContent,
  TextField,
  Button,
  Box,
  CircularProgress,
  Alert,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Checkbox,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';


// Component Imports
import RoleGuard from '@/components/RoleGuard';
import { toast } from 'react-toastify';
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import CustomTextField from '@core/components/mui/TextField';

// Type Imports
import {
  TodoListCategory,
  TodoItem, // (นี่คือ TodoDto ที่เราจะใช้)
  CreateTodoCategoryDto,
  CreateTodoItemDto,
  UpdateTodoDto,
} from '@/types/todo'; // 👈 (สมมติว่าคุณย้าย Type ไปที่นี่)


// -----------------------------------------------------
// 1. 📋 Component ย่อย: แสดงรายการ Items (Tasks)
// -----------------------------------------------------
type TodoListItemsProps = {
  categoryId: number;
}

const TodoListItems = ({ categoryId }: TodoListItemsProps) => {
  const [items, setItems] = useState<TodoItem[]>([]);
  const [loading, setLoading] = useState(true);

  // 1.1 ✍️ [Fetch Items]
  const fetchItems = async () => {
    setLoading(true);
    try {
      // (เรียก API "ตัวกลาง" ที่เราสร้างไว้)
      const response = await fetch(`/api/todos/items?categoryId=${categoryId}`);
      if (response.ok) {
        setItems(await response.json());
      } else {
        toast.error('Failed to load tasks for this list.');
      }
    } catch (error) {
      toast.error('Network error loading tasks.');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchItems();
  }, [categoryId]); // 👈 ดึงใหม่เมื่อ Category ID เปลี่ยน

  // 1.2 ✍️ [Handler] ติ๊กถูก (Update)
  const handleToggleTodo = async (id: number, currentStatus: boolean) => {
    try {
      // (อัปเดต UI ทันที)
      setItems(currentItems =>
        currentItems.map(item =>
          item.id === id ? { ...item, isCompleted: !currentStatus } : item
        )
      );

      await fetch(`/api/todos/items/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isCompleted: !currentStatus }),
      });
    } catch (error) {
      toast.error('Failed to update task.');
      fetchItems(); // (ถ้า Error ให้ดึงใหม่)
    }
  };

  // 1.3 ✍️ [Handler] ลบ (Delete)
  const handleDeleteTodo = async (id: number) => {
    try {
      // (อัปเดต UI ทันที)
      setItems(currentItems => currentItems.filter(item => item.id !== id));

      const response = await fetch(`/api/todos/items/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast.success('Task deleted.');
      } else {
        toast.error('Failed to delete task.');
        fetchItems(); // (ถ้า Error ให้ดึงใหม่)
      }
    } catch (error) {
      toast.error('Network error.');
    }
  };

  if (loading) return <CircularProgress size={20} />;
  if (items.length === 0) return <Typography variant="body2" color="text.secondary">No tasks in this list yet.</Typography>;

  return (
    <List dense>
      {items.map(item => (
        <ListItem
          key={item.id}
          divider
          secondaryAction={
            <IconButton edge="end" aria-label="delete" onClick={() => handleDeleteTodo(item.id)}>
              <i className='bx bx-trash text-red-500' /> {/* 👈 [Icon] ใช้ Boxicon */}
            </IconButton>
          }
        >
          <Checkbox
            edge="start"
            checked={item.isCompleted}
            onChange={() => handleToggleTodo(item.id, item.isCompleted)}
          />
          <ListItemText
            primary={item.title}

            secondaryTypographyProps={{ component: 'span' }}
            secondary={
              <span style={{ display: 'flex', gap: 2 }}>
                {item.priority && (
                  <Chip
                    label={item.priority}
                    size="small"
                    color={item.priority === 'High' ? 'error' : item.priority === 'Medium' ? 'warning' : 'info'}
                  />
                )}
                {item.deadline && (
                  <Typography variant="caption">
                    Due: {new Date(item.deadline).toLocaleDateString()}
                  </Typography>
                )}
              </span>
            }
            style={{ textDecoration: item.isCompleted ? 'line-through' : 'none' }}
          />
        </ListItem>
      ))}
    </List>
  );
};


// -----------------------------------------------------
// 2. 🏛️ Component หลัก: หน้า To-Do (Page)
// -----------------------------------------------------
export default function TodosPage() {
  // --- States ---
  const [categories, setCategories] = useState<TodoListCategory[]>([]);
  const [newCategoryTitle, setNewCategoryTitle] = useState('');
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [categoryError, setCategoryError] = useState<string | null>(null);

  const [openAddItemDialog, setOpenAddItemDialog] = useState(false);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | ''>('');
  const [newItemPriority, setNewItemPriority] = useState<string>('');
  const [newItemDeadline, setNewItemDeadline] = useState<Date | null>(null); // 👈 [แก้ไข] ใช้ string สำหรับ HTML5 Date
  const [addItemError, setAddItemError] = useState<string | null>(null);
  const [loadingAddItem, setLoadingAddItem] = useState(false);

  // (State นี้สำหรับ "บังคับ" ให้ Accordion โหลด Item ใหม่)
  const [refreshCounter, setRefreshCounter] = useState(0);

  // --- API Functions ---

  // 2.1 ✍️ [Fetch Categories]
  const fetchCategories = async () => {
    setLoadingCategories(true);
    setCategoryError(null);
    try {
      const response = await fetch('/api/todos/categories');
      if (!response.ok) throw new Error('Network response was not ok');
      const data: TodoListCategory[] = await response.json();
      setCategories(data);
    } catch (error: any) {
      setCategoryError(error.message || 'Failed to fetch categories.');
    } finally {
      setLoadingCategories(false);
    }
  };

  // 2.2 ✍️ [Create Category]
  const handleCreateCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!newCategoryTitle.trim()) {
      setCategoryError('Category title cannot be empty.');
      return;
    }
    setLoadingCategories(true);
    setCategoryError(null);
    try {
      const dto: CreateTodoCategoryDto = { title: newCategoryTitle };
      const response = await fetch('/api/todos/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dto),
      });

      if (!response.ok) throw new Error('Failed to create category.');

      toast.success(`List "${newCategoryTitle}" created!`);
      setNewCategoryTitle('');
      await fetchCategories();
    } catch (error: any) {
      setCategoryError(error.message || 'Failed to create category.');
    } finally {
      setLoadingCategories(false);
    }
  };

  // 2.3 ✍️ [Create Item]
  const handleCreateItem = async (e: FormEvent) => {
    e.preventDefault();
    if (!newItemTitle.trim() || !selectedCategoryId) {
      setAddItemError('Task title and List are required.');
      return;
    }
    setLoadingAddItem(true);
    setAddItemError(null);

    try {
      const dto: CreateTodoItemDto = {
        title: newItemTitle,
        categoryId: selectedCategoryId as number,
        priority: newItemPriority || undefined,
        // 👈 [แก้ไข] ถ้า Deadline ว่าง ให้ส่ง null
        deadline: newItemDeadline ? new Date(newItemDeadline).toISOString() : undefined,
      };

      const response = await fetch('/api/todos/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dto),
      });

      if (!response.ok) throw new Error('Failed to create task.');

      toast.success(`Task "${newItemTitle}" added!`);
      setOpenAddItemDialog(false);

      // ✍️ [สำคัญ] สั่งให้ Accordion โหลด Item ใหม่
      setRefreshCounter(c => c + 1);

    } catch (error: any) {
      setAddItemError(error.message || 'Failed to create task.');
    } finally {
      setLoadingAddItem(false);
    }
  };

  // 2.4 ✍️ [Dialog Handlers]
  const handleOpenAddItemDialog = () => {
    setNewItemTitle('');
    setSelectedCategoryId('');
    setNewItemPriority('');
    setNewItemDeadline(null); // 👈 [แก้ไข]
    setAddItemError(null);
    setOpenAddItemDialog(true);
  };
  const handleCloseAddItemDialog = () => setOpenAddItemDialog(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  return (
    <RoleGuard allowedRoles={['Admin', 'User']}>
      <Box sx={{ flexGrow: 1, p: 3 }}>
        <Typography variant="h4" gutterBottom>
          My To-Do List
        </Typography>

        <Grid container columns={12} spacing={3}>

          {/* --- คอลัมน์ซ้าย: ส่วนควบคุม --- */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Create New List
                </Typography>
                <form onSubmit={handleCreateCategory}>
                  <TextField
                    fullWidth
                    label="List Title"
                    variant="outlined"
                    value={newCategoryTitle}
                    onChange={(e) => setNewCategoryTitle(e.target.value)}
                    sx={{ mb: 2 }}
                    error={!!categoryError}
                    helperText={categoryError}
                  />
                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    disabled={loadingCategories}
                  >
                    {loadingCategories ? <CircularProgress size={24} /> : (
                      <><i className='bx bx-plus me-2' /> Create List</> // 👈 [Icon]
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Add New Task
                </Typography>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={handleOpenAddItemDialog}
                >
                  <i className='bx bx-plus me-2' /> Add Task {/* 👈 [Icon] */}
                </Button>
              </CardContent>
            </Card>
          </Grid>

          {/* --- คอลัมน์ขวา: Task Board --- */}
          <Grid size={{ xs: 12, md: 8 }}>
            {loadingCategories ? (
              <CircularProgress />
            ) : categoryError ? (
              <Alert severity="error">{categoryError}</Alert>
            ) : categories.length === 0 ? (
              <Alert severity="info">No todo lists found. Create a new one!</Alert>
            ) : (
              <Box>
                {categories.map((category) => (
                  <Accordion key={category.id} sx={{ mb: 1 }} defaultExpanded>
                    <AccordionSummary expandIcon={<i className='bx bx-chevron-down' />}> {/* 👈 [Icon] */}
                      <Typography variant="h6">{category.title}</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      {/* ✍️ [สำคัญ] เรียก Component ย่อย และส่ง refreshCounter ไป
                            (key={refreshCounter} จะบังคับให้มันโหลดใหม่)
                        */}
                      <TodoListItems categoryId={category.id} key={refreshCounter} />
                    </AccordionDetails>
                  </Accordion>
                ))}
              </Box>
            )}
          </Grid>
        </Grid>

        {/* --- Dialog สำหรับเพิ่ม Item ใหม่ --- */}
        <Dialog open={openAddItemDialog} onClose={handleCloseAddItemDialog} fullWidth maxWidth="md" scroll={'body'} closeAfterTransition>
          <form onSubmit={handleCreateItem}>
            <DialogTitle>Add New Task</DialogTitle>
            <DialogContent sx={{ minHeight: '500px' }}>
              {addItemError && <Alert severity="error" sx={{ mb: 2 }}>{addItemError}</Alert>}
              <TextField
                autoFocus
                fullWidth
                label="Task Title"
                value={newItemTitle}
                onChange={(e) => setNewItemTitle(e.target.value)}
                sx={{ mt: 2, mb: 2 }}
                required
              />
              <FormControl fullWidth sx={{ mb: 2 }} required>
                <InputLabel id="select-category-label">Select List</InputLabel>
                <Select
                  labelId="select-category-label"
                  value={selectedCategoryId}
                  label="Select List"
                  onChange={(e) => setSelectedCategoryId(e.target.value as number)}
                >
                  {categories.map((category) => (
                    <MenuItem key={category.id} value={category.id}>
                      {category.title}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel id="select-priority-label">Priority</InputLabel>
                <Select
                  labelId="select-priority-label"
                  value={newItemPriority}
                  label="Priority"
                  onChange={(e) => setNewItemPriority(e.target.value)}
                >
                  <MenuItem value=""><em>None</em></MenuItem>
                  <MenuItem value="Low">Low</MenuItem>
                  <MenuItem value="Medium">Medium</MenuItem>
                  <MenuItem value="High">High</MenuItem>
                </Select>
              </FormControl>

              {/* ✍️ [แก้ไข] ใช้ HTML5 Date Input */}
              <AppReactDatepicker
                selected={newItemDeadline}
                onChange={(date: Date | null) => setNewItemDeadline(date)}
                showTimeSelect
                timeFormat='HH:mm'
                timeIntervals={15}
                dateFormat='MM/dd/yyyy h:mm aa'
                customInput={<CustomTextField label='Deadline' fullWidth />}
                placeholderText='Select date and time'

                // 👇 1. [เพิ่ม] แสดง Dropdown เดือน
                showMonthDropdown

                // 👇 2. [เพิ่ม] แสดง Dropdown ปี
                showYearDropdown

                // 👇 3. (Optional แต่แนะนำ) ทำให้ Dropdown ใช้ง่ายขึ้น
                dropdownMode="select"
              />

            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseAddItemDialog}>Cancel</Button>
              <Button
                type="submit"
                variant="contained"
                disabled={loadingAddItem}
              >
                {loadingAddItem ? <CircularProgress size={24} /> : 'Add Task'}
              </Button>
            </DialogActions>
          </form>
        </Dialog>
      </Box>
    </RoleGuard>
  );
}
