import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

/**
 * يلتقط العنصر كما يظهر في المتصفح (فتتصل الحروف العربية بصورة صحيحة)، ثم يضعه في PDF A4.
 * الصفحات الطويلة تُقسَّم إلى عدة صفحات.
 */
export async function exportElementToPdf(element: HTMLElement, filename: string, background: string): Promise<void> {
  const canvas = await html2canvas(element, { scale: 2, backgroundColor: background, logging: false });
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const pxPerMm = canvas.width / contentWidth;
  const pageHeightPx = Math.floor((pageHeight - margin * 2) * pxPerMm);

  let offset = 0;
  let firstPage = true;
  while (offset < canvas.height) {
    const sliceHeight = Math.min(pageHeightPx, canvas.height - offset);
    const slice = document.createElement('canvas');
    slice.width = canvas.width;
    slice.height = sliceHeight;
    const ctx = slice.getContext('2d');
    if (!ctx) throw new Error('تعذّر تجهيز الصفحة للتصدير.');
    ctx.drawImage(canvas, 0, offset, canvas.width, sliceHeight, 0, 0, canvas.width, sliceHeight);
    if (!firstPage) pdf.addPage();
    firstPage = false;
    pdf.addImage(slice.toDataURL('image/png'), 'PNG', margin, margin, contentWidth, sliceHeight / pxPerMm);
    offset += sliceHeight;
  }
  pdf.save(filename);
}
