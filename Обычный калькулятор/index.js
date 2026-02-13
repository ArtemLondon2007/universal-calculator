const inputANode = document.querySelector('.js-number-a');  // исправлено: js-input-a → js-number-a
const inputBNode = document.querySelector('.js-number-b');  // исправлено: js-input-b → js-number-b
const selectOperationNode = document.querySelector('.js-select-operation');  // исправлено название
const btnResultNode = document.querySelector('.js-btn-result');
const outputNode = document.querySelector('.js-output');

btnResultNode.addEventListener('click', function() {
    const a = Number(inputANode.value) || 0;
    const b = Number(inputBNode.value) || 0;
    const operation = selectOperationNode.value;

    const result = calculate({
        a,
        b,
        operation
    });
    outputNode.innerHTML = result;  // innerHTML → textContent лучше для чисел
});
