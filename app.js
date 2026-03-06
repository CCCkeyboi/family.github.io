import { questions } from './data.js';
import { displayScreen, createElement, clearChildren, animateElementIn } from './utils.js';


let currentQuestionIndex = 0;
let totalScore = 0;
let answerSelected = false; // Flag to prevent multiple selections


const startButton = document.getElementById('start-button');
const restartButton = document.getElementById('restart-button');
const questionStoryElement = document.getElementById('question-story');
const optionsContainer = document.getElementById('options-container');
const questionProgressElement = document.getElementById('question-progress');
const progressDotsContainer = document.getElementById('progress-dots');
const finalScoreElement = document.getElementById('final-score');
const resultLevelElement = document.getElementById('result-level');
const resultDescriptionElement = document.getElementById('result-description');


startButton.addEventListener('click', startTest);
restartButton.addEventListener('click', restartTest);



/**
 * Initializes the test, resets state, and displays the first question.
 */
function startTest() {
    currentQuestionIndex = 0;
    totalScore = 0;
    answerSelected = false;
    displayScreen('question-screen');
    renderQuestion();
    createProgressDots();
}

/**
 * Creates or updates the progress dots based on the total number of questions.
 */
function createProgressDots() {
    clearChildren(progressDotsContainer);
    for (let i = 0; i < questions.length; i++) {
        const dot = createElement('div', { class: 'progress-dot' });
        if (i === currentQuestionIndex) {
            dot.classList.add('active');
        }
        progressDotsContainer.appendChild(dot);
    }
}

/**
 * Updates the active state of progress dots.
 */
function updateProgressDots() {
    const dots = progressDotsContainer.children;
    for (let i = 0; i < dots.length; i++) {
        if (i === currentQuestionIndex) {
            dots[i].classList.add('active');
        } else {
            dots[i].classList.remove('active');
        }
    }
}

/**
 * Renders the current question's story and options to the UI.
 * Applies a fade-in animation to the question content.
 */
function renderQuestion() {
    answerSelected = false; // Reset selection flag for new question


    questionProgressElement.textContent = `第${currentQuestionIndex + 1}题 / 共${questions.length}题`;
    updateProgressDots();

    const currentQuestion = questions[currentQuestionIndex];
    if (!currentQuestion) return;


    gsap.to([questionStoryElement, optionsContainer], {
        opacity: 0,
        y: -10,
        duration: 0.3,
        ease: "power1.out",
        onComplete: () => {
            clearChildren(optionsContainer);
            questionStoryElement.textContent = currentQuestion.story;

            currentQuestion.options.forEach((option, index) => {
                const optionButton = createElement('button', {
                    class: 'btn-option w-full py-4 px-6 rounded-xl text-left text-base md:text-lg focus:outline-none focus:ring-2 focus:ring-blue-300 transition-all duration-200 ease-out',
                    'data-score': option.score
                }, option.text);

                optionButton.addEventListener('click', () => selectOption(optionButton, option.score));
                optionsContainer.appendChild(optionButton);
                animateElementIn(optionButton, 0.1 + index * 0.05); // Staggered option animation
            });


            gsap.fromTo(questionStoryElement,
                { opacity: 0, y: 20 },
                { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" }
            );
            gsap.to([questionStoryElement, optionsContainer], { opacity: 1, y: 0, duration: 0.5 });
        }
    });
}


/**
 * Handles an option selection: records score, disables options, and proceeds to the next question or results.
 * @param {HTMLElement} selectedButton The button element that was clicked.
 * @param {number} score The score associated with the selected option.
 */
function selectOption(selectedButton, score) {
    if (answerSelected) return; // Prevent double-clicking
    answerSelected = true;

    totalScore += score;


    const optionButtons = optionsContainer.querySelectorAll('.btn-option');
    optionButtons.forEach(button => {
        button.disabled = true;
        if (button === selectedButton) {
            button.classList.add('selected');
        } else {
            button.style.opacity = '0.6'; // Dim non-selected options
        }
    });


    setTimeout(() => {
        currentQuestionIndex++;
        if (currentQuestionIndex < questions.length) {
            renderQuestion();
        } else {
            showResult();
        }
    }, 800); // 800ms delay for visual feedback
}

/**
 * Calculates and displays the final test results based on total score.
 */
function showResult() {
    displayScreen('result-screen');
    finalScoreElement.textContent = totalScore;

    let resultLevel = '';
    let description = '';
    let textColorClass = '';


    const maxScore = questions.length * 3; // 36 for 12 questions
    const highThreshold = 30; // >= 30
    const mediumThresholdMin = 20; // 20-29
    const mediumThresholdMax = 29; // 20-29
    const lowThreshold = 19; // <= 19

    if (totalScore >= highThreshold) {
        resultLevel = '恭喜你！你已经成功逃出原生家庭的阴影。';
        description = '你拥有独立自主的人格，能够清晰地建立健康的边界，并在生活中做出符合自己意愿的决定。你的内心强大而自由，能够有效处理家庭关系中的挑战，并保持积极的自我发展。继续保持这份清醒和力量！';
        textColorClass = 'text-green-600';
    } else if (totalScore >= mediumThresholdMin && totalScore <= mediumThresholdMax) {
        resultLevel = '你正在努力挣脱原生家庭的影响。';
        description = '你已经具备了一定的自我觉察能力，并开始尝试建立个人边界。虽然偶尔仍会感到困扰或在某些情境下摇摆不定，但这正是成长的过程。每一次的犹豫和尝试都是进步。继续探索，你会变得更强大。';
        textColorClass = 'text-yellow-600';
    } else { // totalScore <= lowThreshold
        resultLevel = '你依然深陷原生家庭的阴影中。';
        description = '你可能在很多方面都受到原生家庭模式的束缚，难以自主决策，或常常感到内疚和压力。这并非你的错，而是长期模式的影响。现在是时候开始关注自己的内心需求，寻求支持（如专业咨询），进行自我疗愈和成长。请记住，你值得拥有独立和自由的人生。';
        textColorClass = 'text-red-600';
    }

    resultLevelElement.textContent = resultLevel;
    resultLevelElement.className = `text-2xl md:text-3xl font-bold mb-4 animate-fade-in-up delay-300 ${textColorClass}`;
    resultDescriptionElement.textContent = description;


    const resultElements = document.querySelectorAll('#result-screen h2, #result-screen p, #result-screen button, #result-screen div.bg-gray-200');
    resultElements.forEach((el, index) => {
        animateElementIn(el, index * 0.1);
    });
}

/**
 * Resets the test state and returns to the start screen.
 */
function restartTest() {
    currentQuestionIndex = 0;
    totalScore = 0;
    answerSelected = false;
    displayScreen('start-screen');
}


document.addEventListener('DOMContentLoaded', () => {
    displayScreen('start-screen'); // Ensure start screen is active initially
});
