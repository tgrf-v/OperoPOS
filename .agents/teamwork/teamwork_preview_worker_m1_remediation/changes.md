# Ringkasan Perubahan Kode — Milestone 1 (R1 Eliminasi Residu PIN Kasir)

**Tanggal**: 15 Oktober 2026  
**Pelaksana**: Worker M1 (`teamwork_preview_worker_m1_remediation`)  
**Commit Hash**: `eaf6543d62f7c9c8ac9c6c93fadf928c96022c4a` (`eaf6543`)  
**Pesan Commit**: `fix(employees): eliminate cashier PIN residue from forms and services`  

---

## 1. Daftar Berkas yang Dimodifikasi

1. **`src/components/modules/employees/EmployeeFormPage.tsx`**
   - **Perubahan**:
     - Mengubah grid kontainer tab `security-pos` dari `grid grid-cols-1 md:grid-cols-3 gap-5` menjadi `grid grid-cols-1 md:grid-cols-2 gap-5`.
     - Menghapus 3 baris kosong (residu slot input PIN kasir) di antara kolom *Peran & Hak Akses Akun* dan *Status Staf / Keaktifan Akun*.
   - **Dampak**: Tata letak desktop menjadi proporsional 2-kolom seimbang tanpa celah kosong di tengah.

2. **`src/components/modules/employees/EmployeesModule.tsx`**
   - **Perubahan**:
     - Menghapus baris `{ key: "pin", label: "PIN Kasir", sample: "1234" }` dari definisi berkas template unduhan CSV `handleDownloadTemplate`.
     - Menghapus pembacaan kolom PIN `const pin = (row["PIN Kasir"] || row["PIN"] || row["pin"] || "").trim()` pada parser CSV `handleImportEmployees`.
     - Menghapus properti `pin: pin || undefined` dari payload array `newItems.push(...)`.
     - Menghapus properti `pin: employeeData.pin` dari payload pemanggilan `employeesService.updateEmployee` pada `handleSaveEmployee`.
     - Menghapus properti `pin: employeeData.pin` dari parameter `loginAsDemoUser` saat sinkronisasi profil pengguna aktif.
     - Menghapus properti `pin: employeeData.pin` dari payload pemanggilan `employeesService.createEmployee`.
   - **Dampak**: Seluruh alur import/export CSV dan mutation handler karyawan kini bersih total dari residu PIN kasir.

3. **`src/data/mockData.ts`**
   - **Perubahan**:
     - Menghapus definisi properti `pin?: string` dari antarmuka `export interface Employee`.
   - **Dampak**: Menghilangkan properti PIN di level interface data dasar sehingga mewariskan tipe bersih ke `ExtendedEmployee`.

4. **`src/services/employeesService.ts`**
   - **Perubahan**:
     - Menghapus mapping `pin: row.kode_pin_kasir || undefined` pada metode `getEmployees()`.
     - Menghapus properti `kode_pin_kasir: employee.pin || null` pada insert payload `createEmployee()`.
     - Menghapus mapping `pin: data.kode_pin_kasir || undefined` pada return object `createEmployee()`.
     - Menghapus properti `kode_pin_kasir: emp.pin || null` pada bulk insert payload `createEmployeesBulk()`.
     - Menghapus conditional check `if (employee.pin !== undefined) payload.kode_pin_kasir = employee.pin || null` pada metode `updateEmployee()`.
     - Menghapus seluruh blok fungsi `async updatePin(id, pin)` (dead code).
   - **Dampak**: Lapisan service karyawan kini murni mengelola data profil staf dan peran tanpa residu PIN kasir.

5. **`src/services/authService.ts`**
   - **Perubahan**:
     - Menghapus properti `pin?: string` dari antarmuka `export interface AuthUser`.
     - Menghapus mapping `pin: emp.pin || undefined` pada pemetaan akun di metode `getEmployeeAccounts()`.
     - Merapikan komentar metode login menjadi `// Proses login via Email dan Kata Sandi` dan `// Verifikasi kata sandi`.
   - **Dampak**: Sesi dan otentikasi pengguna sistem apotek kini murni berbasis email dan kata sandi tanpa bayang-bayang PIN kasir.

6. **`src/components/design-system/ModulesOverviewSection.tsx`**
   - **Perubahan**:
     - Memperbarui teks deskripsi modul karyawan dari `"Profil staf, bagan organisasi, privasi data, dan autentikasi PIN kasir."` menjadi `"Profil staf, bagan organisasi, privasi data, dan otorisasi hak akses peran."`.
   - **Dampak**: Dokumentasi overview modul kini selaras dengan arsitektur hak akses berbasis peran (RBAC).

---

## 2. Hasil Verifikasi Kualitas

- **TypeScript Compilation Check (`npx tsc -b --noEmit`)**:
  - Exit code: `0`
  - Total error: `0`
- **Linting (`npm run lint` / `oxlint`)**:
  - Exit code: `0`
  - Total error: `0` (78 compiler warning bawaan codebase yang tidak berhubungan).
