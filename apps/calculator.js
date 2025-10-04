/**
 * Ouvre l'application Calculatrice dans la fenêtre donnée.
 * @param {HTMLElement} container - L'élément #app-window où l'application doit s'afficher.
 */
export function open(container) {
    // 1. Structure HTML de la calculatrice
    container.innerHTML = `
        <style>
            /* Styles spécifiques à l'application de calculatrice */
            .calculator {
                display: flex;
                flex-direction: column;
                height: 100%;
                background-color: #f8f8f8; /* Fond légèrement différent de l'écran d'accueil */
                padding: 10px;
                padding-top: 44px; /* Espace pour la barre de statut */
                border-radius: 0 0 32px 32px;
            }
            #calc-display {
                background: #e0e0e0;
                color: #333;
                font-size: 4em;
                text-align: right;
                padding: 20px 15px;
                border: none;
                border-radius: 15px;
                margin-bottom: 10px;
                overflow: hidden;
                white-space: nowrap;
                text-overflow: clip;
            }
            .keypad {
                display: grid;
                grid-template-columns: repeat(4, 1fr);
                gap: 12px;
                flex-grow: 1;
                padding-bottom: 20px;
            }
            .calc-btn {
                background: #fff;
                color: #333;
                border: none;
                border-radius: 50%; /* Boutons ronds */
                font-size: 1.5em;
                height: 70px;
                cursor: pointer;
                transition: background 0.1s, transform 0.1s;
                box-shadow: 0 4px 8px rgba(0,0,0,0.1);
            }
            .calc-btn:active {
                transform: scale(0.95);
                box-shadow: 0 2px 4px rgba(0,0,0,0.2);
            }
            
            /* Couleurs spécifiques */
            .btn-clear, .btn-op {
                background: #f0f0f0;
                font-weight: bold;
                color: #007aff; /* Bleu iOS */
            }
            .btn-equal {
                background: #007aff; 
                color: white;
            }
            .zero-btn {
                grid-column: span 2;
                border-radius: 35px; /* Rendre le 0 ovale */
            }
        </style>

        <div class="calculator">
            <!-- Affichage du résultat/entrée -->
            <div id="calc-display">0</div>
            
            <!-- Clavier de la calculatrice -->
            <div class="keypad">
                <!-- Ligne 1 -->
                <button class="calc-btn btn-clear" data-action="clear">AC</button>
                <button class="calc-btn btn-op" data-action="toggleSign">+/-</button>
                <button class="calc-btn btn-op" data-action="percent">%</button>
                <button class="calc-btn btn-op" data-action="operator" data-value="/">÷</button>

                <!-- Ligne 2 -->
                <button class="calc-btn" data-action="number" data-value="7">7</button>
                <button class="calc-btn" data-action="number" data-value="8">8</button>
                <button class="calc-btn" data-action="number" data-value="9">9</button>
                <button class="calc-btn btn-op" data-action="operator" data-value="*">×</button>

                <!-- Ligne 3 -->
                <button class="calc-btn" data-action="number" data-value="4">4</button>
                <button class="calc-btn" data-action="number" data-value="5">5</button>
                <button class="calc-btn" data-action="number" data-value="6">6</button>
                <button class="calc-btn btn-op" data-action="operator" data-value="-">-</button>

                <!-- Ligne 4 -->
                <button class="calc-btn" data-action="number" data-value="1">1</button>
                <button class="calc-btn" data-action="number" data-value="2">2</button>
                <button class="calc-btn" data-action="number" data-value="3">3</button>
                <button class="calc-btn btn-op" data-action="operator" data-value="+">+</button>

                <!-- Ligne 5 -->
                <button class="calc-btn zero-btn" data-action="number" data-value="0">0</button>
                <button class="calc-btn" data-action="decimal" data-value=".">.</button>
                <button class="calc-btn btn-equal" data-action="calculate">=</button>
            </div>
        </div>
    `;

    // 2. Logique JavaScript de la calculatrice
    const display = container.querySelector('#calc-display');
    const keypad = container.querySelector('.keypad');

    let currentInput = '0';
    let previousValue = null;
    let operator = null;
    let waitingForSecondOperand = false;

    /** Met à jour l'affichage avec la valeur actuelle */
    function updateDisplay() {
        // Limiter la taille de l'affichage pour éviter le débordement
        const displayValue = currentInput.length > 10 ? 
                             parseFloat(currentInput).toPrecision(10) : currentInput;
        display.textContent = displayValue;
    }

    /** Gère l'entrée des chiffres */
    function inputDigit(digit) {
        if (waitingForSecondOperand === true) {
            currentInput = digit;
            waitingForSecondOperand = false;
        } else {
            // Remplace '0' initial ou ajoute le chiffre
            currentInput = currentInput === '0' ? digit : currentInput + digit;
        }
        updateDisplay();
    }

    /** Gère l'ajout du point décimal */
    function inputDecimal() {
        if (waitingForSecondOperand === true) {
            currentInput = '0.';
            waitingForSecondOperand = false;
            return;
        }
        // Ajoute un point seulement s'il n'y en a pas déjà
        if (!currentInput.includes('.')) {
            currentInput += '.';
        }
        updateDisplay();
    }

    /** Gère l'action AC (All Clear) */
    function clearCalculator() {
        currentInput = '0';
        previousValue = null;
        operator = null;
        waitingForSecondOperand = false;
        updateDisplay();
    }

    /** Gère les opérations de signe et pourcentage */
    function handleSpecialAction(action) {
        let value = parseFloat(currentInput);
        if (action === 'toggleSign') {
            currentInput = String(value * -1);
        } else if (action === 'percent') {
            currentInput = String(value / 100);
        }
        updateDisplay();
    }


    /** Exécute le calcul en attente */
    function performCalculation() {
        const inputValue = parseFloat(currentInput);

        if (previousValue === null || operator === null || waitingForSecondOperand) {
            return;
        }
        
        let result;

        switch (operator) {
            case '+':
                result = previousValue + inputValue;
                break;
            case '-':
                result = previousValue - inputValue;
                break;
            case '*':
                result = previousValue * inputValue;
                break;
            case '/':
                if (inputValue === 0) {
                    currentInput = 'Error';
                    previousValue = null;
                    operator = null;
                    waitingForSecondOperand = false;
                    updateDisplay();
                    return;
                }
                result = previousValue / inputValue;
                break;
            default:
                return;
        }

        // Mettre à jour l'état
        currentInput = String(result);
        previousValue = result;
        waitingForSecondOperand = true;
        updateDisplay();
    }

    /** Gère la sélection d'un opérateur (+, -, *, /) */
    function handleOperator(nextOperator) {
        const inputValue = parseFloat(currentInput);

        // Si previousValue est null (c'est le premier nombre), on le stocke
        if (previousValue === null) {
            previousValue = inputValue;
        } else if (operator) {
            // Si un opérateur est déjà en attente, exécuter le calcul précédent
            performCalculation();
            // L'affichage est mis à jour dans performCalculation
        }

        // Mettre à jour le nouvel opérateur et attendre la prochaine saisie
        operator = nextOperator;
        waitingForSecondOperand = true;
    }


    // 3. Écouteur d'événement principal
    keypad.addEventListener('click', (event) => {
        const target = event.target;
        if (!target.classList.contains('calc-btn')) {
            return;
        }

        const action = target.dataset.action;
        const value = target.dataset.value;

        switch (action) {
            case 'number':
                inputDigit(value);
                break;
            case 'decimal':
                inputDecimal();
                break;
            case 'operator':
                handleOperator(value);
                break;
            case 'clear':
                clearCalculator();
                break;
            case 'calculate':
                performCalculation();
                operator = null; // Réinitialise l'opérateur après égal
                break;
            case 'toggleSign':
            case 'percent':
                handleSpecialAction(action);
                break;
        }
    });

    // Initialisation de l'affichage
    updateDisplay();
}
