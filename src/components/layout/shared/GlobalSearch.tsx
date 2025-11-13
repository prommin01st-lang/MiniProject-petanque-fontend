'use client'

// React Imports
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

// MUI Imports
import { Autocomplete, TextField, CircularProgress, Box, Typography } from '@mui/material'
import { useDebounce } from 'use-debounce'; // 👈 (ต้องติดตั้ง: npm install use-debounce)

// 1. ✍️ [Type] (นี่คือ Type "GlobalSearchResultDto" ที่มาจาก .NET)
type SearchResult = {
  type: string; // "User", "Article", "Todo"
  title: string;
  description: string;
  url: string; // 👈 Path ที่จะ Link ไป
}

const GlobalSearch = () => {
  const router = useRouter()

  // States
  const [open, setOpen] = useState(false)
  const [options, setOptions] = useState<readonly SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [inputValue, setInputValue] = useState('');

  // 2. ✍️ [Debounce] (ป้องกันการยิง API รัวๆ ตอนพิมพ์)
  const [debouncedQuery] = useDebounce(inputValue, 500); // (รอ 500ms หลังหยุดพิมพ์)

  // 3. ✍️ [Fetch] (ดึงข้อมูลเมื่อ "คำค้นหา" (Debounced) เปลี่ยน)
  useEffect(() => {
    if (debouncedQuery.length < 3) { // 👈 (ไม่ค้นหาถ้าน้อยกว่า 3 ตัวอักษร)
      setOptions([]);
      return;
    }

    const fetchSearch = async () => {
      setLoading(true)
      try {
        // (เรียก "ตัวกลาง" /api/search?query=...)
        const response = await fetch(`/api/search?query=${debouncedQuery}`)
        if (response.ok) {
          setOptions(await response.json())
        }
      } catch (error) {
        console.error('Search error:', error)
      }
      setLoading(false)
    }

    fetchSearch()
  }, [debouncedQuery]) // 👈 (ทำงานเมื่อคำค้นหาที่ Debounce แล้วเปลี่ยน)

  // 4. ✍️ [Handler] (เมื่อ "เลือก" รายการ)
  const handleSelect = (event: any, value: SearchResult | null) => {
    if (value) {
      router.push(value.url); // 👈 (ไปที่ URL ที่ API ส่งมา)
      setOpen(false);
      setOptions([]);
      setInputValue('');
    }
  }

  // 5. ✍️ [Render] (Autocomplete)
  return (
    <Autocomplete
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      inputValue={inputValue}
      onInputChange={(event, newInputValue) => {
        setInputValue(newInputValue);
      }}
      onChange={handleSelect} // 👈 (Handler เมื่อเลือก)
      options={options}
      loading={loading}
      getOptionLabel={(option) => option.title} // 👈 (แสดง Title ใน List)

      filterOptions={(options, { inputValue }) =>
        options.filter(
          (opt) =>
            opt.title.toLowerCase().includes(inputValue.toLowerCase()) ||
            opt.description.toLowerCase().includes(inputValue.toLowerCase())
        )
      }

      // (ปรับแต่งการแสดงผลใน Dropdown)
      renderOption={(props, option, { index }) => {
        const { key, ...restProps } = props;

        // ใช้ index หรือ field ที่ไม่ซ้ำ เช่น id
        const uniqueKey = `${key}-${index}`;
        return (
          <Box component="li" key={uniqueKey} {...restProps}>
            <div className="flex flex-col">
              <Typography variant="body1">{option.title}</Typography>
              <Typography variant="caption" color="text.secondary">
                ({option.type}) {option.description}
              </Typography>
            </div>
          </Box>
        );
      }}


      // (ช่อง Input)
      renderInput={(params) => (
        <TextField
          {...params}
          label="Search..."
          size="small"
          InputProps={{
            ...params.InputProps,
            startAdornment: (
              <i className='bx bx-search' />
            ),
            endAdornment: (
              <>
                {loading ? <CircularProgress color="inherit" size={20} /> : null}
                {params.InputProps.endAdornment}
              </>
            ),
          }}
        />
      )}
      sx={{ width: 300 }} // 👈 (กำหนดความกว้างของช่องค้นหา)
    />
  )
}

export default GlobalSearch
