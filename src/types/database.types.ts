export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      baris_faktur: {
        Row: {
          created_at: string | null
          faktur_id: number | null
          harga_satuan: number
          id: number
          jumlah_barang: number
          nama_produk: string
          produk_id: number | null
          subtotal: number
        }
        Insert: {
          created_at?: string | null
          faktur_id?: number | null
          harga_satuan?: number
          id?: never
          jumlah_barang?: number
          nama_produk: string
          produk_id?: number | null
          subtotal?: number
        }
        Update: {
          created_at?: string | null
          faktur_id?: number | null
          harga_satuan?: number
          id?: never
          jumlah_barang?: number
          nama_produk?: string
          produk_id?: number | null
          subtotal?: number
        }
        Relationships: [
          {
            foreignKeyName: "baris_faktur_faktur_id_fkey"
            columns: ["faktur_id"]
            isOneToOne: false
            referencedRelation: "faktur_tagihan"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "baris_faktur_produk_id_fkey"
            columns: ["produk_id"]
            isOneToOne: false
            referencedRelation: "produk"
            referencedColumns: ["id"]
          },
        ]
      }
      baris_penyesuaian_stok: {
        Row: {
          created_at: string | null
          id: number
          lokasi_rak: string | null
          nama_produk: string
          penyesuaian_id: number | null
          produk_id: number | null
          satuan_uom: string | null
          selisih: number
          stok_fisik: number
          stok_sistem: number
        }
        Insert: {
          created_at?: string | null
          id?: never
          lokasi_rak?: string | null
          nama_produk: string
          penyesuaian_id?: number | null
          produk_id?: number | null
          satuan_uom?: string | null
          selisih: number
          stok_fisik: number
          stok_sistem: number
        }
        Update: {
          created_at?: string | null
          id?: never
          lokasi_rak?: string | null
          nama_produk?: string
          penyesuaian_id?: number | null
          produk_id?: number | null
          satuan_uom?: string | null
          selisih?: number
          stok_fisik?: number
          stok_sistem?: number
        }
        Relationships: [
          {
            foreignKeyName: "baris_penyesuaian_stok_penyesuaian_id_fkey"
            columns: ["penyesuaian_id"]
            isOneToOne: false
            referencedRelation: "penyesuaian_stok"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "baris_penyesuaian_stok_produk_id_fkey"
            columns: ["produk_id"]
            isOneToOne: false
            referencedRelation: "produk"
            referencedColumns: ["id"]
          },
        ]
      }
      baris_pesanan_pembelian: {
        Row: {
          created_at: string | null
          harga_satuan: number
          id: number
          jumlah_dipesan: number
          jumlah_ditagih: number | null
          jumlah_diterima: number | null
          nama_produk: string
          pesanan_id: number | null
          produk_id: number | null
          satuan_uom: string | null
          subtotal: number
        }
        Insert: {
          created_at?: string | null
          harga_satuan?: number
          id?: never
          jumlah_dipesan?: number
          jumlah_ditagih?: number | null
          jumlah_diterima?: number | null
          nama_produk: string
          pesanan_id?: number | null
          produk_id?: number | null
          satuan_uom?: string | null
          subtotal?: number
        }
        Update: {
          created_at?: string | null
          harga_satuan?: number
          id?: never
          jumlah_dipesan?: number
          jumlah_ditagih?: number | null
          jumlah_diterima?: number | null
          nama_produk?: string
          pesanan_id?: number | null
          produk_id?: number | null
          satuan_uom?: string | null
          subtotal?: number
        }
        Relationships: [
          {
            foreignKeyName: "baris_pesanan_pembelian_pesanan_id_fkey"
            columns: ["pesanan_id"]
            isOneToOne: false
            referencedRelation: "pesanan_pembelian"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "baris_pesanan_pembelian_produk_id_fkey"
            columns: ["produk_id"]
            isOneToOne: false
            referencedRelation: "produk"
            referencedColumns: ["id"]
          },
        ]
      }
      baris_transaksi_kasir: {
        Row: {
          created_at: string | null
          diskon_persen: number | null
          harga_satuan: number
          id: number
          jumlah_item: number
          nama_produk: string
          produk_id: number | null
          satuan_uom: string | null
          subtotal: number
          transaksi_kasir_id: number | null
        }
        Insert: {
          created_at?: string | null
          diskon_persen?: number | null
          harga_satuan: number
          id?: never
          jumlah_item?: number
          nama_produk: string
          produk_id?: number | null
          satuan_uom?: string | null
          subtotal: number
          transaksi_kasir_id?: number | null
        }
        Update: {
          created_at?: string | null
          diskon_persen?: number | null
          harga_satuan?: number
          id?: never
          jumlah_item?: number
          nama_produk?: string
          produk_id?: number | null
          satuan_uom?: string | null
          subtotal?: number
          transaksi_kasir_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "baris_transaksi_kasir_produk_id_fkey"
            columns: ["produk_id"]
            isOneToOne: false
            referencedRelation: "produk"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "baris_transaksi_kasir_transaksi_kasir_id_fkey"
            columns: ["transaksi_kasir_id"]
            isOneToOne: false
            referencedRelation: "transaksi_kasir"
            referencedColumns: ["id"]
          },
        ]
      }
      departemen: {
        Row: {
          created_at: string | null
          departemen_induk_id: number | null
          id: number
          nama_departemen: string
        }
        Insert: {
          created_at?: string | null
          departemen_induk_id?: number | null
          id?: never
          nama_departemen: string
        }
        Update: {
          created_at?: string | null
          departemen_induk_id?: number | null
          id?: never
          nama_departemen?: string
        }
        Relationships: [
          {
            foreignKeyName: "departemen_departemen_induk_id_fkey"
            columns: ["departemen_induk_id"]
            isOneToOne: false
            referencedRelation: "departemen"
            referencedColumns: ["id"]
          },
        ]
      }
      faktur_tagihan: {
        Row: {
          created_at: string | null
          dibayar: number
          id: number
          metode_pembayaran: string | null
          nama_mitra: string
          nomor_faktur: string
          pesanan_pembelian_id: number | null
          pihak_rekanan_id: number | null
          status_faktur: string | null
          tanggal_faktur: string | null
          tanggal_jatuh_tempo: string | null
          three_way_matched: boolean | null
          tipe_faktur: string
          total_tagihan: number
        }
        Insert: {
          created_at?: string | null
          dibayar?: number
          id?: never
          metode_pembayaran?: string | null
          nama_mitra: string
          nomor_faktur: string
          pesanan_pembelian_id?: number | null
          pihak_rekanan_id?: number | null
          status_faktur?: string | null
          tanggal_faktur?: string | null
          tanggal_jatuh_tempo?: string | null
          three_way_matched?: boolean | null
          tipe_faktur: string
          total_tagihan?: number
        }
        Update: {
          created_at?: string | null
          dibayar?: number
          id?: never
          metode_pembayaran?: string | null
          nama_mitra?: string
          nomor_faktur?: string
          pesanan_pembelian_id?: number | null
          pihak_rekanan_id?: number | null
          status_faktur?: string | null
          tanggal_faktur?: string | null
          tanggal_jatuh_tempo?: string | null
          three_way_matched?: boolean | null
          tipe_faktur?: string
          total_tagihan?: number
        }
        Relationships: [
          {
            foreignKeyName: "faktur_tagihan_pesanan_pembelian_id_fkey"
            columns: ["pesanan_pembelian_id"]
            isOneToOne: false
            referencedRelation: "pesanan_pembelian"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "faktur_tagihan_pihak_rekanan_id_fkey"
            columns: ["pihak_rekanan_id"]
            isOneToOne: false
            referencedRelation: "kontak_rekanan"
            referencedColumns: ["id"]
          },
        ]
      }
      jabatan_kerja: {
        Row: {
          created_at: string | null
          departemen_id: number | null
          id: number
          nama_jabatan: string
        }
        Insert: {
          created_at?: string | null
          departemen_id?: number | null
          id?: never
          nama_jabatan: string
        }
        Update: {
          created_at?: string | null
          departemen_id?: number | null
          id?: never
          nama_jabatan?: string
        }
        Relationships: [
          {
            foreignKeyName: "jabatan_kerja_departemen_id_fkey"
            columns: ["departemen_id"]
            isOneToOne: false
            referencedRelation: "departemen"
            referencedColumns: ["id"]
          },
        ]
      }
      karyawan: {
        Row: {
          atasan_langsung_id: number | null
          created_at: string | null
          departemen_id: number | null
          email_kantor: string | null
          id: number
          jabatan_id: number | null
          kode_karyawan: string
          kode_pin_kasir: string | null
          nama_karyawan: string
          nomor_telepon: string | null
          peran: string | null
          status: string | null
        }
        Insert: {
          atasan_langsung_id?: number | null
          created_at?: string | null
          departemen_id?: number | null
          email_kantor?: string | null
          id?: never
          jabatan_id?: number | null
          kode_karyawan: string
          kode_pin_kasir?: string | null
          nama_karyawan: string
          nomor_telepon?: string | null
          peran?: string | null
          status?: string | null
        }
        Update: {
          atasan_langsung_id?: number | null
          created_at?: string | null
          departemen_id?: number | null
          email_kantor?: string | null
          id?: never
          jabatan_id?: number | null
          kode_karyawan?: string
          kode_pin_kasir?: string | null
          nama_karyawan?: string
          nomor_telepon?: string | null
          peran?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "karyawan_atasan_langsung_id_fkey"
            columns: ["atasan_langsung_id"]
            isOneToOne: false
            referencedRelation: "karyawan"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "karyawan_departemen_id_fkey"
            columns: ["departemen_id"]
            isOneToOne: false
            referencedRelation: "departemen"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "karyawan_jabatan_id_fkey"
            columns: ["jabatan_id"]
            isOneToOne: false
            referencedRelation: "jabatan_kerja"
            referencedColumns: ["id"]
          },
        ]
      }
      kategori_produk: {
        Row: {
          created_at: string | null
          id: number
          kategori_induk_id: number | null
          nama_kategori: string
        }
        Insert: {
          created_at?: string | null
          id?: never
          kategori_induk_id?: number | null
          nama_kategori: string
        }
        Update: {
          created_at?: string | null
          id?: never
          kategori_induk_id?: number | null
          nama_kategori?: string
        }
        Relationships: [
          {
            foreignKeyName: "kategori_produk_kategori_induk_id_fkey"
            columns: ["kategori_induk_id"]
            isOneToOne: false
            referencedRelation: "kategori_produk"
            referencedColumns: ["id"]
          },
        ]
      }
      kontak_rekanan: {
        Row: {
          alamat: string | null
          apakah_perusahaan: boolean | null
          created_at: string | null
          email: string | null
          id: number
          kontak_induk_id: number | null
          kota: string | null
          nama_bank: string | null
          nama_lengkap: string
          nomor_npwp: string | null
          nomor_rekening_bank: string | null
          nomor_telepon: string | null
          peran: string | null
          status_aktif: string | null
          total_transaksi: number | null
        }
        Insert: {
          alamat?: string | null
          apakah_perusahaan?: boolean | null
          created_at?: string | null
          email?: string | null
          id?: never
          kontak_induk_id?: number | null
          kota?: string | null
          nama_bank?: string | null
          nama_lengkap: string
          nomor_npwp?: string | null
          nomor_rekening_bank?: string | null
          nomor_telepon?: string | null
          peran?: string | null
          status_aktif?: string | null
          total_transaksi?: number | null
        }
        Update: {
          alamat?: string | null
          apakah_perusahaan?: boolean | null
          created_at?: string | null
          email?: string | null
          id?: never
          kontak_induk_id?: number | null
          kota?: string | null
          nama_bank?: string | null
          nama_lengkap?: string
          nomor_npwp?: string | null
          nomor_rekening_bank?: string | null
          nomor_telepon?: string | null
          peran?: string | null
          status_aktif?: string | null
          total_transaksi?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "kontak_rekanan_kontak_induk_id_fkey"
            columns: ["kontak_induk_id"]
            isOneToOne: false
            referencedRelation: "kontak_rekanan"
            referencedColumns: ["id"]
          },
        ]
      }
      lokasi_gudang: {
        Row: {
          created_at: string | null
          id: number
          lokasi_induk_id: number | null
          nama_lokasi: string
          tipe_lokasi: string | null
        }
        Insert: {
          created_at?: string | null
          id?: never
          lokasi_induk_id?: number | null
          nama_lokasi: string
          tipe_lokasi?: string | null
        }
        Update: {
          created_at?: string | null
          id?: never
          lokasi_induk_id?: number | null
          nama_lokasi?: string
          tipe_lokasi?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lokasi_gudang_lokasi_induk_id_fkey"
            columns: ["lokasi_induk_id"]
            isOneToOne: false
            referencedRelation: "lokasi_gudang"
            referencedColumns: ["id"]
          },
        ]
      }
      mutasi_barang: {
        Row: {
          created_at: string | null
          id: number
          jumlah_permintaan: number
          jumlah_selesai: number | null
          nama_produk: string
          produk_id: number | null
          satuan_uom: string | null
          surat_jalan_id: number | null
        }
        Insert: {
          created_at?: string | null
          id?: never
          jumlah_permintaan: number
          jumlah_selesai?: number | null
          nama_produk: string
          produk_id?: number | null
          satuan_uom?: string | null
          surat_jalan_id?: number | null
        }
        Update: {
          created_at?: string | null
          id?: never
          jumlah_permintaan?: number
          jumlah_selesai?: number | null
          nama_produk?: string
          produk_id?: number | null
          satuan_uom?: string | null
          surat_jalan_id?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "mutasi_barang_produk_id_fkey"
            columns: ["produk_id"]
            isOneToOne: false
            referencedRelation: "produk"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mutasi_barang_surat_jalan_id_fkey"
            columns: ["surat_jalan_id"]
            isOneToOne: false
            referencedRelation: "surat_jalan_stok"
            referencedColumns: ["id"]
          },
        ]
      }
      pembayaran: {
        Row: {
          created_at: string | null
          faktur_id: number | null
          id: number
          jumlah_bayar: number
          metode_pembayaran: string | null
          nomor_bukti_bayar: string
          tanggal_bayar: string | null
        }
        Insert: {
          created_at?: string | null
          faktur_id?: number | null
          id?: never
          jumlah_bayar: number
          metode_pembayaran?: string | null
          nomor_bukti_bayar: string
          tanggal_bayar?: string | null
        }
        Update: {
          created_at?: string | null
          faktur_id?: number | null
          id?: never
          jumlah_bayar?: number
          metode_pembayaran?: string | null
          nomor_bukti_bayar?: string
          tanggal_bayar?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pembayaran_faktur_id_fkey"
            columns: ["faktur_id"]
            isOneToOne: false
            referencedRelation: "faktur_tagihan"
            referencedColumns: ["id"]
          },
        ]
      }
      pengaturan_kasir: {
        Row: {
          created_at: string | null
          id: number
          nama_penanggung_jawab: string | null
          nama_terminal_kasir: string
          saldo_awal_default: number | null
          saldo_penutupan_terakhir: number | null
          status_aktif: string | null
          tanggal_penutupan_terakhir: string | null
        }
        Insert: {
          created_at?: string | null
          id?: never
          nama_penanggung_jawab?: string | null
          nama_terminal_kasir: string
          saldo_awal_default?: number | null
          saldo_penutupan_terakhir?: number | null
          status_aktif?: string | null
          tanggal_penutupan_terakhir?: string | null
        }
        Update: {
          created_at?: string | null
          id?: never
          nama_penanggung_jawab?: string | null
          nama_terminal_kasir?: string
          saldo_awal_default?: number | null
          saldo_penutupan_terakhir?: number | null
          status_aktif?: string | null
          tanggal_penutupan_terakhir?: string | null
        }
        Relationships: []
      }
      penyesuaian_stok: {
        Row: {
          catatan: string | null
          created_at: string | null
          id: number
          nomor_opname: string
          status_opname: string | null
          tanggal_opname: string | null
        }
        Insert: {
          catatan?: string | null
          created_at?: string | null
          id?: never
          nomor_opname: string
          status_opname?: string | null
          tanggal_opname?: string | null
        }
        Update: {
          catatan?: string | null
          created_at?: string | null
          id?: never
          nomor_opname?: string
          status_opname?: string | null
          tanggal_opname?: string | null
        }
        Relationships: []
      }
      pesanan_pembelian: {
        Row: {
          created_at: string | null
          id: number
          nomor_pesanan: string
          pemasok_id: number | null
          perkiraan_tiba: string | null
          status_penagihan: string | null
          status_penerimaan: string | null
          status_persetujuan: string | null
          tanggal_pesanan: string | null
          total_nominal: number | null
        }
        Insert: {
          created_at?: string | null
          id?: never
          nomor_pesanan: string
          pemasok_id?: number | null
          perkiraan_tiba?: string | null
          status_penagihan?: string | null
          status_penerimaan?: string | null
          status_persetujuan?: string | null
          tanggal_pesanan?: string | null
          total_nominal?: number | null
        }
        Update: {
          created_at?: string | null
          id?: never
          nomor_pesanan?: string
          pemasok_id?: number | null
          perkiraan_tiba?: string | null
          status_penagihan?: string | null
          status_penerimaan?: string | null
          status_persetujuan?: string | null
          tanggal_pesanan?: string | null
          total_nominal?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "pesanan_pembelian_pemasok_id_fkey"
            columns: ["pemasok_id"]
            isOneToOne: false
            referencedRelation: "kontak_rekanan"
            referencedColumns: ["id"]
          },
        ]
      }
      produk: {
        Row: {
          aktif_di_kasir: boolean | null
          created_at: string | null
          harga_jual: number
          harga_modal: number | null
          harga_modal_ppn: number | null
          harga_resep: number | null
          id: number
          kategori_id: number | null
          kode_barcode: string | null
          kode_sku: string
          lokasi_rak: string | null
          margin_persen: number | null
          margin_resep_persen: number | null
          nama_produk: string
          nomor_batch: string | null
          satuan_uom: string | null
          status: string | null
          stok: number | null
          stok_maksimum: number | null
          stok_minimum: number | null
          tanggal_kadaluarsa: string | null
        }
        Insert: {
          aktif_di_kasir?: boolean | null
          created_at?: string | null
          harga_jual?: number
          harga_modal?: number | null
          harga_modal_ppn?: number | null
          harga_resep?: number | null
          id?: never
          kategori_id?: number | null
          kode_barcode?: string | null
          kode_sku: string
          lokasi_rak?: string | null
          margin_persen?: number | null
          margin_resep_persen?: number | null
          nama_produk: string
          nomor_batch?: string | null
          satuan_uom?: string | null
          status?: string | null
          stok?: number | null
          stok_maksimum?: number | null
          stok_minimum?: number | null
          tanggal_kadaluarsa?: string | null
        }
        Update: {
          aktif_di_kasir?: boolean | null
          created_at?: string | null
          harga_jual?: number
          harga_modal?: number | null
          harga_modal_ppn?: number | null
          harga_resep?: number | null
          id?: never
          kategori_id?: number | null
          kode_barcode?: string | null
          kode_sku?: string
          lokasi_rak?: string | null
          margin_persen?: number | null
          margin_resep_persen?: number | null
          nama_produk?: string
          nomor_batch?: string | null
          satuan_uom?: string | null
          status?: string | null
          stok?: number | null
          stok_maksimum?: number | null
          stok_minimum?: number | null
          tanggal_kadaluarsa?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "produk_kategori_id_fkey"
            columns: ["kategori_id"]
            isOneToOne: false
            referencedRelation: "kategori_produk"
            referencedColumns: ["id"]
          },
        ]
      }
      sesi_kasir: {
        Row: {
          created_at: string | null
          id: number
          kas_modal_awal: number | null
          kas_penutupan_akhir: number | null
          nama_kasir: string
          pengaturan_kasir_id: number | null
          status_sesi: string | null
          total_penjualan: number | null
          waktu_buka: string | null
          waktu_tutup: string | null
        }
        Insert: {
          created_at?: string | null
          id?: never
          kas_modal_awal?: number | null
          kas_penutupan_akhir?: number | null
          nama_kasir: string
          pengaturan_kasir_id?: number | null
          status_sesi?: string | null
          total_penjualan?: number | null
          waktu_buka?: string | null
          waktu_tutup?: string | null
        }
        Update: {
          created_at?: string | null
          id?: never
          kas_modal_awal?: number | null
          kas_penutupan_akhir?: number | null
          nama_kasir?: string
          pengaturan_kasir_id?: number | null
          status_sesi?: string | null
          total_penjualan?: number | null
          waktu_buka?: string | null
          waktu_tutup?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sesi_kasir_pengaturan_kasir_id_fkey"
            columns: ["pengaturan_kasir_id"]
            isOneToOne: false
            referencedRelation: "pengaturan_kasir"
            referencedColumns: ["id"]
          },
        ]
      }
      surat_jalan_stok: {
        Row: {
          created_at: string | null
          id: number
          nomor_surat_jalan: string
          pesanan_pembelian_id: number | null
          rekanan_id: number | null
          status_pengiriman: string | null
          tanggal_surat_jalan: string | null
        }
        Insert: {
          created_at?: string | null
          id?: never
          nomor_surat_jalan: string
          pesanan_pembelian_id?: number | null
          rekanan_id?: number | null
          status_pengiriman?: string | null
          tanggal_surat_jalan?: string | null
        }
        Update: {
          created_at?: string | null
          id?: never
          nomor_surat_jalan?: string
          pesanan_pembelian_id?: number | null
          rekanan_id?: number | null
          status_pengiriman?: string | null
          tanggal_surat_jalan?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "surat_jalan_stok_pesanan_pembelian_id_fkey"
            columns: ["pesanan_pembelian_id"]
            isOneToOne: false
            referencedRelation: "pesanan_pembelian"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "surat_jalan_stok_rekanan_id_fkey"
            columns: ["rekanan_id"]
            isOneToOne: false
            referencedRelation: "kontak_rekanan"
            referencedColumns: ["id"]
          },
        ]
      }
      transaksi_kasir: {
        Row: {
          catatan_resep: string | null
          created_at: string | null
          email_pelanggan: string | null
          id: number
          metode_bayar: string | null
          mode_tarif: string | null
          nama_kasir: string | null
          nama_pelanggan: string | null
          nomor_order: string
          nomor_struk: string
          pajak_ppn: number
          sesi_kasir_id: number | null
          status_transaksi: string | null
          subtotal: number
          total_belanja: number
          total_dibayar: number
          uang_kembali: number
        }
        Insert: {
          catatan_resep?: string | null
          created_at?: string | null
          email_pelanggan?: string | null
          id?: never
          metode_bayar?: string | null
          mode_tarif?: string | null
          nama_kasir?: string | null
          nama_pelanggan?: string | null
          nomor_order: string
          nomor_struk: string
          pajak_ppn?: number
          sesi_kasir_id?: number | null
          status_transaksi?: string | null
          subtotal?: number
          total_belanja?: number
          total_dibayar?: number
          uang_kembali?: number
        }
        Update: {
          catatan_resep?: string | null
          created_at?: string | null
          email_pelanggan?: string | null
          id?: never
          metode_bayar?: string | null
          mode_tarif?: string | null
          nama_kasir?: string | null
          nama_pelanggan?: string | null
          nomor_order?: string
          nomor_struk?: string
          pajak_ppn?: number
          sesi_kasir_id?: number | null
          status_transaksi?: string | null
          subtotal?: number
          total_belanja?: number
          total_dibayar?: number
          uang_kembali?: number
        }
        Relationships: [
          {
            foreignKeyName: "transaksi_kasir_sesi_kasir_id_fkey"
            columns: ["sesi_kasir_id"]
            isOneToOne: false
            referencedRelation: "sesi_kasir"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
