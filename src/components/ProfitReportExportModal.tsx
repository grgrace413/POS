import React, { useState } from 'react';
import {
  Printer,
  Download,
  Share2,
  Copy,
  Check,
  X,
  MessageCircle,
  Coins,
  TrendingUp,
  DollarSign,
  Scale,
  Wallet,
  Calendar
} from 'lucide-react';
import { formatCurrency } from '../lib/utils';

interface ProfitReportExportModalProps {
  onClose: () => void;
  dateRangeText: string;
  totalRevenue: number;
  totalCost: number;
  totalGrossProfit: number;
  globalMarginPercent: number;
  cashRevenue: number;
  cashProfit: number;
  creditRevenue: number;
  creditProfit: number;
  abonosCollectedTotal: number;
  totalRecaudadoJornada: number;
  topProducts: Array<{ productName: string; totalQty: number; profit: number }>;
}

export const ProfitReportExportModal: React.FC<ProfitReportExportModalProps> = ({
  onClose,
  dateRangeText,
  totalRevenue,
  totalCost,
  totalGrossProfit,
  globalMarginPercent,
  cashRevenue,
  cashProfit,
  creditRevenue,
  creditProfit,
  abonosCollectedTotal,
  totalRecaudadoJornada,
  topProducts
}) => {
  const [copied, setCopied] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  // Formatted Text Summary for WhatsApp / Clipboard
  const getFormattedText = () => {
    let text = `=========================\n`;
    text += ` 📊 REPORTE DE GANANCIAS & RENTABILIDAD \n`;
    text += `=========================\n`;
    text += `Periodo: ${dateRangeText}\n`;
    text += `Fecha de Emisión: ${new Date().toLocaleDateString('es-CR')} ${new Date().toLocaleTimeString('es-CR', { hour: '2-digit', minute: '2-digit' })}\n`;
    text += `-------------------------\n`;
    text += `VENTAS TOTALES: ${formatCurrency(totalRevenue)}\n`;
    text += `COSTO DE MERCANCÍA: ${formatCurrency(totalCost)}\n`;
    text += `GANANCIA BRUTA: ${formatCurrency(totalGrossProfit)}\n`;
    text += `MARGEN GLOBAL: ${globalMarginPercent.toFixed(1)}%\n`;
    text += `-------------------------\n`;
    text += `• Venta Contado: ${formatCurrency(cashRevenue)} (Ganancia: ${formatCurrency(cashProfit)})\n`;
    text += `• Venta Crédito: ${formatCurrency(creditRevenue)} (Ganancia: ${formatCurrency(creditProfit)})\n`;
    text += `• Abonos Cobrados: ${formatCurrency(abonosCollectedTotal)}\n`;
    text += `-------------------------\n`;
    text += `RECAUDADO EN JORNADA: ${formatCurrency(totalRecaudadoJornada)}\n`;

    if (topProducts.length > 0) {
      text += `-------------------------\n`;
      text += `TOP PRODUCTOS MÁS RENTABLES:\n`;
      topProducts.slice(0, 5).forEach((p, i) => {
        text += `${i + 1}. ${p.productName} (${p.totalQty} unds) -> +${formatCurrency(p.profit)}\n`;
      });
    }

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
          title: 'Reporte de Ganancias',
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

  // Generate PNG summary graphic using HTML5 Canvas
  const handleDownloadImage = () => {
    setIsGeneratingImage(true);

    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const width = 700;
      const height = 760;
      const scale = 2;

      canvas.width = width * scale;
      canvas.height = height * scale;
      ctx.scale(scale, scale);

      // Background
      ctx.fillStyle = '#0f172a'; // slate-900
      ctx.fillRect(0, 0, width, height);

      // Top Header
      ctx.fillStyle = '#065f46'; // emerald-800
      ctx.fillRect(0, 0, width, 110);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('REPORTE DE GANANCIAS & RENTABILIDAD', width / 2, 45);

      ctx.fillStyle = '#a7f3d0';
      ctx.font = '13px system-ui, sans-serif';
      ctx.fillText(`Periodo: ${dateRangeText}`, width / 2, 75);

      let y = 135;
      const padding = 35;

      // Card 1: Gross Profit Banner
      ctx.fillStyle = '#064e3b';
      ctx.fillRect(padding, y, width - padding * 2, 100);
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(padding, y, width - padding * 2, 100);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#6ee7b7';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('GANANCIA BRUTA TOTAL', padding + 20, y + 30);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 30px system-ui, monospace';
      ctx.fillText(formatCurrency(totalGrossProfit), padding + 20, y + 70);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#a7f3d0';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.fillText(`Margen: ${globalMarginPercent.toFixed(1)}%`, width - padding - 20, y + 30);

      ctx.font = '12px system-ui, sans-serif';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(`Venta: ${formatCurrency(totalRevenue)}`, width - padding - 20, y + 68);

      y += 120;

      // Grid: Contado vs Crédito vs Jornada
      const boxWidth = (width - padding * 2 - 20) / 2;

      // Box 1: Contado
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(padding, y, boxWidth, 110);
      ctx.strokeStyle = '#334155';
      ctx.strokeRect(padding, y, boxWidth, 110);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('VENTAS Y GANANCIA CONTADO', padding + 15, y + 25);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillText('Venta Total:', padding + 15, y + 52);
      ctx.fillText('Ganancia Net:', padding + 15, y + 78);

      ctx.textAlign = 'right';
      ctx.font = 'bold 12px system-ui, monospace';
      ctx.fillText(formatCurrency(cashRevenue), padding + boxWidth - 15, y + 52);
      ctx.fillStyle = '#34d399';
      ctx.fillText(`+${formatCurrency(cashProfit)}`, padding + boxWidth - 15, y + 78);

      // Box 2: Crédito
      const box2X = padding + boxWidth + 20;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(box2X, y, boxWidth, 110);
      ctx.strokeStyle = '#334155';
      ctx.strokeRect(box2X, y, boxWidth, 110);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#818cf8';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('VENTAS Y GANANCIA CRÉDITO', box2X + 15, y + 25);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillText('Venta Total:', box2X + 15, y + 52);
      ctx.fillText('Ganancia Net:', box2X + 15, y + 78);

      ctx.textAlign = 'right';
      ctx.font = 'bold 12px system-ui, monospace';
      ctx.fillText(formatCurrency(creditRevenue), box2X + boxWidth - 15, y + 52);
      ctx.fillStyle = '#818cf8';
      ctx.fillText(`+${formatCurrency(creditProfit)}`, box2X + boxWidth - 15, y + 78);

      y += 130;

      // Box 3: Recaudado en Jornada
      ctx.fillStyle = '#111827';
      ctx.fillRect(padding, y, width - padding * 2, 80);
      ctx.strokeStyle = '#059669';
      ctx.strokeRect(padding, y, width - padding * 2, 80);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('RECAUDACIÓN DE JORNADA (EFECTIVO/SINPE)', padding + 20, y + 30);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px system-ui, sans-serif';
      ctx.fillText('(Venta Contado + Abonos a Crédito Recaudados)', padding + 20, y + 55);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#a7f3d0';
      ctx.font = 'bold 22px system-ui, monospace';
      ctx.fillText(formatCurrency(totalRecaudadoJornada), width - padding - 20, y + 48);

      y += 100;

      // Top Products Table
      if (topProducts.length > 0) {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(padding, y, width - padding * 2, 180);
        ctx.strokeStyle = '#334155';
        ctx.strokeRect(padding, y, width - padding * 2, 180);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.fillText('TOP PRODUCTOS MÁS RENTABLES', padding + 20, y + 25);

        let tableY = y + 50;
        topProducts.slice(0, 4).forEach((prod, index) => {
          ctx.fillStyle = '#94a3b8';
          ctx.font = '12px system-ui, sans-serif';
          ctx.fillText(`${index + 1}. ${prod.productName}`, padding + 20, tableY);

          ctx.textAlign = 'center';
          ctx.fillText(`${prod.totalQty} unds`, width / 2, tableY);

          ctx.textAlign = 'right';
          ctx.fillStyle = '#34d399';
          ctx.font = 'bold 12px system-ui, monospace';
          ctx.fillText(`+${formatCurrency(prod.profit)}`, width - padding - 20, tableY);

          tableY += 30;
        });
      }

      // Convert Canvas to Blob & Download
      canvas.toBlob(blob => {
        if (!blob) return;
        const link = document.createElement('a');
        link.download = `Reporte_Ganancias_${dateRangeText.replace(/\s+/g, '_')}.png`;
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
          #printable-profit-report, #printable-profit-report * {
            visibility: visible !important;
          }
          #printable-profit-report {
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
                <Coins className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100">Compartir Reporte de Ganancias</h3>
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
            id="printable-profit-report"
            className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3 text-xs"
          >
            {/* Store/Report Header */}
            <div className="text-center pb-3 border-b border-dashed border-slate-800 space-y-1">
              <h2 className="text-base font-black text-slate-100 tracking-tight">REPORTE DE GANANCIAS & RENTABILIDAD</h2>
              <p className="text-[11px] text-emerald-400 font-mono">Periodo: {dateRangeText}</p>
            </div>

            {/* Core KPIs Grid */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-3 bg-emerald-950/50 border border-emerald-800/80 rounded-xl space-y-1">
                <div className="text-[10px] uppercase font-bold text-emerald-400">Ganancia Bruta Total</div>
                <div className="text-xl font-black text-emerald-300 font-mono">{formatCurrency(totalGrossProfit)}</div>
                <div className="text-[10px] text-emerald-400 font-bold">Margen: {globalMarginPercent.toFixed(1)}%</div>
              </div>

              <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                <div className="text-[10px] uppercase font-bold text-slate-400">Ventas Totales</div>
                <div className="text-lg font-bold text-slate-100 font-mono">{formatCurrency(totalRevenue)}</div>
                <div className="text-[10px] text-slate-400">Costo: {formatCurrency(totalCost)}</div>
              </div>
            </div>

            {/* Contado vs Crédito Breakdown */}
            <div className="border-t border-b border-dashed border-slate-800 py-2.5 space-y-1.5 font-mono text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-400">Ventas Contado:</span>
                <span className="text-slate-200 font-bold">{formatCurrency(cashRevenue)} <span className="text-emerald-400">(+{formatCurrency(cashProfit)})</span></span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Ventas Crédito:</span>
                <span className="text-slate-200 font-bold">{formatCurrency(creditRevenue)} <span className="text-indigo-400">(+{formatCurrency(creditProfit)})</span></span>
              </div>
              <div className="flex justify-between text-emerald-400 font-semibold pt-1 border-t border-slate-800/60">
                <span>Recaudado en Jornada:</span>
                <span className="font-bold">{formatCurrency(totalRecaudadoJornada)}</span>
              </div>
            </div>

            {/* Top Products Table */}
            {topProducts.length > 0 && (
              <div className="space-y-1 pt-1">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Top Productos Rentables</div>
                <div className="space-y-1">
                  {topProducts.slice(0, 3).map((p, i) => (
                    <div key={i} className="flex justify-between text-[11px] bg-slate-900/60 p-1.5 rounded border border-slate-800/60 font-mono">
                      <span className="text-slate-300 font-medium truncate max-w-[180px]">{i + 1}. {p.productName}</span>
                      <span className="text-emerald-400 font-bold">+{formatCurrency(p.profit)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Options */}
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
