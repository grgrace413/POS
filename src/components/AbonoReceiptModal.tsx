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
  Plus,
  CreditCard,
  User,
  Calendar,
  CheckCircle2
} from 'lucide-react';
import { ReceivablePayment, Sale, Customer } from '../types';
import { formatCurrency } from '../lib/utils';

interface AbonoReceiptModalProps {
  payment: ReceivablePayment;
  sale?: Sale;
  customer?: Customer;
  onClose: () => void;
  onNewPayment?: () => void;
}

export const AbonoReceiptModal: React.FC<AbonoReceiptModalProps> = ({
  payment,
  sale,
  customer,
  onClose,
  onNewPayment
}) => {
  const [copied, setCopied] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const receiptRef = useRef<HTMLDivElement>(null);

  const customerName = customer?.name || sale?.customerName || 'Cliente General';
  const saleNumber = sale?.saleNumber || 'N/A';
  
  // Calculate approximate previous and new balances
  const currentBalance = sale?.balanceDue ?? 0;
  const previousBalance = currentBalance + payment.amount;

  // Format receipt text for WhatsApp or clipboard
  const getFormattedText = () => {
    let text = `=========================\n`;
    text += `   COMPROBANTE DE ABONO   \n`;
    text += `=========================\n`;
    text += `Nº Comprobante Venta: ${saleNumber}\n`;
    text += `Fecha de Abono: ${payment.date}\n`;
    text += `Cliente: ${customerName}\n`;
    text += `Método de Pago: ${payment.paymentMethod}\n`;
    text += `-------------------------\n`;
    text += `MONTO ABONADO: ${formatCurrency(payment.amount)}\n`;
    text += `-------------------------\n`;
    text += `Saldo Anterior: ${formatCurrency(previousBalance)}\n`;
    text += `Nuevo Saldo Pendiente: ${formatCurrency(currentBalance)}\n`;
    if (payment.notes) {
      text += `Notas: ${payment.notes}\n`;
    }
    text += `=========================\n`;
    text += `¡Gracias por su abono!\n`;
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
          title: `Comprobante de Abono ${saleNumber}`,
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
      const height = 520;
      const scale = 2;

      canvas.width = width * scale;
      canvas.height = height * scale;
      ctx.scale(scale, scale);

      // Background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);

      // Top Banner
      ctx.fillStyle = '#065f46'; // emerald-800
      ctx.fillRect(0, 0, width, 100);

      // Header Text
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('COMPROBANTE DE ABONO', width / 2, 45);

      ctx.fillStyle = '#6ee7b7'; // emerald-300
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.fillText(`Factura / Venta: ${saleNumber}`, width / 2, 75);

      let y = 130;
      const padding = 40;
      ctx.textAlign = 'left';

      // Info Card
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(padding, y, width - padding * 2, 110);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.strokeRect(padding, y, width - padding * 2, 110);

      ctx.fillStyle = '#475569';
      ctx.font = '13px system-ui, sans-serif';
      ctx.fillText('Fecha y Hora:', padding + 20, y + 30);
      ctx.fillText('Cliente:', padding + 20, y + 58);
      ctx.fillText('Forma de Pago:', padding + 20, y + 86);

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillText(payment.date, padding + 130, y + 30);
      ctx.fillText(customerName, padding + 130, y + 58);
      ctx.fillText(payment.paymentMethod, padding + 130, y + 86);

      y += 130;

      // Big Amount Box
      ctx.fillStyle = '#ecfdf5'; // emerald-50
      ctx.fillRect(padding, y, width - padding * 2, 90);
      ctx.strokeStyle = '#a7f3d0';
      ctx.strokeRect(padding, y, width - padding * 2, 90);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#047857';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('MONTO DEL ABONO RECIBIDO', width / 2, y + 30);

      ctx.fillStyle = '#059669';
      ctx.font = 'bold 28px system-ui, monospace';
      ctx.fillText(formatCurrency(payment.amount), width / 2, y + 68);

      y += 110;

      // Balances Box
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(padding, y, width - padding * 2, 80);
      ctx.strokeStyle = '#cbd5e1';
      ctx.strokeRect(padding, y, width - padding * 2, 80);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#475569';
      ctx.font = '13px system-ui, sans-serif';
      ctx.fillText('Saldo Anterior:', padding + 20, y + 32);
      ctx.fillText('Nuevo Saldo Pendiente:', padding + 20, y + 60);

      ctx.textAlign = 'right';
      ctx.font = 'bold 13px system-ui, monospace';
      ctx.fillStyle = '#334155';
      ctx.fillText(formatCurrency(previousBalance), width - padding - 20, y + 32);

      ctx.fillStyle = currentBalance <= 0 ? '#059669' : '#e11d48';
      ctx.fillText(
        currentBalance <= 0 ? 'PAGADO EN SU TOTALIDAD' : formatCurrency(currentBalance),
        width - padding - 20,
        y + 60
      );

      y += 105;

      // Footer message
      ctx.textAlign = 'center';
      ctx.fillStyle = '#64748b';
      ctx.font = 'italic 12px system-ui, sans-serif';
      ctx.fillText('¡Gracias por su abono puntual!', width / 2, y);

      // Convert to Blob & Download
      canvas.toBlob(blob => {
        if (!blob) return;
        const link = document.createElement('a');
        link.download = `Comprobante_Abono_${saleNumber}.png`;
        link.href = URL.createObjectURL(blob);
        link.click();
        URL.revokeObjectURL(link.href);
      }, 'image/png');
    } catch (err) {
      console.error('Error al generar imagen de abono:', err);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      {/* Styles for clean thermal receipt print format */}
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #printable-abono-receipt, #printable-abono-receipt * {
            visibility: visible !important;
          }
          #printable-abono-receipt {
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
                <h3 className="text-sm font-bold text-slate-100">Comprobante de Abono</h3>
                <p className="text-xs text-emerald-400 font-mono font-bold">Venta #{saleNumber}</p>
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

          {/* Printable Receipt Card */}
          <div
            id="printable-abono-receipt"
            className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3 text-xs"
          >
            {/* Header / Store title */}
            <div className="text-center pb-3 border-b border-dashed border-slate-800 space-y-0.5">
              <div className="flex items-center justify-center gap-1.5 text-slate-100 font-black text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>COMPROBANTE DE ABONO</span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono">{payment.date}</p>
            </div>

            {/* Meta Details */}
            <div className="space-y-1 text-slate-300">
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Cliente:</span>
                <span className="text-slate-100 font-bold">{customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Factura Relacionada:</span>
                <span className="text-emerald-400 font-bold font-mono">{saleNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-medium">Forma de Pago:</span>
                <span className="text-slate-200 font-semibold">{payment.paymentMethod}</span>
              </div>
            </div>

            {/* Big Amount Paid Highlight */}
            <div className="bg-emerald-950/50 border border-emerald-800/80 rounded-xl p-3 text-center space-y-0.5">
              <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Monto Abonado</div>
              <div className="text-2xl font-black text-emerald-300 font-mono">{formatCurrency(payment.amount)}</div>
            </div>

            {/* Account Balances */}
            <div className="border-t border-b border-dashed border-slate-800 py-2.5 space-y-1 font-mono text-[11px]">
              <div className="flex justify-between text-slate-400">
                <span>Saldo Anterior:</span>
                <span>{formatCurrency(previousBalance)}</span>
              </div>
              <div className="flex justify-between text-emerald-400 font-semibold">
                <span>(-) Abono Aplicado:</span>
                <span>-{formatCurrency(payment.amount)}</span>
              </div>
              <div className="flex justify-between font-bold text-xs pt-1.5 border-t border-slate-800">
                <span className="text-slate-200">Saldo Restante:</span>
                <span className={currentBalance <= 0 ? 'text-emerald-400 font-black' : 'text-rose-400 font-black'}>
                  {currentBalance <= 0 ? 'CANCELADO (₡0.00)' : formatCurrency(currentBalance)}
                </span>
              </div>
            </div>

            {payment.notes && (
              <div className="text-[11px] text-slate-400 italic bg-slate-900/80 p-2 rounded-lg border border-slate-800/80">
                <span className="font-semibold text-slate-300">Nota:</span> "{payment.notes}"
              </div>
            )}
          </div>

          {/* Sharing & Export Options Grid */}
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
              {onNewPayment && (
                <button
                  type="button"
                  onClick={onNewPayment}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Registrar Otro Abono</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className={`py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs cursor-pointer transition-colors ${
                  !onNewPayment ? 'w-full' : ''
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
