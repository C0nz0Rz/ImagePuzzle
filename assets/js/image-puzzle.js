// Image Puzzle logic
var imagePuzzle = {
    stepCount: 0,
    startTime: 0,
    timerId: null,
    currentImage: null,
    gridSize: 3,
    selectedTile: null,
    draggedTile: null,

    // Start (or restart) a game. Called from the HTML page.
    startGame: function (images, gridSize, newPhoto) {
        this.gridSize = parseInt(gridSize);
        this.stepCount = 0;
        this.selectedTile = null;

        // Keep the current photo when only the level changed.
        // Pick a new random photo on first load or when "Another Photo" is clicked.
        if (!this.currentImage || newPhoto) {
            this.currentImage = this.pickRandomImage(images);
        }

        // Show the play panel, hide the game over panel
        document.getElementById('playPanel').style.display = 'block';
        document.getElementById('gameOver').style.display = 'none';

        // Fill in the title and the example picture
        document.getElementById('imgTitle').textContent = this.currentImage.title;
        document.getElementById('actualImage').src = this.currentImage.src;

        this.updateStepCount();
        this.buildBoard();
        this.startTimer();
    },

    // Choose a random photo that is different from the last one
    pickRandomImage: function (images) {
        if (images.length === 1) return images[0];
        var choice;
        do {
            choice = images[Math.floor(Math.random() * images.length)];
        } while (this.currentImage && choice.src === this.currentImage.src);
        return choice;
    },

    // Create the puzzle pieces and shuffle them
    buildBoard: function () {
        var self = this;
        var board = document.getElementById('sortable');
        var size = this.gridSize;
        board.innerHTML = '';
        board.style.setProperty('--grid', size);

        var tiles = [];
        for (var i = 0; i < size * size; i++) {
            var row = Math.floor(i / size);
            var col = i % size;
            var li = document.createElement('li');
            li.setAttribute('data-index', i); // where this piece belongs
            li.setAttribute('draggable', 'true');
            li.style.backgroundImage = 'url("' + this.currentImage.src + '")';
            li.style.backgroundPosition =
                (col / (size - 1)) * 100 + '% ' + (row / (size - 1)) * 100 + '%';

            // Click one piece, then another, to swap them
            li.addEventListener('click', function () { self.handleClick(this); });

            // Drag and drop
            li.addEventListener('dragstart', function (e) {
                self.draggedTile = this;
                this.classList.add('dragging');
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', ''); // needed for Firefox
            });
            li.addEventListener('dragover', function (e) { e.preventDefault(); });
            li.addEventListener('drop', function (e) {
                e.preventDefault();
                if (self.draggedTile && self.draggedTile !== this) {
                    self.swapTiles(self.draggedTile, this);
                }
            });
            li.addEventListener('dragend', function () {
                this.classList.remove('dragging');
                self.draggedTile = null;
            });

            tiles.push(li);
        }

        // Shuffle until the puzzle is NOT already solved
        do {
            this.shuffle(tiles);
            board.innerHTML = '';
            tiles.forEach(function (t) { board.appendChild(t); });
        } while (this.isSolved());
    },

    // Fisher-Yates shuffle
    shuffle: function (array) {
        for (var i = array.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var temp = array[i];
            array[i] = array[j];
            array[j] = temp;
        }
    },

    handleClick: function (tile) {
        if (!this.selectedTile) {
            this.selectedTile = tile;
            tile.classList.add('selected');
        } else if (this.selectedTile === tile) {
            tile.classList.remove('selected'); // click again to deselect
            this.selectedTile = null;
        } else {
            this.swapTiles(this.selectedTile, tile);
        }
    },

    // Swap two pieces on the board
    swapTiles: function (a, b) {
        var placeholder = document.createElement('li');
        a.parentNode.insertBefore(placeholder, a);
        b.parentNode.insertBefore(a, b);
        placeholder.parentNode.insertBefore(b, placeholder);
        placeholder.parentNode.removeChild(placeholder);

        if (this.selectedTile) {
            this.selectedTile.classList.remove('selected');
            this.selectedTile = null;
        }

        this.stepCount++;
        this.updateStepCount();

        if (this.isSolved()) {
            var self = this;
            setTimeout(function () { self.gameOver(); }, 300);
        }
    },

    // Solved when every piece sits in its correct position
    isSolved: function () {
        var tiles = document.querySelectorAll('#sortable li');
        for (var i = 0; i < tiles.length; i++) {
            if (parseInt(tiles[i].getAttribute('data-index')) !== i) return false;
        }
        return true;
    },

    updateStepCount: function () {
        var counters = document.querySelectorAll('.stepCount');
        for (var i = 0; i < counters.length; i++) {
            counters[i].textContent = this.stepCount;
        }
    },

    startTimer: function () {
        var self = this;
        clearInterval(this.timerId);
        this.startTime = new Date().getTime();
        document.getElementById('timerPanel').textContent = 0;
        this.timerId = setInterval(function () {
            document.getElementById('timerPanel').textContent = self.secondsElapsed();
        }, 1000);
    },

    secondsElapsed: function () {
        return Math.floor((new Date().getTime() - this.startTime) / 1000);
    },

gameOver: function () {
    clearInterval(this.timerId);

    // If this picture has an info page, go there when the puzzle is solved
    if (this.currentImage.page) {
        window.location.href = this.currentImage.page;
        return;
    }

    // Otherwise, show the plain Game Over screen
    document.querySelector('.timeCount').textContent = this.secondsElapsed();
    document.getElementById('playPanel').style.display = 'none';
    document.getElementById('gameOver').style.display = 'block';
}
};
