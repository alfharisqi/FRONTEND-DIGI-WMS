import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, Download, RefreshCw } from 'lucide-react';
import { API_BASE_URL } from '../../config/api';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DataTable } from '@/components/ui/data-table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const formatIDR = (val) => `Rp ${Number(val || 0).toLocaleString('id-ID')}`;

export default function ReportsAccountingPage({ showNotification }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/reports/overview`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Gagal memuat laporan.');
      setData(json.data || null);
    } catch (err) {
      showNotification?.(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showNotification]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const exportJournalCsv = () => {
    const entries = data?.accounting_summary?.journal_entries || [];
    const lines = [
      'Kode Akun,Nama Akun,Debit (IDR),Kredit (IDR),Keterangan',
      ...entries.map(
        (e) =>
          `"${e.account_code}","${e.account_name}",${e.debit},${e.credit},"${String(e.notes || '').replace(/"/g, '""')}"`
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Jurnal_Akuntansi_DIGI_WMS_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showNotification?.('File CSV Jurnal Akuntansi berhasil diunduh!', 'success');
  };

  const acc = data?.accounting_summary || {};
  const journalEntries = useMemo(
    () => (Array.isArray(acc.journal_entries) ? acc.journal_entries : []),
    [acc.journal_entries]
  );
  const stockValuation = useMemo(
    () => (Array.isArray(data?.stock_valuation) ? data.stock_valuation : []),
    [data?.stock_valuation]
  );
  const movements = useMemo(
    () => (Array.isArray(data?.movements) ? data.movements : []),
    [data?.movements]
  );
  const opnameSessions = useMemo(
    () => (Array.isArray(data?.opname_sessions) ? data.opname_sessions : []),
    [data?.opname_sessions]
  );
  const gateIncidents = useMemo(
    () => (Array.isArray(data?.gate_incidents) ? data.gate_incidents : []),
    [data?.gate_incidents]
  );
  const posSales = useMemo(
    () => (Array.isArray(data?.pos_sales) ? data.pos_sales : []),
    [data?.pos_sales]
  );

  const accountingColumns = useMemo(
    () => [
      { accessorKey: 'account_code', header: 'Kode Akun', cell: ({ row }) => <span className="font-mono font-bold">{row.original.account_code}</span> },
      { accessorKey: 'account_name', header: 'Nama Akun' },
      { accessorKey: 'debit', header: 'Debit', cell: ({ row }) => <span className="font-mono">{formatIDR(row.original.debit)}</span> },
      { accessorKey: 'credit', header: 'Kredit', cell: ({ row }) => <span className="font-mono">{formatIDR(row.original.credit)}</span> },
      { accessorKey: 'notes', header: 'Keterangan', cell: ({ row }) => <span className="text-muted-foreground">{row.original.notes}</span> },
    ],
    []
  );

  const stockColumns = useMemo(
    () => [
      { accessorKey: 'sku', header: 'SKU', cell: ({ row }) => <span className="font-mono font-semibold">{String(row.original.sku ?? '-')}</span> },
      { accessorKey: 'name', header: 'Nama Produk', cell: ({ row }) => <span>{String(row.original.name ?? '-')}</span> },
      { accessorKey: 'in_rack_qty', header: 'Di Rak', cell: ({ row }) => <span className="font-mono">{Number(row.original.in_rack_qty ?? 0)}</span> },
      { accessorKey: 'staging_qty', header: 'Staging', cell: ({ row }) => <span className="font-mono">{Number(row.original.staging_qty ?? 0)}</span> },
      { accessorKey: 'unit_price', header: 'Harga Satuan', cell: ({ row }) => <span className="font-mono">{formatIDR(row.original.unit_price)}</span> },
      { accessorKey: 'total_value', header: 'Total Nilai', cell: ({ row }) => <span className="font-mono font-bold">{formatIDR(row.original.total_value)}</span> },
    ],
    []
  );

  const movementColumns = useMemo(
    () => [
      { accessorKey: 'created_at', header: 'Waktu', cell: ({ row }) => <span className="font-mono text-xs">{row.original.created_at ? new Date(row.original.created_at).toLocaleString('id-ID') : '-'}</span> },
      { accessorKey: 'movement_type', header: 'Tipe Mutasi', cell: ({ row }) => <Badge variant="outline" className="font-mono text-[10px]">{String(row.original.movement_type ?? '-')}</Badge> },
      { accessorKey: 'sku', header: 'SKU / Produk', cell: ({ row }) => <span>{row.original.sku || '-'} · {row.original.product_name || '-'}</span> },
      { accessorKey: 'qty_delta', header: 'Qty', cell: ({ row }) => <span className="font-mono font-bold">{Number(row.original.qty_delta ?? row.original.qty_change ?? 0)}</span> },
      { accessorKey: 'reference_doc', header: 'Referensi', cell: ({ row }) => <span>{String(row.original.reference_doc ?? '-')}</span> },
    ],
    []
  );

  const opnameColumns = useMemo(
    () => [
      { accessorKey: 'zone_code', header: 'Zona', cell: ({ row }) => <span className="font-mono font-bold">{String(row.original.zone_code ?? '-')}</span> },
      { accessorKey: 'status', header: 'Status', cell: ({ row }) => <Badge variant="outline">{String(row.original.status ?? '-')}</Badge> },
      { accessorKey: 'expected_count', header: 'Ekspektasi', cell: ({ row }) => <span className="font-mono">{Number(row.original.expected_count ?? 0)}</span> },
      { accessorKey: 'scanned_count', header: 'Terpindai', cell: ({ row }) => <span className="font-mono">{Number(row.original.scanned_count ?? 0)}</span> },
      { accessorKey: 'created_at', header: 'Waktu', cell: ({ row }) => <span className="font-mono text-xs">{row.original.created_at ? new Date(row.original.created_at).toLocaleString('id-ID') : '-'}</span> },
    ],
    []
  );

  const gateColumns = useMemo(
    () => [
      { accessorKey: 'created_at', header: 'Waktu', cell: ({ row }) => <span className="font-mono text-xs">{row.original.created_at ? new Date(row.original.created_at).toLocaleString('id-ID') : '-'}</span> },
      { accessorKey: 'epc', header: 'EPC', cell: ({ row }) => <span className="font-mono font-semibold">{String(row.original.epc ?? '-')}</span> },
      { accessorKey: 'severity', header: 'Severity', cell: ({ row }) => <Badge variant="destructive">{String(row.original.severity ?? 'CRITICAL')}</Badge> },
      { accessorKey: 'status', header: 'Status', cell: ({ row }) => <Badge variant="outline">{String(row.original.status ?? '-')}</Badge> },
      { accessorKey: 'message', header: 'Keterangan', cell: ({ row }) => <span>{String(row.original.message ?? '-')}</span> },
    ],
    []
  );

  const salesColumns = useMemo(
    () => [
      { accessorKey: 'invoice_no', header: 'No. Invoice', cell: ({ row }) => <span className="font-mono font-bold">{String(row.original.invoice_no ?? '-')}</span> },
      { accessorKey: 'customer_name', header: 'Pelanggan', cell: ({ row }) => <span>{String(row.original.customer_name ?? 'Umum')}</span> },
      { accessorKey: 'payment_method', header: 'Metode', cell: ({ row }) => <span>{String(row.original.payment_method ?? '-')}</span> },
      { accessorKey: 'total_amount', header: 'Total', cell: ({ row }) => <span className="font-mono font-bold">{formatIDR(row.original.total_amount)}</span> },
      { accessorKey: 'created_at', header: 'Waktu', cell: ({ row }) => <span className="font-mono text-xs">{row.original.created_at ? new Date(row.original.created_at).toLocaleString('id-ID') : '-'}</span> },
    ],
    []
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-muted/50 text-foreground">
            <BarChart3 className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Laporan Lengkap &amp; Integrasi Akuntansi</h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Valuasi stok, pergerakan ledger, hasil opname, insiden gate, penjualan POS, serta ringkasan jurnal akuntansi.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={loadReports} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button type="button" size="sm" onClick={exportJournalCsv} disabled={!data}>
            <Download className="h-4 w-4" />
            Ekspor Jurnal CSV
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Valuasi Persediaan</CardDescription>
            <CardTitle className="text-xl font-bold">{formatIDR(acc.inventory_valuation_idr)}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Total nilai stok barang di gudang
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Omzet Penjualan POS</CardDescription>
            <CardTitle className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
              {formatIDR(acc.pos_revenue_idr)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Retur tercatat: {formatIDR(acc.pos_returns_idr)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Nilai Buku Aset Tetap</CardDescription>
            <CardTitle className="text-xl font-bold">{formatIDR(acc.asset_book_value_idr)}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Akumulasi susut: {formatIDR(acc.asset_accumulated_depreciation_idr)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Beban Maintenance Aset</CardDescription>
            <CardTitle className="text-xl font-bold text-amber-600 dark:text-amber-400">
              {formatIDR(acc.maintenance_expense_idr)}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Total biaya servis &amp; perawatan
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="accounting" className="space-y-4">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="accounting">Akuntansi &amp; Jurnal</TabsTrigger>
          <TabsTrigger value="stock">Stok &amp; Valuasi</TabsTrigger>
          <TabsTrigger value="movements">Pergerakan Ledger</TabsTrigger>
          <TabsTrigger value="opname">Selisih Opname</TabsTrigger>
          <TabsTrigger value="gate">Insiden Gate</TabsTrigger>
          <TabsTrigger value="sales">Penjualan POS</TabsTrigger>
        </TabsList>

        <TabsContent value="accounting">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Ringkasan Jurnal Umum (Siap Impor Akuntansi)</CardTitle>
              <CardDescription>
                Rekap saldo akun persediaan, penjualan POS, retur, aset tetap, penyusutan, dan pemeliharaan.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <DataTable
                key="accounting-table"
                data={journalEntries}
                columns={accountingColumns}
                searchPlaceholder="Cari kode atau nama akun..."
                emptyMessage="Belum ada data jurnal."
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stock">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Laporan Valuasi Stok per SKU</CardTitle>
            </CardHeader>
            <CardContent>
              <DataTable
                key="stock-table"
                data={stockValuation}
                columns={stockColumns}
                searchPlaceholder="Cari SKU atau produk..."
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="movements">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Laporan Pergerakan Stok (100 Mutasi Terbaru)</CardTitle>
            </CardHeader>
            <CardContent>
              <DataTable
                key="movements-table"
                data={movements}
                columns={movementColumns}
                searchPlaceholder="Cari tipe mutasi, SKU, atau referensi..."
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="opname">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Laporan Sesi &amp; Selisih Stock Opname</CardTitle>
            </CardHeader>
            <CardContent>
              <DataTable
                key="opname-table"
                data={opnameSessions}
                columns={opnameColumns}
                searchPlaceholder="Cari zona atau status opname..."
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="gate">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Laporan Insiden &amp; Alarm Gerbang RFID</CardTitle>
            </CardHeader>
            <CardContent>
              <DataTable
                key="gate-table"
                data={gateIncidents}
                columns={gateColumns}
                searchPlaceholder="Cari EPC atau keterangan insiden..."
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sales">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Laporan Penjualan Kasir POS</CardTitle>
            </CardHeader>
            <CardContent>
              <DataTable
                key="sales-table"
                data={posSales}
                columns={salesColumns}
                searchPlaceholder="Cari invoice atau pelanggan..."
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
