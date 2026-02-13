// Toggle button handler for transaction type
document.addEventListener('DOMContentLoaded', function () {
    const incomeToggle = document.getElementById('income-toggle');
    const expenseToggle = document.getElementById('expense-toggle');
    const typeInput = document.getElementById('type');

    // Handle income toggle click
    incomeToggle.addEventListener('click', function () {
        incomeToggle.classList.add('active');
        expenseToggle.classList.remove('active');
        typeInput.value = 'income';
    });

    // Handle expense toggle click
    expenseToggle.addEventListener('click', function () {
        expenseToggle.classList.add('active');
        incomeToggle.classList.remove('active');
        typeInput.value = 'expense';
    });
});
