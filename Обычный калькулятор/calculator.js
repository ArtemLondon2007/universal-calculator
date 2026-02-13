const OPERATIONS = {
    sum: '+',
    subtract: '-',  // исправлено: substract → subtract
    multiply: '*',
    division: '/'   // исправлено: divison → division
};

function calculate({ a, b, operation }) {
    let result = null;

    switch (operation) {
        case OPERATIONS.sum:
            result = sum(a, b);
            break;  // добавлен break

        case OPERATIONS.division:
            result = division(a, b);
            break;

        case OPERATIONS.multiply:
            result = multiply(a, b);
            break;

        case OPERATIONS.subtract:
            result = subtract(a, b);
            break;

        default:
            result = 'Ошибка операции';
            break;
    }
    return result;
}
