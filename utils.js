
export const displayScreen = (screenId) => {
    const screens = document.querySelectorAll('.screen');
    screens.forEach(screen => {
        screen.classList.remove('active');
    });
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
        targetScreen.classList.add('active');

        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }
};


export const createElement = (tag, attributes = {}, textContent = '') => {
    const element = document.createElement(tag);
    for (const key in attributes) {
        if (Object.hasOwnProperty.call(attributes, key)) {
            element.setAttribute(key, attributes[key]);
        }
    }
    if (textContent) {
        element.textContent = textContent;
    }
    return element;
};


export const clearChildren = (element) => {
    while (element.firstChild) {
        element.removeChild(element.firstChild);
    }
};


export const animateElementIn = (element, delay = 0) => {
    if (gsap) {
        gsap.fromTo(element,
            { opacity: 0, y: 20 },
            { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", delay: delay }
        );
    } else {
        element.style.opacity = 1;
        element.style.transform = 'translateY(0)';
    }
};
