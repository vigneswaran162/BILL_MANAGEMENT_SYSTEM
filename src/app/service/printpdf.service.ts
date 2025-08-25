import { Injectable } from '@angular/core';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';


@Injectable({
  providedIn: 'root'
})
export class PrintpdfService {

  constructor() { }

  printToPdf(elementId: string, fileName: string, paperWidth: number, paperHeight: number): void {
    const element = document.getElementById(elementId);

    if (element) {
      html2canvas(element).then((canvas) => {
        const pdf = new jsPDF({
          orientation: 'portrait', // or 'landscape'
          unit: 'mm',
          format: [paperWidth, paperHeight], // Set the paper size here
        });

        const imgData = canvas.toDataURL('image/png');
        const imgProps = pdf.getImageProperties(imgData);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(fileName);
      });
    } else {
      console.error(`Element with ID '${elementId}' not found.`);
    }
  }
  
}
