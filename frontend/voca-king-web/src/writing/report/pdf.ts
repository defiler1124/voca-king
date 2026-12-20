/**
 * 리포트 PDF 저장 (원본 rpPdfBtn) — html2pdf.js 는 누를 때만 내려받음
 */
export async function saveReportPdf(doc: HTMLElement, filename: string) {
  const html2pdf = (await import('html2pdf.js')).default;
  doc.classList.add('wk-pdf-mode');
  window.scrollTo(0, 0);
  try {
    // pagebreak 은 라이브러리가 지원하지만 타입에 없어서 변수로 넘김
    const opts = {
      margin: [8, 8, 10, 8] as [number, number, number, number], filename, image: { type: 'jpeg' as const, quality: 0.96 },
      html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0, windowWidth: 760 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const },
      pagebreak: { mode: ['css', 'legacy'], avoid: ['.wk-rp-sec', 'tr', '.wk-rp-weak'] },
    };
    await html2pdf().set(opts).from(doc).save();
  } finally {
    doc.classList.remove('wk-pdf-mode');
  }
}

export function reportFileName(lv: number, student: string) {
  const d = new Date(), ds = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `WritingKing_Lv${lv}_${student.trim() || '학생'}_리포트_${ds}.pdf`;
}
