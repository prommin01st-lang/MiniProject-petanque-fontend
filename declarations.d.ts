declare module 'tailwindcss-logical'


// 1. อนุญาตให้ Import ไฟล์ CSS โดยไม่ต้องมี Type
declare module '*.css' {
  const content: { [className: string]: string };
  export default content;
}

// 2. อนุญาตให้ Import Modules ที่ไม่มี Type (เช่น react-perfect-scrollbar)
declare module 'react-perfect-scrollbar' {
  import * as React from 'react';
  export default class PerfectScrollbar extends React.Component<any, any> { }
}
