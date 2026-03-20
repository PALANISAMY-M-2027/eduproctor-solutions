
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { Student } from '../types';

export interface PDFExportOptions {
  includeParents: boolean;
  includeAcademics: boolean;
  includeSkills: boolean;
  includePTM: boolean;
  includeAttendance: boolean;
  includeLeaves: boolean;
  includeActivities: boolean;
}

export const generateStudentPDF = (student: Student, options: PDFExportOptions) => {
  const doc = new jsPDF();
  const primaryColor = [79, 70, 229]; // Indigo-600

  // Header
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, 210, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('EduProctor Academic Report', 15, 20);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 15, 30);

  let currentY = 55;

  // Identity Section
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(student.name, 15, currentY);
  currentY += 7;
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 100, 100);
  doc.text(`Student ID: ${student.id} | Email: ${student.email} | Phone: ${student.phone || 'N/A'}`, 15, currentY);
  currentY += 15;

  // Horizontal line
  doc.setDrawColor(230, 230, 230);
  doc.line(15, currentY - 5, 195, currentY - 5);

  // Parents Section
  if (options.includeParents) {
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Parental Information', 15, currentY);
    currentY += 10;
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Father: ${student.parents.fatherName || 'N/A'}`, 15, currentY);
    doc.text(`Mother: ${student.parents.motherName || 'N/A'}`, 100, currentY);
    currentY += 7;
    doc.text(`Father Contact: ${student.parents.fatherContact || 'N/A'}`, 15, currentY);
    doc.text(`Mother Contact: ${student.parents.motherContact || 'N/A'}`, 100, currentY);
    currentY += 15;
  }

  // Academics Section
  if (options.includeAcademics && student.academicRecords.length > 0) {
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Academic History', 15, currentY);
    currentY += 5;

    const academicData = student.academicRecords.map(rec => [
      `Semester ${rec.semester}`,
      rec.gpa.toString(),
      rec.credits.toString(),
      rec.backlogs.toString()
    ]);

    (doc as any).autoTable({
      startY: currentY,
      head: [['Semester', 'GPA', 'Credits', 'Backlogs']],
      body: academicData,
      theme: 'grid',
      headStyles: { fillColor: primaryColor },
      margin: { left: 15, right: 15 }
    });
    
    currentY = (doc as any).lastAutoTable.finalY + 15;
  }

  // NPTEL / Online Courses Section
  if (student.nptel && student.nptel.length > 0) {
    if (currentY > 200) { doc.addPage(); currentY = 20; }
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('NPTEL / Online Course Records', 15, currentY);
    currentY += 8;

    const nptelBody = student.nptel.map(c => [c.title, c.status, c.certificateUrl || 'N/A']);

    (doc as any).autoTable({
      startY: currentY,
      head: [['Course Title', 'Status', 'Certificate']],
      body: nptelBody,
      theme: 'striped',
      headStyles: { fillColor: [60, 64, 87] },
      styles: { fontSize: 9 },
      margin: { left: 15, right: 15 }
    });

    currentY = (doc as any).lastAutoTable.finalY + 12;
  }

  // Skills Section (Comprehensive Skillrack Stats)
  if (options.includeSkills) {
    if (currentY > 200) { doc.addPage(); currentY = 20; }
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Skillrack Performance Overview', 15, currentY);
    currentY += 5;

    const skillMetrics = [
      ['Level', student.skillrack.level.toString(), 'Medals', student.skillrack.medals.toString()],
      ['Total Solved', student.skillrack.totalSolved.toString(), 'DC / DT Solved', `${student.skillrack.dcCount} / ${student.skillrack.dtCount}`],
      ['Tracks Solved', student.skillrack.tracksSolved.toString(), 'Tutorials Solved', student.skillrack.tutorialsSolved.toString()]
    ];

    (doc as any).autoTable({
      startY: currentY,
      body: skillMetrics,
      theme: 'grid',
      styles: { cellPadding: 3, fontSize: 9 },
      margin: { left: 15, right: 15 }
    });
    currentY = (doc as any).lastAutoTable.finalY + 10;

    // Level Breakdown Table
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text('Program Solve Count by Difficulty Tier (6 Levels):', 15, currentY);
    currentY += 5;

    const levelBreakdown = [
      ['Tier Range', 'L1-10', 'L11-20', 'L21-30', 'L31-40', 'L41-50', 'L51+'],
      ['Count', ...student.skillrack.levelBreakdown.map(v => v.toString())]
    ];

    (doc as any).autoTable({
      startY: currentY,
      body: levelBreakdown,
      theme: 'grid',
      styles: { halign: 'center', fontSize: 8 },
      margin: { left: 15, right: 15 }
    });
    currentY = (doc as any).lastAutoTable.finalY + 10;

    // Language Proficiency Table
    doc.text('Language Proficiency Stats:', 15, currentY);
    currentY += 5;

    const langData = Object.entries(student.skillrack.languages).map(([name, count]) => {
       const pct = Math.round((count / (student.skillrack.totalSolved || 1)) * 100);
       return [name, count.toString(), `${pct}%`];
    });

    (doc as any).autoTable({
      startY: currentY,
      head: [['Language', 'Total Solved', 'Proficiency %']],
      body: langData,
      theme: 'striped',
      headStyles: { fillColor: [51, 65, 85] },
      margin: { left: 15, right: 15 }
    });
    
    currentY = (doc as any).lastAutoTable.finalY + 15;
  }

  // Engagement & Activities Section
  if (options.includeActivities) {
    if (currentY > 220) { doc.addPage(); currentY = 20; }
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Engagement & Extra-curriculars', 15, currentY);
    currentY += 10;

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Competitions:', 15, currentY);
    doc.setFont('helvetica', 'normal');
    doc.text(student.competitions?.join(', ') || 'None', 45, currentY, { maxWidth: 150 });
    currentY += 8;

    doc.setFont('helvetica', 'bold');
    doc.text('Workshops:', 15, currentY);
    doc.setFont('helvetica', 'normal');
    doc.text(student.workshops?.join(', ') || 'None', 45, currentY, { maxWidth: 150 });
    currentY += 8;

    doc.setFont('helvetica', 'bold');
    doc.text('Co-curricular:', 15, currentY);
    doc.setFont('helvetica', 'normal');
    doc.text(student.coCurricular?.join(', ') || 'None', 45, currentY, { maxWidth: 150 });
    currentY += 8;

    doc.setFont('helvetica', 'bold');
    doc.text('Extra-curricular:', 15, currentY);
    doc.setFont('helvetica', 'normal');
    doc.text(student.extraCurricular?.join(', ') || 'None', 45, currentY, { maxWidth: 150 });
    currentY += 15;
  }

  // Attendance Section
  if (options.includeAttendance) {
    if (currentY > 250) { doc.addPage(); currentY = 20; }
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Attendance Record', 15, currentY);
    currentY += 10;

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const attendanceStr = Object.entries(student.attendance || {})
      .map(([k, v]) => `${k}: ${v}%`)
      .join(' | ');
    doc.text(attendanceStr || 'No data available', 15, currentY, { maxWidth: 180 });
    currentY += 15;
  }

  // Leaves Section
  if (options.includeLeaves && student.leaves && student.leaves.length > 0) {
    if (currentY > 230) { doc.addPage(); currentY = 20; }
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Leave History', 15, currentY);
    currentY += 5;

    const leaveData = student.leaves.map(l => [
      `${l.startDate} to ${l.endDate}`,
      l.reason,
      l.status
    ]);

    (doc as any).autoTable({
      startY: currentY,
      head: [['Period', 'Reason', 'Status']],
      body: leaveData,
      theme: 'striped',
      headStyles: { fillColor: [100, 116, 139] },
      margin: { left: 15, right: 15 }
    });

    currentY = (doc as any).lastAutoTable.finalY + 15;
  }

  // Footer on all pages
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`Page ${i} of ${pageCount} - Confidential Institutional Document`, 105, 290, { align: 'center' });
  }

  doc.save(`${student.id}_${student.name.replace(/\s+/g, '_')}_Report.pdf`);
};
