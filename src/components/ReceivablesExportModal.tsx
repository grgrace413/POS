import React, { useState } from 'react';
import {
  Printer,
  Download,
  Share2,
  Copy,
  Check,
  X,
  MessageCircle,
  CreditCard,
  DollarSign,
  User,
  AlertTriangle,
  History,
  FileText
} from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { Customer } from '../types';

interface ReceivablesExportModalProps {
  onClose: () => void;
  selectedCustomer?: Customer;
  totalPendingDebt: number;
  totalCollectedFromCredit: number;
  activeInvoicesCount: number;
  countSinAbonar: number;
  countConAbonos: number;
  countPagado: number;
  countVencido: number;
}

export const ReceivablesExportModal: React.FC<ReceivablesExportModalProps> = ({
  onClose,
  selectedCustomer,
  totalPendingDebt,
  totalCollectedFromCredit,
  activeInvoicesCount,
  countSinAbonar,
  countConAbonos,
  countPagado,
  countVencido
}) => {
  const [copied, setCopied] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);

  const customerName = selectedCustomer ? selectedCustomer.name : 'Consolidado General (Todos los Clientes)';

  // Formatted Text for WhatsApp / Clipboard
  const getFormattedText = () => {
    let text = `=========================\n`;
    text += ` 📋 REPORTE DE CUENTAS POR COBRAR \n`;
    text += `=========================\n`;
    text += `Cliente / Ámbito: ${customerName}\n`;
    text += `Fecha de Emisión: ${new Date().toLocaleDateString('es-CR')} ${new Date().toLocaleTimeString('es-CR', { hour: '2-digit', minute: '2-digit' })}\n`;
    text += `-------------------------\n`;
    text += `TOTAL PENDIENTE DE COBRO: ${formatCurrency(totalPendingDebt)}\n`;
    text += `TOTAL COBRADO A LA FECHA: ${formatCurrency(totalCollectedFromCredit)}\n`;
    text += `-------------------------\n`;
    text += `FACTURAS A CRÉDITO ACTIVAS: ${activeInvoicesCount}\n`;
    text += `  • Sin Abonar: ${countSinAbonar}\n`;
    text += `  • Con Abonos Parciales: ${countConAbonos}\n`;
    text += `  • Vencidas: ${countVencido}\n`;
    text += `  • Canceladas / Pagadas: ${countPagado}\n`;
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
          title: 'Reporte Cuentas por Cobrar',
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
      const height = 700;
      const scale = 2;

      canvas.width = width * scale;
      canvas.height = height * scale;
      ctx.scale(scale, scale);

      // Background
      ctx.fillStyle = '#0f172a'; // slate-900
      ctx.fillRect(0, 0, width, height);

      // Top Banner Header
      ctx.fillStyle = '#881337'; // rose-900
      ctx.fillRect(0, 0, width, 110);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ESTADO DE CUENTAS POR COBRAR', width / 2, 45);

      ctx.fillStyle = '#fecdd3';
      ctx.font = '13px system-ui, sans-serif';
      ctx.fillText(`Cliente: ${customerName}`, width / 2, 75);

      let y = 135;
      const padding = 35;

      // Big Balance Pending Box
      ctx.fillStyle = '#4c0519';
      ctx.fillRect(padding, y, width - padding * 2, 105);
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(padding, y, width - padding * 2, 105);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#fda4af';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('TOTAL PENDIENTE DE COBRO (SALDO MOROSO Y ACTIVO)', padding + 20, y + 30);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 30px system-ui, monospace';
      ctx.fillText(formatCurrency(totalPendingDebt), padding + 20, y + 70);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillText(`Cobrado a la fecha: ${formatCurrency(totalCollectedFromCredit)}`, width - padding - 20, y + 42);
      ctx.fillText(`${activeInvoicesCount} facturas activas`, width - padding - 20, y + 68);

      y += 125;

      // Status breakdown 4-grid
      const boxWidth = (width - padding * 2 - 20) / 2;
      const boxHeight = 85;

      // Box 1: Sin Abonar
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(padding, y, boxWidth, boxHeight);
      ctx.strokeStyle = '#334155';
      ctx.strokeRect(padding, y, boxWidth, boxHeight);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#fb7185';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('Sin Abonar', padding + 15, y + 25);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px system-ui, monospace';
      ctx.fillText(`${countSinAbonar}`, padding + 15, y + 60);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px system-ui, sans-serif';
      ctx.fillText('Facturas intactas', padding + 80, y + 60);

      // Box 2: Con Abonos
      const box2X = padding + boxWidth + 20;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(box2X, y, boxWidth, boxHeight);
      ctx.strokeStyle = '#334155';
      ctx.strokeRect(box2X, y, boxWidth, boxHeight);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('Con Abonos Parciales', box2X + 15, y + 25);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px system-ui, monospace';
      ctx.fillText(`${countConAbonos}`, box2X + 15, y + 60);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px system-ui, sans-serif';
      ctx.fillText('En proceso de pago', box2X + 80, y + 60);

      y += 100;

      // Box 3: Vencidas
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(padding, y, boxWidth, boxHeight);
      ctx.strokeStyle = '#e11d48';
      ctx.strokeRect(padding, y, boxWidth, boxHeight);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#f43f5e';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('Vencidas', padding + 15, y + 25);
      ctx.fillStyle = '#f43f5e';
      ctx.font = 'bold 22px system-ui, monospace';
      ctx.fillText(`${countVencido}`, padding + 15, y + 60);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px system-ui, sans-serif';
      ctx.fillText('Requiere gestión', padding + 80, y + 60);

      // Box 4: Pagadas
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(box2X, y, boxWidth, boxHeight);
      ctx.strokeStyle = '#059669';
      ctx.strokeRect(box2X, y, boxWidth, boxHeight);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('Canceladas Totalmente', box2X + 15, y + 25);
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 22px system-ui, monospace';
      ctx.fillText(`${countPagado}`, box2X + 15, y + 60);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '11px system-ui, sans-serif';
      ctx.fillText('Paz y salvo', box2X + 80, y + 60);

      y += 115;

      ctx.textAlign = 'center';
      ctx.fillStyle = '#64748b';
      ctx.font = 'italic 11px system-ui, sans-serif';
      ctx.fillText('Generado desde el Módulo de Cuentas por Cobrar & Créditos', width / 2, y);

      canvas.toBlob(blob => {
        if (!blob) return;
        const link = document.createElement('a');
        link.download = `Reporte_Cuentas_Por_Cobrar_${customerName.replace(/\s+/g, '_')}.png`;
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
          #printable-receivables-report, #printable-receivables-report * {
            visibility: visible !important;
          }
          #printable-receivables-report {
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
              <div className="p-2 bg-rose-950 border border-rose-800/80 rounded-xl text-rose-400">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100">Compartir Cuentas por Cobrar</h3>
                <p className="text-xs text-rose-400 font-mono font-bold truncate max-w-[280px]">{customerName}</p>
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
            id="printable-receivables-report"
            className="bg-slate-950/80 border border-slate-800 rounded-xl p-4 space-y-3 text-xs"
          >
            {/* Title */}
            <div className="text-center pb-3 border-b border-dashed border-slate-800 space-y-1">
              <h2 className="text-base font-black text-slate-100 tracking-tight">ESTADO DE CUENTAS POR COBRAR</h2>
              <p className="text-[11px] text-rose-400 font-mono">{customerName}</p>
            </div>

            {/* Core Pending Balance Banner */}
            <div className="p-3 bg-rose-950/60 border border-rose-800/80 rounded-xl space-y-1">
              <div className="text-[10px] uppercase font-bold text-rose-400">Total Pendiente por Cobrar</div>
              <div className="text-2xl font-black text-rose-300 font-mono">{formatCurrency(totalPendingDebt)}</div>
              <div className="text-[11px] text-slate-300 font-medium pt-1 border-t border-rose-800/60">
                Total Cobrado a la fecha: <strong className="text-emerald-400 font-mono">{formatCurrency(totalCollectedFromCredit)}</strong>
              </div>
            </div>

            {/* Invoices Status Grid */}
            <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
              <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg space-y-0.5">
                <div className="text-rose-400 font-sans font-bold text-[10px] uppercase">Sin Abonar</div>
                <div className="text-slate-100 font-bold">{countSinAbonar} facturas</div>
              </div>
              <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg space-y-0.5">
                <div className="text-cyan-400 font-sans font-bold text-[10px] uppercase">Con Abonos Parciales</div>
                <div className="text-slate-100 font-bold">{countConAbonos} facturas</div>
              </div>
              <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg space-y-0.5">
                <div className="text-rose-500 font-sans font-bold text-[10px] uppercase">Vencidas</div>
                <div className="text-rose-400 font-bold">{countVencido} facturas</div>
              </div>
              <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-lg space-y-0.5">
                <div className="text-emerald-400 font-sans font-bold text-[10px] uppercase">Canceladas</div>
                <div className="text-emerald-300 font-bold">{countPagado} facturas</div>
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
