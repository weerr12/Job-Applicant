# Job Applicant Management System

ระบบจัดการผู้สมัครงานด้วย React + TypeScript + Google Apps Script + Google Sheets

## Tech Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS
- UI: shadcn CLI components
- Form: React Hook Form
- Validation: Zod with `@hookform/resolvers`
- Toast: Sonner
- Backend: Google Apps Script Web App
- Database: Google Sheets
- Deploy frontend: Vercel, Netlify, หรือ GitHub Pages

## Google Sheets Schema

ใช้ sheet ชื่อ `Applicants` และ header แถวแรก:

```text
id | name | phone | email | position | status | note | created_at | updated_at
```

ไฟล์ `gas/Code.gs` จะสร้าง header ให้เองถ้ายังไม่มี

## Google Apps Script Setup

1. เปิด Google Sheet
2. ไปที่ `Extensions > Apps Script`
3. Copy โค้ดจาก `gas/Code.gs` ไปวาง
4. กด Save
5. ไปที่ `Deploy > New deployment > Web app`
6. ตั้งค่า:
   - Execute as: `Me`
   - Who has access: `Anyone`
7. Copy Web App URL มาใส่ใน `.env.local`

```env
VITE_GAS_API_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
```

## API Contract

อ่านข้อมูลทั้งหมด:

```http
GET https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
```

เพิ่มผู้สมัคร:

```json
{
  "action": "create",
  "payload": {
    "name": "Test User",
    "phone": "0812345678",
    "email": "test@example.com",
    "position": "Frontend Developer",
    "status": "Applied",
    "note": "New applicant"
  }
}
```

แก้ไขผู้สมัคร:

```json
{
  "action": "update",
  "id": "APPLICANT_ID",
  "payload": {
    "name": "Test User",
    "phone": "0812345678",
    "email": "test@example.com",
    "position": "Frontend Developer",
    "status": "Interview",
    "note": "Updated note"
  }
}
```

ลบผู้สมัคร:

```json
{
  "action": "delete",
  "id": "APPLICANT_ID"
}
```

## Business Logic

- Required fields: name, phone, email, position
- Email ต้องอยู่ในรูปแบบที่ถูกต้อง
- Phone ต้องเป็นตัวเลขเท่านั้น
- Email หรือ phone ห้ามซ้ำ
- Status ที่รองรับ: `Applied`, `Interview`, `Passed`, `Rejected`
- Status flow:
  - `Applied -> Interview`
  - `Interview -> Passed`
  - `Interview -> Rejected`
  - ห้ามย้อนสถานะ เช่น `Passed -> Applied`
  - ห้ามข้ามจาก `Applied -> Passed` หรือ `Applied -> Rejected`

## Run Locally

ติดตั้ง dependencies:

```bash
pnpm install
```

รัน dev server:

```bash
pnpm dev
```

Build:

```bash
pnpm build
```

## shadcn UI

โปรเจกต์นี้ initialize ด้วย shadcn CLI แล้ว มี `components.json` และ alias `@/*`

เพิ่ม component ต่อได้ด้วย:

```bash
pnpm dlx shadcn@latest add dropdown-menu
```

## Project Structure

```text
gas/
  Code.gs

src/
  components/
  hooks/
  pages/
  services/
  types/
  utils/
```

## Frontend Features

- Applicant list
- Create applicant
- Update applicant
- Delete applicant พร้อม confirm
- Dropdown actions and AlertDialog delete confirmation
- Search by name
- Filter by status
- Sort by latest created date
- Client-side pagination
- Loading, error, empty states
- Toast notifications for create, update, delete, and errors
- Responsive desktop/mobile layout
