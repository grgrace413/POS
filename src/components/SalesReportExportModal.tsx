import React, { useState } from 'react';
import {
  Printer,
  Download,
  Share2,
  Copy,
  Check,
  X,
  MessageCircle,
  Receipt,
  Wallet,
  DollarSign,
  HandCoins,
  TrendingUp,
  FileText
} from 'lucide-react';
import { formatCurrency } from '../lib/utils';

interface SalesReportExportModalProps {
  onClose: () => void;
  dateRangeText: string;
  totalCobrado: number;
  cashSalesTotal: number;
  cashSalesCount: number;
  abonosCollectedTotal: number;
  abonosCollectedCount: number;
  totalSales: number;
  salesCount: number;
  creditSalesTotal: number;
  creditSalesCount: number;
  totalCost: number;
  totalGrossProfit: number;
}

export const SalesReportExportModal: React.FC<SalesReportExportModalProps> = ({
  onClose,
  dateRangeText,
  totalCobrado,
  cashSalesTotal,
  cashSalesCount,
  abonosCollectedTotal,
  abonosCollectedCount,
  totalSales,
  salesCount,
  creditSalesTotal,
  creditSalesCount,
  totalCost,
  totalGrossProfit
}) => {
  const [copied, setCopied] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  // Formatted Text for WhatsApp / Clipboard
  const getFormattedText = () => {
    let text = `=========================\n`;
    text += `   📊 REPORTE DE VENTAS   \n`;
    text += `=========================\n`;
    text += `Periodo: ${dateRangeText}\n`;
    text += `Fecha de Emisión: ${new Date().toLocaleDateString('es-CR')} ${new Date().toLocaleTimeString('es-CR', { hour: '2-digit', minute: '2-digit' })}\n`;
    text += `-------------------------\n`;
    text += `TOTAL EFECTIVAMENTE COBRADO: ${formatCurrency(totalCobrado)}\n`;
    text += `  • Ventas Contado (${cashSalesCount}): ${formatCurrency(cashSalesTotal)}\n`;
    text += `  • Abonos Recaudados (${abonosCollectedCount}): ${formatCurrency(abonosCollectedTotal)}\n`;
    text += `-------------------------\n`;
    text += `TOTAL FACTURADO (VENTAS): ${formatCurrency(totalSales)} (${salesCount} facturas)\n`;
    text += `  • Ventas a Crédito Emitidas (${creditSalesCount}): ${formatCurrency(creditSalesTotal)}\n`;
    text += `-------------------------\n`;
    text += `COSTO TOTAL: ${formatCurrency(totalCost)}\n`;
    text += `GANANCIA BRUTA: ${formatCurrency(totalGrossProfit)}\n`;
    text += `=========================\n`;
    return text;
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(getFormattedText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Error al copiar texto:', err);
    }
  };

  const handleWhatsAppShare = () => {
    const encodedText = encodeURIComponent(getFormattedText());
    window.open(`https://api.whatsapp.com/send?text=${encodedText}`, '_blank');
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Reporte de Ventas',
          text: getFormattedText()
        });
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          console.error('Error al compartir:', err);
        }
      }
    } else {
      handleWhatsAppShare();
    }
  };

  // Generate PNG canvas graphic
  const handleDownloadImage = () => {
    setIsGeneratingImage(true);

    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const width = 680;
      const height = 720;
      const scale = 2;

      canvas.width = width * scale;
      canvas.height = height * scale;
      ctx.scale(scale, scale);

      // Background
      ctx.fillStyle = '#0f172a'; // slate-900
      ctx.fillRect(0, 0, width, height);

      // Top Banner Header
      ctx.fillStyle = '#065f46'; // emerald-800
      ctx.fillRect(0, 0, width, 110);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('REPORTE CONSOLIDADO DE VENTAS', width / 2, 45);

      ctx.fillStyle = '#a7f3d0';
      ctx.font = '13px system-ui, sans-serif';
      ctx.fillText(`Periodo: ${dateRangeText}`, width / 2, 75);

      let y = 135;
      const padding = 35;

      // Card 1: Total Cobrado (High Impact)
      ctx.fillStyle = '#064e3b';
      ctx.fillRect(padding, y, width - padding * 2, 105);
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(padding, y, width - padding * 2, 105);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#6ee7b7';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('TOTAL EFECTIVAMENTE COBRADO (INGRESO REAL)', padding + 20, y + 30);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 30px system-ui, monospace';
      ctx.fillText(formatCurrency(totalCobrado), padding + 20, y + 70);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillText(`Contado: ${formatCurrency(cashSalesTotal)}`, width - padding - 20, y + 42);
      ctx.fillText(`Abonos: ${formatCurrency(abonosCollectedTotal)}`, width - padding - 20, y + 68);

      y += 125;

      // Grid: Ventas Contado vs Abonos vs Ventas Crédito
      const boxWidth = (width - padding * 2 - 20) / 2;

      // Box 1: Ventas Contado
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(padding, y, boxWidth, 100);
      ctx.strokeStyle = '#334155';
      ctx.strokeRect(padding, y, boxWidth, 100);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('VENTAS AL CONTADO', padding + 15, y + 25);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px system-ui, monospace';
      ctx.fillText(formatCurrency(cashSalesTotal), padding + 15, y + 58);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px system-ui, sans-serif';
      ctx.fillText(`${cashSalesCount} transacciones completadas`, padding + 15, y + 83);

      // Box 2: Abonos Cobrados
      const box2X = padding + boxWidth + 20;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(box2X, y, boxWidth, 100);
      ctx.strokeStyle = '#334155';
      ctx.strokeRect(box2X, y, boxWidth, 100);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#818cf8';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('ABONOS Y PRIMAS RECUPERADAS', box2X + 15, y + 25);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px system-ui, monospace';
      ctx.fillText(formatCurrency(abonosCollectedTotal), box2X + 15, y + 58);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px system-ui, sans-serif';
      ctx.fillText(`${abonosCollectedCount} abonos procesados`, box2X + 15, y + 83);

      y += 120;

      // Secondary Box: Total Facturado & Créditos
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(padding, y, width - padding * 2, 90);
      ctx.strokeStyle = '#475569';
      ctx.strokeRect(padding, y, width - padding * 2, 90);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('TOTAL FACTURADO (VENTAS CONTADO + CRÉDITO)', padding + 20, y + 28);

      ctx.font = 'bold 22px system-ui, monospace';
      ctx.fillStyle = '#38bdf8';
      ctx.fillText(formatCurrency(totalSales), padding + 20, y + 62);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#a5f3fc';
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillText(`Créditos emitidos: ${formatCurrency(creditSalesTotal)}`, width - padding - 20, y + 38);
      ctx.fillText(`${salesCount} facturas emitidas en total`, width - padding - 20, y + 62);

      y += 110;

      // Box Profit
      ctx.fillStyle = '#0f291e';
      ctx.fillRect(padding, y, width - padding * 2, 80);
      ctx.strokeStyle = '#10b981';
      ctx.strokeRect(padding, y, width - padding * 2, 80);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('GANANCIA BRUTA TOTAL', padding + 20, y + 30);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px system-ui, sans-serif';
      ctx.fillText(`Costo de mercancía vendida: ${formatCurrency(totalCost)}`, padding + 20, y + 55);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 22px system-ui, monospace';
      ctx.fillText(`+${formatCurrency(totalGrossProfit)}`, width - padding - 20, y + 48);

      y += 95;

      ctx.textAlign = 'center';
      ctx.fillStyle = '#64748b';
      ctx.font = 'italic 11px system-ui, sans-serif';
      ctx.fillText('Generado desde el Sistema POS & Control de Inventarios', width / 2, y);

      canvas.toBlob(blob => {
        if (!blob) return;
        const link = document.createElement('a');
        link.download = `Reporte_Ventas_${dateRangeText.replace(/\s+/g, '_')}.png`;
        link.href = URL.createObjectURL(blob);
        link.click();
        URL.revokeObjectURL(link.href);
      }, 'image/png');
    } catch (err) {
      console.error('Error al generar imagen de reporte:', err);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #printable-sales-report, #printable-sales-report * {
            visibility: visible !important;
          }
          #printable-sales-report {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            padding: 20px !important;
            background: #ffffff !important;
            color: #000000 !important;
            font-family: sans-serif !important;
            box-shadow: none !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 overflow-y-auto no-print">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl p-5 space-y-4 shadow-2xl relative my-auto">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-emerald-950 border border-emerald-800/80 rounded-xl text-emerald-400">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100">Compartir Reporte de Ventas</h3>
                <p className="text-xs text-emerald-400 font-mono font-bold">Periodo: {dateRangeText}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Printable Report Summary Card */}
          <div
            id="printable-sales-report"
            className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3 text-xs"
          >
            {/* Store / Report Title */}
            <div className="text-center pb-3 border-b border-dashed border-slate-800 space-y-1">
              <h2 className="text-base font-black text-slate-100 tracking-tight">REPORTE CONSOLIDADO DE VENTAS</h2>
              <p className="text-[11px] text-emerald-400 font-mono">Periodo: {dateRangeText}</p>
            </div>

            {/* Core Income Banner */}
            <div className="p-3 bg-emerald-950/60 border border-emerald-800/80 rounded-xl space-y-1">
              <div className="text-[10px] uppercase font-bold text-emerald-400 flex items-center gap-1">
                <Wallet className="w-3.5 h-3.5" />
                <span>Total Efectivamente Cobrado (Ingreso Real)</span>
              </div>
              <div className="text-2xl font-black text-emerald-300 font-mono">{formatCurrency(totalCobrado)}</div>
              <div className="flex justify-between text-[11px] text-emerald-300 font-medium pt-1 border-t border-emerald-800/60">
                <span>Contado: {formatCurrency(cashSalesTotal)}</span>
                <span>Abonos: {formatCurrency(abonosCollectedTotal)}</span>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
              <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg space-y-0.5">
                <div className="text-slate-400 font-sans font-bold text-[10px] uppercase">Ventas al Contado</div>
                <div className="text-slate-100 font-bold">{formatCurrency(cashSalesTotal)}</div>
                <div className="text-[10px] text-slate-400 font-sans">{cashSalesCount} ventas</div>
              </div>

              <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg space-y-0.5">
                <div className="text-indigo-400 font-sans font-bold text-[10px] uppercase">Abonos Cobrados</div>
                <div className="text-indigo-300 font-bold">{formatCurrency(abonosCollectedTotal)}</div>
                <div className="text-[10px] text-slate-400 font-sans">{abonosCollectedCount} abonos</div>
              </div>
            </div>

            {/* Total Facturado */}
            <div className="border-t border-b border-dashed border-slate-800 py-2 space-y-1 text-[11px] font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400">Total Facturado ({salesCount} facturas):</span>
                <span className="text-slate-100 font-bold">{formatCurrency(totalSales)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Ventas Crédito Emitidas:</span>
                <span className="text-indigo-400 font-bold">{formatCurrency(creditSalesTotal)} ({creditSalesCount} facturas)</span>
              </div>
              <div className="flex justify-between text-emerald-400 pt-1 border-t border-slate-800">
                <span>Ganancia Bruta:</span>
                <span className="font-bold">+{formatCurrency(totalGrossProfit)}</span>
              </div>
            </div>
          </div>

          {/* Sharing & Export Options */}
          <div className="space-y-2 pt-1 no-print">
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Opciones de Compartir & Exportar
            </label>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4 text-emerald-400" />
                <span>Imprimir / PDF</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadImage}
                disabled={isGeneratingImage}
                className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 text-cyan-400" />
                <span>{isGeneratingImage ? 'Generando...' : 'Descargar PNG'}</span>
              </button>

              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="py-2.5 px-3 bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border border-emerald-800 transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>Enviar por WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={navigator.share ? handleNativeShare : handleCopyText}
                className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400">¡Copiado!</span>
                  </>
                ) : (
                  <>
                    {navigator.share ? (
                      <Share2 className="w-4 h-4 text-indigo-400" />
                    ) : (
                      <Copy className="w-4 h-4 text-indigo-400" />
                    )}
                    <span>{navigator.share ? 'Compartir' : 'Copiar Texto'}</span>
                  </>
                )}
              </button>
            </div>

            <div className="pt-2 border-t border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-colors cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
