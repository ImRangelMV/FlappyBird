function addElementWithClass(tagName, className) {
    const element = document.createElement(tagName)
    element.classList.add(className)

    return element
}

function Barrier(reverse = false) {
    this.element = addElementWithClass('div', 'barrier')

    const body = addElementWithClass('div', 'barrier_body')
    const border = addElementWithClass('div', 'barrier_border')

    this.element.appendChild(reverse ? border : body)
    this.element.appendChild(reverse ? body : border)

    this.setHeight = height => body.style.height = `${height}px`
}

function BarrierPair(height = 700, opening = 180, axisX) {
    this.element = addElementWithClass('div', 'barrier_pair')

    this.upperBarrier = new Barrier()
    this.lowerBarrier = new Barrier(true)

    this.element.appendChild(this.upperBarrier.element)
    this.element.appendChild(this.lowerBarrier.element)

    //randomizing the opening location between the barriers
    this.randomHeight = () => {

        const upperHeight = Math.random() * (height - opening)
        const lowerHeight = height - opening - upperHeight

        this.upperBarrier.setHeight(upperHeight)
        this.lowerBarrier.setHeight(lowerHeight)
    }

    //obtaining data to relocate barriers
    this.getAxisX = () => parseInt(window.getComputedStyle(this.element).left)
    this.setAxisX = axisX => this.element.style.left = `${axisX}px`

    this.getWidth = () => this.element.clientWidth

    this.randomHeight()
    this.setAxisX(axisX)
}

//forming a points counter
function Progress() {
    this.element = addElementWithClass('span', 'progress')
    this.updatePoints = (points) => {
        this.element.textContent = points
    }
    this.updatePoints(0)
}

//whenever a barrier crosses the middle you score a point
function checkAndIncrementPoints(pair, width, displacement, progress, points) {
    const mid = width / 2
    const midCrossed = pair.getAxisX() + displacement >= mid
        && pair.getAxisX() < mid
    if (midCrossed) {
        points.value++
        progress.updatePoints(points.value)
    }
}

function Barriers(height, width, opening, space, progress, points) {
    this.pairs = [
        new BarrierPair(height, opening, width),
        new BarrierPair(height, opening, width + space),
        new BarrierPair(height, opening, width + (space * 2)),
        new BarrierPair(height, opening, width + (space * 3))
    ]

    const displacement = 3

    this.animate = () => {
        this.pairs.forEach(pair => {
            pair.setAxisX(pair.getAxisX() - displacement)

            //reposition the barriers to maintain a loop in the game
            if (pair.getAxisX() < (-pair.getWidth())) {

                const otherPairs = this.pairs.filter(currentPair => currentPair.element !== pair.element)
                const higherX = Math.max(...otherPairs.map(currentPair => currentPair.getAxisX()))
                pair.setAxisX(higherX + space + displacement)

                pair.randomHeight()
            }

            checkAndIncrementPoints(pair, width, displacement, progress, points)
        })
    }
}

//forming the bird and moving him
function Bird(gameHeight) {
    let flying = false

    this.element = addElementWithClass('img', 'bird')
    this.element.src = 'image/bird.png'

    this.getAxisY = () => parseInt(window.getComputedStyle(this.element).bottom)
    this.setAxisY = axisY => this.element.style.bottom = `${axisY}px`

    window.onkeydown = event => flying = true
    window.onkeyup = event => flying = false

    this.animate = () => {
        const newAxisY = this.getAxisY() + (flying ? 8 : -5)
        const maxHeight = gameHeight - this.element.width

        this.setAxisY(newAxisY)

        if (newAxisY <= 0) this.setAxisY(0)
        if (newAxisY >= maxHeight) this.setAxisY(maxHeight)
    }
    this.setAxisY(gameHeight / 2)
}

/* 
*  to define the collision I used getBoundingClientRect()
*  this function is the rectangular dimension associated with an element
*/

function overlappingElements(elementA, elementB) {
    const rectangleA = elementA.getBoundingClientRect()
    const rectangleB = elementB.getBoundingClientRect()

    //horizontal collision
    const rightSideOfA = rectangleA.left + rectangleA.width
    const leftSideOfA = rectangleA.left
    const rightSideOfB = rectangleB.left + rectangleB.width
    const leftSideOfB = rectangleB.left

    //vertical collision
    const undersideOfA = rectangleA.top + rectangleA.height
    const upsideOfA = rectangleA.top
    const undersideOfB = rectangleB.top + rectangleB.height
    const upsideOfB = rectangleB.top

    //conditions to collision
    const horizontalCollision = rightSideOfA > leftSideOfB
        && rightSideOfB >= leftSideOfA
    const verticalCollision = undersideOfA >= upsideOfB
        && undersideOfB >= upsideOfA

    return horizontalCollision && verticalCollision
}

function collided(bird, barriers) {
    let hit = false
    barriers.pairs.forEach(barrierPair => {
        if (!hit) {
            const upper = barrierPair.upperBarrier.element
            const lower = barrierPair.lowerBarrier.element
            hit = overlappingElements(bird.element, upper)
                || overlappingElements(bird.element, lower)
        }
    })
    return hit
}


function FlappyBird() {

    //creating elements
    const gameArea = document.querySelector('.flappy_area')
    const height = gameArea.clientHeight
    const width = gameArea.clientWidth

    const points = {value: 0}
    const progress = new Progress()
    const barriers = new Barriers(height, width, 200, 400, progress, points)
    const bird = new Bird(height)

    //putting elements in game
    gameArea.appendChild(progress.element)
    gameArea.appendChild(bird.element)
    barriers.pairs.forEach(par => gameArea.appendChild(par.element))

    this.start = () => {
        const timer = setInterval(() => {
            barriers.animate()
            bird.animate()

            if (collided(bird, barriers)) {
                clearInterval(timer)
            }
        }, 20)
    }
}

new FlappyBird().start()