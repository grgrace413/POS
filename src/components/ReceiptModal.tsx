import React, { useState, useRef } from 'react';
import {
  Printer,
  Download,
  Share2,
  Copy,
  Check,
  X,
  MessageCircle,
  Receipt,
  ShoppingBag,
  Plus
} from 'lucide-react';
import { Sale } from '../types';
import { formatCurrency } from '../lib/utils';

interface ReceiptModalProps {
  sale: Sale;
  onClose: () => void;
  onNewSale?: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  sale,
  onClose,
  onNewSale
}) => {
  const [copied, setCopied] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const receiptRef = useRef<HTMLDivElement>(null);

  // Format receipt text for WhatsApp or clipboard
  const getFormattedText = () => {
    let text = `=========================\n`;
    text += `   COMPROBANTE DE VENTA   \n`;
    text += `=========================\n`;
    text += `Nº Comprobante: ${sale.saleNumber}\n`;
    text += `Fecha: ${sale.date}\n`;
    text += `Cliente: ${sale.customerName}\n`;
    text += `Modalidad: ${sale.type === 'credito' ? 'CRÉDITO' : 'CONTADO (' + sale.paymentMethod + ')'}\n`;
    text += `-------------------------\n`;
    text += `PRODUCTOS:\n`;
    sale.items.forEach(item => {
      text += `${item.quantity}x ${item.productName}\n`;
      text += `   ${formatCurrency(item.unitPrice)} c/u -> ${formatCurrency(item.subtotal)}\n`;
    });
    text += `-------------------------\n`;
    text += `Subtotal: ${formatCurrency(sale.subtotal)}\n`;
    if (sale.discount > 0) {
      text += `Descuento: -${formatCurrency(sale.discount)}\n`;
    }
    if ((sale.taxTotal || 0) > 0) {
      text += `IVA (${sale.taxRate || 13}%): +${formatCurrency(sale.taxTotal || 0)}\n`;
    }
    text += `TOTAL: ${formatCurrency(sale.total)}\n`;

    if (sale.type === 'credito') {
      text += `-------------------------\n`;
      text += `Plazo Crédito: ${sale.creditTermDays || 30} días\n`;
      text += `Vencimiento: ${sale.dueDate || 'N/A'}\n`;
      if ((sale.downPayment || 0) > 0) {
        text += `Prima Inicial: ${formatCurrency(sale.downPayment || 0)}\n`;
      }
      text += `Saldo Pendiente: ${formatCurrency(sale.balanceDue)}\n`;
    }

    text += `=========================\n`;
    text += `¡Gracias por su compra!\n`;
    return text;
  };

  // Copy text to clipboard
  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(getFormattedText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.error('Error al copiar texto:', err);
    }
  };

  // Share via WhatsApp
  const handleWhatsAppShare = () => {
    const encodedText = encodeURIComponent(getFormattedText());
    window.open(`https://api.whatsapp.com/send?text=${encodedText}`, '_blank');
  };

  // Native Web Share API if supported
  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Comprobante ${sale.saleNumber}`,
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

  // Generate PNG image using Canvas
  const handleDownloadImage = () => {
    setIsGeneratingImage(true);

    try {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const width = 600;
      const padding = 40;
      const lineHeight = 28;

      // Estimate height required
      const baseLines = 14;
      const itemLines = sale.items.length * 2;
      const creditLines = sale.type === 'credito' ? 5 : 0;
      const estimatedHeight = padding * 2 + (baseLines + itemLines + creditLines) * lineHeight + 120;

      // Set canvas scale for high DPI
      const scale = 2;
      canvas.width = width * scale;
      canvas.height = estimatedHeight * scale;
      ctx.scale(scale, scale);

      // Background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, estimatedHeight);

      // Top Banner / Header
      ctx.fillStyle = '#0f172a'; // slate-900
      ctx.fillRect(0, 0, width, 100);

      // Store Title
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('COMPROBANTE DE VENTA', width / 2, 48);

      ctx.fillStyle = '#10b981'; // emerald-500
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.fillText(`Nº ${sale.saleNumber}`, width / 2, 76);

      let y = 130;
      ctx.textAlign = 'left';

      // Meta info section
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(padding, y, width - padding * 2, 85);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.strokeRect(padding, y, width - padding * 2, 85);

      ctx.fillStyle = '#475569';
      ctx.font = '13px system-ui, sans-serif';
      ctx.fillText('Fecha:', padding + 15, y + 25);
      ctx.fillText('Cliente:', padding + 15, y + 50);
      ctx.fillText('Modalidad:', padding + 15, y + 72);

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillText(sale.date, padding + 100, y + 25);
      ctx.fillText(sale.customerName, padding + 100, y + 50);
      ctx.fillText(
        sale.type === 'credito' ? 'CRÉDITO' : `CONTADO (${sale.paymentMethod})`,
        padding + 100,
        y + 72
      );

      y += 110;

      // Items Table Header
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(padding, y, width - padding * 2, 32);

      ctx.fillStyle = '#334155';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('CANT / DESCRIPCIÓN', padding + 15, y + 21);
      ctx.textAlign = 'right';
      ctx.fillText('TOTAL', width - padding - 15, y + 21);

      y += 42;

      // Table Items
      sale.items.forEach(item => {
        ctx.textAlign = 'left';
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 13px system-ui, sans-serif';
        ctx.fillText(`${item.quantity}x  ${item.productName}`, padding + 15, y);

        ctx.textAlign = 'right';
        ctx.font = 'bold 13px system-ui, monospace';
        ctx.fillText(formatCurrency(item.subtotal), width - padding - 15, y);

        y += 20;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#64748b';
        ctx.font = '11px system-ui, sans-serif';
        ctx.fillText(`Precio Unit: ${formatCurrency(item.unitPrice)}`, padding + 40, y);

        y += 22;
        ctx.strokeStyle = '#f1f5f9';
        ctx.beginPath();
        ctx.moveTo(padding, y - 10);
        ctx.lineTo(width - padding, y - 10);
        ctx.stroke();
      });

      y += 10;

      // Totals Box
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(padding, y, width - padding * 2, 110);
      ctx.strokeStyle = '#cbd5e1';
      ctx.strokeRect(padding, y, width - padding * 2, 110);

      const totXLabel = padding + 20;
      const totXValue = width - padding - 20;
      let totY = y + 25;

      ctx.font = '13px system-ui, sans-serif';
      ctx.fillStyle = '#475569';
      ctx.textAlign = 'left';
      ctx.fillText('Subtotal:', totXLabel, totY);
      ctx.textAlign = 'right';
      ctx.fillText(formatCurrency(sale.subtotal), totXValue, totY);

      if (sale.discount > 0) {
        totY += 22;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#e11d48';
        ctx.fillText('Descuento:', totXLabel, totY);
        ctx.textAlign = 'right';
        ctx.fillText(`-${formatCurrency(sale.discount)}`, totXValue, totY);
      }

      if ((sale.taxTotal || 0) > 0) {
        totY += 22;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#047857';
        ctx.fillText(`IVA (${sale.taxRate || 13}%):`, totXLabel, totY);
        ctx.textAlign = 'right';
        ctx.fillText(`+${formatCurrency(sale.taxTotal || 0)}`, totXValue, totY);
      }

      totY += 26;
      ctx.strokeStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(totXLabel, totY - 18);
      ctx.lineTo(totXValue, totY - 18);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.font = 'bold 16px system-ui, sans-serif';
      ctx.fillStyle = '#0f172a';
      ctx.fillText('TOTAL VENTA:', totXLabel, totY);

      ctx.textAlign = 'right';
      ctx.font = 'bold 18px system-ui, monospace';
      ctx.fillStyle = '#059669';
      ctx.fillText(formatCurrency(sale.total), totXValue, totY);

      y += 135;

      // Credit section if applicable
      if (sale.type === 'credito') {
        ctx.fillStyle = '#eef2ff';
        ctx.fillRect(padding, y, width - padding * 2, 80);
        ctx.strokeStyle = '#c7d2fe';
        ctx.strokeRect(padding, y, width - padding * 2, 80);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#4338ca';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.fillText('DETALLE DE CRÉDITO', padding + 15, y + 22);

        ctx.font = '12px system-ui, sans-serif';
        ctx.fillStyle = '#334155';
        ctx.fillText(`Plazo: ${sale.creditTermDays || 30} días`, padding + 15, y + 45);
        ctx.fillText(`Vencimiento: ${sale.dueDate || 'N/A'}`, padding + 180, y + 45);

        ctx.font = 'bold 13px system-ui, sans-serif';
        ctx.fillStyle = '#b91c1c';
        ctx.fillText(`Saldo Pendiente: ${formatCurrency(sale.balanceDue)}`, padding + 15, y + 68);

        y += 100;
      }

      // Footer message
      ctx.textAlign = 'center';
      ctx.fillStyle = '#64748b';
      ctx.font = 'italic 12px system-ui, sans-serif';
      ctx.fillText('¡Gracias por su preferencia!', width / 2, y);

      // Convert to Blob & Download
      canvas.toBlob(blob => {
        if (!blob) return;
        const link = document.createElement('a');
        link.download = `Comprobante_${sale.saleNumber}.png`;
        link.href = URL.createObjectURL(blob);
        link.click();
        URL.revokeObjectURL(link.href);
      }, 'image/png');
    } catch (err) {
      console.error('Error al generar imagen de comprobante:', err);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  // Standard Print Handler
  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      {/* Styles to strictly format print output */}
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #printable-receipt, #printable-receipt * {
            visibility: visible !important;
          }
          #printable-receipt {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 80mm !important;
            margin: 0 auto !important;
            padding: 10px !important;
            background: #ffffff !important;
            color: #000000 !important;
            font-family: monospace !important;
            box-shadow: none !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      {/* Main Modal Backdrop */}
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50 overflow-y-auto no-print">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-5 space-y-4 shadow-2xl relative my-auto">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-emerald-950 border border-emerald-800/80 rounded-xl text-emerald-400">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100">Comprobante de Venta</h3>
                <p className="text-xs text-emerald-400 font-mono font-bold">{sale.saleNumber}</p>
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

          {/* Receipt View Card */}
          <div
            id="printable-receipt"
            ref={receiptRef}
            className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3 text-xs"
          >
            {/* Header / Store title */}
            <div className="text-center pb-3 border-b border-dashed border-slate-800 space-y-0.5">
              <div className="flex items-center justify-center gap-1.5 text-slate-100 font-black text-sm">
                <ShoppingBag className="w-4 h-4 text-emerald-400" />
                <span>RECIBO DE VENTA</span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono">{sale.date}</p>
            </div>

            {/* Customer & Type */}
            <div className="space-y-1 text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Cliente:</span>
                <span className="text-slate-100 font-bold">{sale.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Modalidad:</span>
                <span className={`font-bold ${sale.type === 'credito' ? 'text-indigo-400' : 'text-emerald-400'}`}>
                  {sale.type === 'credito' ? 'CRÉDITO' : `CONTADO (${sale.paymentMethod})`}
                </span>
              </div>
            </div>

            {/* Credit details if applicable */}
            {sale.type === 'credito' && (
              <div className="bg-indigo-950/40 border border-indigo-900/60 rounded-lg p-2.5 space-y-1 text-[11px]">
                <div className="flex justify-between text-indigo-300">
                  <span>Plazo Otorgado:</span>
                  <span className="font-bold">{sale.creditTermDays || 30} días</span>
                </div>
                <div className="flex justify-between text-indigo-300">
                  <span>Vencimiento:</span>
                  <span className="font-bold text-amber-400">{sale.dueDate || 'N/A'}</span>
                </div>
                {(sale.downPayment || 0) > 0 && (
                  <div className="flex justify-between text-emerald-400 pt-1 border-t border-indigo-900/60">
                    <span>Prima Inicial:</span>
                    <span className="font-bold">{formatCurrency(sale.downPayment || 0)}</span>
                  </div>
                )}
                <div className="flex justify-between text-rose-400 font-bold pt-1 border-t border-indigo-900/60">
                  <span>Saldo Pendiente:</span>
                  <span>{formatCurrency(sale.balanceDue)}</span>
                </div>
              </div>
            )}

            {/* Itemized Table */}
            <div className="border-t border-b border-dashed border-slate-800 py-2.5 space-y-1.5 max-h-48 overflow-y-auto">
              {sale.items.map((item, i) => (
                <div key={i} className="flex justify-between text-slate-200 text-[11px]">
                  <div className="pr-2">
                    <div className="font-semibold">{item.quantity}x {item.productName}</div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      {formatCurrency(item.unitPrice)} c/u
                    </div>
                  </div>
                  <div className="font-bold font-mono text-slate-100 shrink-0">
                    {formatCurrency(item.subtotal)}
                  </div>
                </div>
              ))}
            </div>

            {/* Financial Totals */}
            <div className="space-y-1 font-mono text-[11px] pt-1">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal:</span>
                <span>{formatCurrency(sale.subtotal)}</span>
              </div>
              {sale.discount > 0 && (
                <div className="flex justify-between text-rose-400 font-semibold">
                  <span>Descuento:</span>
                  <span>-{formatCurrency(sale.discount)}</span>
                </div>
              )}
              {(sale.taxTotal || 0) > 0 && (
                <div className="flex justify-between text-emerald-400 font-semibold">
                  <span>IVA ({sale.taxRate || 13}%):</span>
                  <span>+{formatCurrency(sale.taxTotal || 0)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-sm text-slate-100 pt-1.5 border-t border-slate-800">
                <span>TOTAL VENTA:</span>
                <span className="text-emerald-400 font-black">{formatCurrency(sale.total)}</span>
              </div>
            </div>
          </div>

          {/* Actions Grid */}
          <div className="space-y-2 pt-1 no-print">
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Opciones de Compartir & Exportar
            </label>

            <div className="grid grid-cols-2 gap-2">
              {/* Print / Save PDF */}
              <button
                type="button"
                onClick={handlePrint}
                className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-colors cursor-pointer"
              >
                <Printer className="w-4 h-4 text-emerald-400" />
                <span>Imprimir / PDF</span>
              </button>

              {/* Download PNG Image */}
              <button
                type="button"
                onClick={handleDownloadImage}
                disabled={isGeneratingImage}
                className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 text-cyan-400" />
                <span>{isGeneratingImage ? 'Generando...' : 'Descargar PNG'}</span>
              </button>

              {/* WhatsApp Share */}
              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="py-2.5 px-3 bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border border-emerald-800 transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>Enviar por WhatsApp</span>
              </button>

              {/* Copy Text / Native Share */}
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

            {/* Bottom Modal Actions */}
            <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
              {onNewSale && (
                <button
                  type="button"
                  onClick={onNewSale}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nueva Venta</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className={`py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs cursor-pointer transition-colors ${
                  !onNewSale ? 'w-full' : ''
                }`}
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
