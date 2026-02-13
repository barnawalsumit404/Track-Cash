// PDF Export Functionality for Track Cash
// This file handles exporting transactions to a formatted PDF

// Local currency formatting function for PDF export
function formatCurrencyForPDF(amount) {
    // Get current currency from localStorage or default to USD
    const currency = localStorage.getItem('currency') || 'USD';

    // Exchange rates (same as in main.js)
    const exchangeRates = {
        'USD': 1,
        'INR': 83,
        'NPR': 133,
        'EUR': 0.93,
        'GBP': 0.8,
        'JPY': 147.5
    };

    // Currency symbols
    let symbol;
    switch (currency) {
        case 'INR':
            symbol = '₹';
            break;
        case 'NPR':
            symbol = 'रू';
            break;
        case 'USD':
            symbol = '$';
            break;
        case 'EUR':
            symbol = '€';
            break;
        case 'GBP':
            symbol = '£';
            break;
        case 'JPY':
            symbol = '¥';
            break;
        default:
            symbol = '$';
    }

    // Convert amount to current currency
    const convertedAmount = amount * exchangeRates[currency];

    // Format with 2 decimal places and add commas
    const formatted = convertedAmount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');

    return symbol + formatted;
}

function exportToPDF() {
    // Check if jsPDF is loaded
    if (typeof window.jspdf === 'undefined') {
        alert('PDF library not loaded. Please refresh the page and try again.');
        return;
    }

    const { jsPDF } = window.jspdf;

    // Check if there are transactions
    if (!transactions || transactions.length === 0) {
        alert('No transactions to export!');
        return;
    }

    // Create new PDF document
    const doc = new jsPDF();

    // Add title
    doc.setFontSize(18);
    doc.setFont(undefined, 'bold');
    doc.text('Track Cash - Transaction Report', 14, 20);

    // Add generated date
    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    const currentDate = new Date().toLocaleString();
    doc.text(`Generated on: ${currentDate}`, 14, 28);

    // Prepare table data
    const tableData = [];

    // Sort transactions by date (newest first)
    const sortedTransactions = [...transactions].sort((a, b) =>
        new Date(b.date) - new Date(a.date)
    );

    // Populate table rows
    sortedTransactions.forEach((transaction, index) => {
        const serialNumber = index + 1;
        const description = transaction.description || 'N/A';
        const amount = formatCurrencyForPDF(transaction.amount);
        const date = new Date(transaction.date).toLocaleDateString();
        const type = transaction.type === 'income' ? 'Income' : 'Expense';

        tableData.push([
            serialNumber,
            description,
            amount,
            date,
            type
        ]);
    });

    // Define table columns
    const columns = [
        { header: 'S.N', dataKey: 'sn' },
        { header: 'Description', dataKey: 'description' },
        { header: 'Amount', dataKey: 'amount' },
        { header: 'Date', dataKey: 'date' },
        { header: 'Type', dataKey: 'type' }
    ];

    // Generate table with autoTable plugin
    doc.autoTable({
        startY: 35,
        head: [['S.N', 'Description', 'Amount', 'Date', 'Type']],
        body: tableData,
        theme: 'striped',
        headStyles: {
            fillColor: [67, 97, 238], // Primary blue color
            textColor: 255,
            fontStyle: 'bold',
            halign: 'center'
        },
        styles: {
            fontSize: 9,
            cellPadding: 4,
            overflow: 'linebreak',
            halign: 'left'
        },
        columnStyles: {
            0: { halign: 'center', cellWidth: 15 }, // S.N - reduced width
            1: { cellWidth: 55 }, // Description - reduced slightly
            2: { halign: 'right', cellWidth: 40 }, // Amount - increased width
            3: { halign: 'center', cellWidth: 30 }, // Date - reduced width
            4: { halign: 'center', cellWidth: 25 } // Type - reduced width
        },
        didParseCell: function (data) {
            // Color code the Type column
            if (data.column.index === 4 && data.section === 'body') {
                const rowIndex = data.row.index;
                const transaction = sortedTransactions[rowIndex];

                if (transaction.type === 'income') {
                    data.cell.styles.textColor = [76, 201, 240]; // Green/cyan for income
                    data.cell.styles.fontStyle = 'bold';
                } else {
                    data.cell.styles.textColor = [247, 37, 133]; // Red/pink for expense
                    data.cell.styles.fontStyle = 'bold';
                }
            }
        },
        margin: { top: 35, left: 14, right: 14 }
    });

    // Add footer with total summary
    const finalY = doc.lastAutoTable.finalY || 35;

    // Calculate totals
    const totalIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    const balance = totalIncome - totalExpense;

    // Add summary section
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.text('Summary:', 14, finalY + 15);

    doc.setFontSize(10);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(76, 201, 240); // Income color
    doc.text(`Total Income: ${formatCurrencyForPDF(totalIncome)}`, 14, finalY + 22);

    doc.setTextColor(247, 37, 133); // Expense color
    doc.text(`Total Expenses: ${formatCurrencyForPDF(totalExpense)}`, 14, finalY + 29);

    doc.setTextColor(0, 0, 0); // Black
    doc.setFont(undefined, 'bold');
    doc.text(`Current Balance: ${formatCurrencyForPDF(balance)}`, 14, finalY + 36);

    // Generate filename with current date
    const filename = `expense-tracker-report-${new Date().toISOString().split('T')[0]}.pdf`;

    // Save the PDF
    doc.save(filename);

    // Show success notification
    showNotification('PDF exported successfully!');
}

// Override the existing exportData function to use PDF export
window.addEventListener('DOMContentLoaded', function () {
    // Wait a bit to ensure main.js has loaded
    setTimeout(function () {
        const exportBtn = document.getElementById('export-btn');
        if (exportBtn) {
            // Remove existing event listeners by cloning the button
            const newExportBtn = exportBtn.cloneNode(true);
            exportBtn.parentNode.replaceChild(newExportBtn, exportBtn);

            // Add new PDF export event listener
            newExportBtn.addEventListener('click', exportToPDF);
        }
    }, 500);
});
