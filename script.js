"use strict";

const screen = document.getElementById("screen");
const mainSvg = document.getElementById("main-svg");
const xmlns = "http://www.w3.org/2000/svg";
const xlinkns = "http://www.w3.org/1999/xlink";

let width, height;
const N = 40;
const elems = [];
const pointer = { x: 0, y: 0 };
let radm, frm = Math.random(), rad = 0;

// 1. ASYNC LOADING FUNCTION
const fetchAssets = async () => {
    try {
        const response = await fetch('assets.svg');
        const text = await response.text();
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(text, "image/svg+xml");
        
        // Move the <defs> from the external file to our main SVG
        const defs = xmlDoc.querySelector("defs");
        mainSvg.appendChild(defs);
        
        // Once loaded, initialize the dragon
        init();
    } catch (err) {
        console.error("Error loading SVG assets:", err);
    }
};

const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    pointer.x = width / 2;
    pointer.y = height / 2;
};

const prepend = (use, i) => {
    const elem = document.createElementNS(xmlns, "use");
    elems[i].use = elem;
    elem.setAttributeNS(xlinkns, "xlink:href", "#" + use);
    screen.prepend(elem);
};

const init = () => {
    resize();
    radm = Math.min(width, height) - 20;

    for (let i = 0; i < N; i++) {
        elems[i] = { use: null, x: width / 2, y: 0 };
    }

    for (let i = 1; i < N; i++) {
        if (i === 1) prepend("Cabeza", i);
        else if (i === 8 || i === 14) prepend("Aletas", i);
        else prepend("Espina", i);
    }
    
    run();
};

const run = () => {
    requestAnimationFrame(run);
    let e = elems[0];
    const ax = (Math.cos(3 * frm) * rad * width) / height;
    const ay = (Math.sin(4 * frm) * rad * height) / width;
    e.x += (ax + pointer.x - e.x) / 10;
    e.y += (ay + pointer.y - e.y) / 10;

    for (let i = 1; i < N; i++) {
        let e = elems[i];
        let ep = elems[i - 1];
        const a = Math.atan2(e.y - ep.y, e.x - ep.x);
        e.x += (ep.x - e.x + (Math.cos(a) * (100 - i)) / 5) / 4;
        e.y += (ep.y - e.y + (Math.sin(a) * (100 - i)) / 5) / 4;
        const s = (162 + 4 * (1 - i)) / 50;
        e.use.setAttributeNS(
            null,
            "transform",
            `translate(${(ep.x + e.x) / 2},${(ep.y + e.y) / 2}) rotate(${(180 / Math.PI) * a}) scale(${s},${s})`
        );
    }

    if (rad < radm) rad++;
    frm += 0.003;

    if (rad > 60) {
        pointer.x += (width / 2 - pointer.x) * 0.05;
        pointer.y += (height / 2 - pointer.y) * 0.05;
    }
};



window.addEventListener("resize", resize, false);

// Start the process
fetchAssets();