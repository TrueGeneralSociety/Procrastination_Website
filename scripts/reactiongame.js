let canvas = document.getElementById("myCanvas");
let ctx = canvas.getContext("2d");

let canvasWidth = canvas.width;
let canvasHeight = canvas.height;
const RADIUS = canvasWidth / 20; // radius of the holes
let coordinateList = [];
let timer;
let playerPoints = 0;
let targetHole;
let difficulty = document.getElementById("difficultySelect");
let redMode = document.getElementById("redMode");
let redHole = false;

/**
 * Object definition
 * @param {double} x - x value of coordinate
 * @param {double} y - y value of coordinate
 */
function Coordinate(x, y){
    this.x = x;
    this.y = y;
}

/**
 * Draws the green background on the canvas
 */
function drawBackground() {
    ctx.beginPath();
    ctx.fillStyle = "Green";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
}

/**
 * Draws a circle in a given coordinate in a chosen colour.
 * @param {Coordinate} coord - coordinate of circle
 * @param {String} colour - colour of circle
 */
function drawCircle(coord, colour) {
    ctx.beginPath();
    ctx.arc(coord.x, coord.y, RADIUS, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = colour;
    ctx.fill();
}

/**
 * Calculates the distance between coordinates.
 * Uses Coordinate objects for inputs.
 * @param {Coordinate} coord1 - The first coordinate
 * @param {Coordinate} coord2 - The second coordinate
 */
function distance(coord1, coord2){
    let dist = Math.sqrt(Math.pow(coord1.x - coord2.x, 2) + Math.pow(coord1.y - coord2.y, 2));
    return dist;
}

/**
 * Generates holes at random coordinates across the canvas.
 */
function generateHoles(){
    let holeCount = 0;
    let coord;
    let collisionDetected = false;

    while (holeCount < 15){ 
        //Create new coordinate that does not overreach boundary of canvas
        coord = new Coordinate(Math.floor(Math.random() * (canvasWidth - 2 * RADIUS) + RADIUS), 
                               Math.floor(Math.random() * (canvasHeight - 2 * RADIUS) + RADIUS)); 

        if (holeCount == 0){
            drawCircle(coord, "black");
            coordinateList[holeCount] = coord;
            holeCount++;
        }
        else{
            //Collision detection
            for (i = 0; i < holeCount; i++){
                if (distance(coord, coordinateList[i]) <= 2 * RADIUS){
                    collisionDetected = true;
                }
            }

            if (!collisionDetected){
                drawCircle(coord, "black");
                coordinateList[holeCount] = coord;
                holeCount++;
            }
        }

        collisionDetected = false; //reset collision detecter
    }
}

/**
 * Resets the canvas and all point values to game's beginning state.
 */
function reset(){
    document.getElementById("Reset").disabled = true;
    document.getElementById("Play").disabled = false;

    clearTimeout(timer);
    drawBackground();
    coordinateList = [];
    playerPoints = 0;
}

/**
 * Starts the game and runs the rounds of the game.
 */
function startGame(){
    document.getElementById("Reset").disabled = false;
    document.getElementById("Play").disabled = true;
 
    let roundsPlayed = 0;
    let randomHoleIndex;
    let waitTime;
    let roundTime;

    generateHoles();

    let numOfRounds = document.getElementById("numRounds").value; //Get number of rounds from input field
    if (numOfRounds == ""){
        numOfRounds = 10; //Default number of rounds
    }

    switch (difficulty.value){
        case "Very Easy" : roundTime = 1500; break;
        case "Easy" : roundTime = 1250; break;
        case "Normal" : roundTime = 1000; break;
        case "Hard" : roundTime = 750; break;
        case "Very Hard" : roundTime = 500; break;
        default : roundTime = 1000; 
    }
    
    function playRound(){
        if (roundsPlayed >= numOfRounds) {
            ctx.clearRect(0,0, canvasWidth, canvasHeight);
            ctx.font = "2em sans-serif";
            ctx.textAlign = "centre";
            ctx.fillText("Game end.", canvasWidth/10, canvasHeight/2);
            let gameEndText = "You have successfully hit " + playerPoints + " hole(s) out of " + numOfRounds + "." ;
            ctx.fillText(gameEndText, canvasWidth/10, canvasHeight/2 + 50);
            return;
        }
        else{
            randomHoleIndex = Math.floor(Math.random() * 15); //Picks a hole at random
            targetHole = coordinateList[randomHoleIndex];
            waitTime = Math.floor(Math.random() * (4000 + roundTime) + 1000 + roundTime); //Creates a random wait timer of anywhere from 1s to 5s

            //red mode checker
            if (redMode.checked) {
                // 15% chance of a red hole spawning
                let redHoleSpawn = Math.random() * 100; 
                console.log(redHoleSpawn);
                if (redHoleSpawn < 15) {
                    drawCircle(coordinateList[randomHoleIndex], "red");
                    redHole = true;
                    roundsPlayed--;
                }
                else{
                    drawCircle(coordinateList[randomHoleIndex], "blue");
                    redHole = false;
                }
            }
            else{
                drawCircle(coordinateList[randomHoleIndex], "blue");
                redHole = false;
            }

            //drawCircle(coordinateList[randomHoleIndex], "blue");

            timer = setTimeout(function(){
                drawCircle(coordinateList[randomHoleIndex], "black");
                targetHole = undefined;}, roundTime); //keeps target alive for roundTime ms

            roundsPlayed++;

            timer = setTimeout(playRound, waitTime);
        }
        
    }

    setTimeout(playRound, 5000); // Give the player 5 seconds to prepare for game start
}

/**
 * Mouse event handler.
 * @param {Event} event 
 */
function clicky(event){
    let mouseCoord = new Coordinate(event.offsetX, event.offsetY);

    if (targetHole != undefined){
        if (distance(mouseCoord, targetHole) < 2 * RADIUS){
            if(redHole){
                playerPoints--;
            }
            else{
                playerPoints++;
            }
            targetHole = undefined;
        }
    }
}

function init() {
    drawBackground();
    
    canvas.addEventListener("click", clicky);

    const playButton = document.getElementById("Play");
    playButton.addEventListener("click", startGame); 

    const resetButton = document.getElementById("Reset");
    resetButton.addEventListener("click", reset);
}

document.addEventListener('DOMContentLoaded', init);