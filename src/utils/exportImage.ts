// src/utils/exportImage.ts
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export async function exportAsPNG(elementId: string, fileName: string = 'statistic') {
  const element = document.getElementById(elementId);
  if (!element) {
    alert('Элемент не найден');
    return;
  }

  const canvas = await html2canvas(element, {
    backgroundColor: '#121212',
    scale: 2, // для чёткости
    useCORS: true
  });

  const link = document.createElement('a');
  link.download = `${fileName}_${new Date().toISOString().split('T')[0]}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export async function exportAsPDF(elementId: string, fileName: string = 'statistic') {
  const element = document.getElementById(elementId);
  if (!element) {
    alert('Элемент не найден');
    return;
  }

  const canvas = await html2canvas(element, {
    backgroundColor: '#121212',
    scale: 2,
    useCORS: true
  });

  const imgData = canvas.toDataURL('image/png');
  const imgWidth = canvas.width;
  const imgHeight = canvas.height;

  // A4 пропорции
  const pdfWidth = 210; // мм
  const pdfHeight = (imgHeight * pdfWidth) / imgWidth;

  const pdf = new jsPDF({
    orientation: pdfHeight > 297 ? 'portrait' : 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  // Если изображение длиннее страницы — разбиваем
  const pageHeight = 297;
  let heightLeft = pdfHeight;
  let position = 0;

  pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
  heightLeft -= pageHeight;

  while (heightLeft > 0) {
    position = heightLeft - pdfHeight;
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
    heightLeft -= pageHeight;
  }

  pdf.save(`${fileName}_${new Date().toISOString().split('T')[0]}.pdf`);
}