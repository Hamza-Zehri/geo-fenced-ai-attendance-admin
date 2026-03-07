import { useState } from 'react';
import { FileDown, FileText, Download } from 'lucide-react';
import { AttendanceService } from '../../services/attendance.service';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import logo from '../../assets/logo.PNG';

const Reports = () => {
    const [reportType, setReportType] = useState('daily');
    const [dateParam, setDateParam] = useState('');
    const [loading, setLoading] = useState(false);

    const handleExportPDF = async () => {
        setLoading(true);
        try {
            // For a real app, we fetch based on the report type and date
            const data = await AttendanceService.getAttendanceRecords({ date: reportType === 'daily' ? dateParam : '' });

            const doc = new jsPDF();

            // Professional Header with Branding
            doc.setFillColor(15, 23, 42); // slate-900
            doc.rect(0, 0, 210, 40, 'F');

            // Add Logo
            try {
                doc.addImage(logo, 'PNG', 12, 5, 30, 30);
            } catch (e) {
                console.error("Error adding logo:", e);
                // Fallback circle if logo fails
                doc.setDrawColor(99, 102, 241);
                doc.setLineWidth(1.5);
                doc.circle(25, 20, 10, 'S');
            }

            doc.setTextColor(255, 255, 255);
            doc.setFontSize(22);
            doc.setFont("helvetica", "bold");
            doc.text("Geo-Fenced Ai Attendance System", 45, 18);

            doc.setFontSize(10);
            doc.setFont("helvetica", "normal");
            doc.setTextColor(148, 163, 184); // slate-400
            doc.text("MANAGEMENT PORTAL | OFFICIAL ATTENDANCE RECORDS", 45, 25);

            // Report Details Section
            doc.setTextColor(15, 23, 42);
            doc.setFontSize(12);
            doc.setFont("helvetica", "bold");
            doc.text(`ATTENDANCE SUMMARY: ${reportType.toUpperCase()}`, 14, 50);

            doc.setFont("helvetica", "normal");
            doc.setFontSize(10);
            doc.setTextColor(100, 116, 139);
            doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 56);
            doc.text(`Reference Period: ${dateParam || 'Full History'}`, 14, 61);

            const tableData = data.map(record => [
                record.employeeId || 'N/A',
                record.employeeName || 'Unknown',
                record.department || 'N/A',
                record.date || '-',
                record.checkInTime || '-',
                record.checkOutTime || 'Pending',
                record.status || (record.isLate ? 'Late' : 'Present')
            ]);

            autoTable(doc, {
                startY: 70,
                head: [['EMP ID', 'FULL NAME', 'DEPARTMENT', 'DATE', 'IN TIME', 'OUT TIME', 'STATUS']],
                body: tableData,
                theme: 'striped',
                headStyles: {
                    fillColor: [79, 70, 229],
                    textColor: [255, 255, 255],
                    fontSize: 9,
                    fontStyle: 'bold',
                    cellPadding: 4
                },
                bodyStyles: {
                    fontSize: 8,
                    cellPadding: 3
                },
                columnStyles: {
                    0: { cellWidth: 20 },
                    4: { fontStyle: 'bold' },
                    5: { fontStyle: 'bold' },
                    6: { fontStyle: 'bold', halign: 'center' }
                },
                didParseCell: function (data) {
                    if (data.section === 'body') {
                        const rowIndex = data.row.index;
                        const status = tableData[rowIndex][6];
                        const outTime = tableData[rowIndex][5];

                        if (data.column.index === 6) {
                            if (status === 'Late') data.cell.styles.textColor = [220, 38, 38];
                            else if (status === 'Present') data.cell.styles.textColor = [22, 163, 74];
                        }
                        if (data.column.index === 5 && outTime === 'Pending') {
                            data.cell.styles.textColor = [37, 99, 235];
                        }
                    }
                }
            });

            // Footer
            const pageCount = doc.internal.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                doc.setFontSize(8);
                doc.setTextColor(150);
                doc.text(`Page ${i} of ${pageCount}`, 14, 285);
                doc.text("Confidential - System Generated Document", 140, 285);
            }

            doc.save(`GeoFence_Report_${dateParam || 'Export'}_${new Date().getTime()}.pdf`);
        } catch (err) {
            console.error(err);
            alert("Failed to generate PDF");
        } finally {
            setLoading(false);
        }
    };

    const handleExportExcel = async () => {
        setLoading(true);
        try {
            const data = await AttendanceService.getAttendanceRecords({ date: reportType === 'daily' ? dateParam : '' });

            const exportData = data.map(record => ({
                'Employee ID': record.employeeId,
                'Employee Name': record.employeeName,
                'Department': record.department,
                'Date': record.date,
                'Check In Time': record.checkInTime,
                'Check Out Time': record.checkOutTime,
                'Working Hours': record.workingHours || '-',
                'Location Verified': record.isWithinGeoFence ? 'Yes' : 'No',
                'Face Verified': record.faceMatched ? 'Yes' : 'No'
            }));

            const worksheet = XLSX.utils.json_to_sheet(exportData);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "Attendance");

            XLSX.writeFile(workbook, `attendance_report_${new Date().getTime()}.xlsx`);
        } catch (err) {
            console.error(err);
            alert("Failed to generate Excel");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl">
            <h1 className="text-2xl font-bold text-slate-800 mb-6">Reports Generation</h1>

            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-5 sm:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">

                    {/* Configuration */}
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <FileDown className="text-indigo-500" size={20} />
                            Report Configuration
                        </h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Report Type</label>
                                <select
                                    value={reportType}
                                    onChange={(e) => setReportType(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                                >
                                    <option value="daily">Daily Attendance Report</option>
                                    <option value="monthly">Monthly Attendance Report</option>
                                    <option value="individual">Individual Employee Report</option>
                                </select>
                            </div>

                            {reportType === 'daily' && (
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Select Date</label>
                                    <input
                                        type="date"
                                        value={dateParam}
                                        onChange={(e) => setDateParam(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                                    />
                                </div>
                            )}

                            {reportType === 'monthly' && (
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Select Month</label>
                                    <input
                                        type="month"
                                        className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                                    />
                                </div>
                            )}

                            {reportType === 'individual' && (
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Employee ID / Name</label>
                                    <input
                                        type="text"
                                        placeholder="Search employee..."
                                        className="w-full bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col justify-center gap-4 bg-slate-50 p-6 rounded-xl border border-slate-100">
                        <h4 className="text-sm font-medium text-slate-500 mb-2 text-center">Export Options</h4>
                        <button
                            onClick={handleExportPDF}
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-3 rounded-xl font-medium transition-colors shadow-sm disabled:opacity-70"
                        >
                            <FileText size={18} />
                            <span>Export as PDF</span>
                        </button>
                        <button
                            onClick={handleExportExcel}
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 rounded-xl font-medium transition-colors shadow-sm disabled:opacity-70"
                        >
                            <Download size={18} />
                            <span>Export as Excel</span>
                        </button>

                        <p className="text-xs text-center text-slate-400 mt-2">
                            Reports include employee names, departments, timings, and verification statuses.
                        </p>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Reports;
