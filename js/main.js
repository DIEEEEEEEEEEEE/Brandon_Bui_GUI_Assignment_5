const boardLayout = [
  { bonus: "normal" },
  { bonus: "normal" },
  { bonus: "double-word" },
  { bonus: "normal" },
  { bonus: "normal" },
  { bonus: "normal" },
  { bonus: "double-letter" },
  { bonus: "normal" },
  { bonus: "double-letter" },
  { bonus: "normal" },
  { bonus: "normal" },
  { bonus: "normal" },
  { bonus: "double-word" },
  { bonus: "normal" },
  { bonus: "normal" }
];
let tileBag = [];
let tileValues = {};

// Initialize from ScrabbleTiles JS object
for (const letter in ScrabbleTiles) {
    tileValues[letter] = ScrabbleTiles[letter].value;

    for (let i = 0; i < ScrabbleTiles[letter]["number-remaining"]; i++) {
        tileBag.push(letter);
    }
}

// Start the game immediately
dealTiles();

function dealTiles() {
    const rack = $("#rack-tiles");
    while ($(".tile", rack).length < 7 && tileBag.length > 0) {
        const index = Math.floor(Math.random() * tileBag.length);
        const letter = tileBag.splice(index, 1)[0];

        // Find the first empty slot in the rack
        const occupied = $(".tile", rack).map(function() {
            return parseInt($(this).css("left")); // get left positions
        }).get();

        let leftPos = 10; // default first slot
        for (let i = 0; i < 7; i++) { // max 7 tiles
            let slotLeft = 10 + i * 65;
            if (!occupied.includes(slotLeft)) {
                leftPos = slotLeft;
                break;
            }
        }

        const tile = $("<img>")
            .addClass("tile")
            .attr("src", `images/Scrabble_Tile_${letter}.jpg`)
            .data("letter", letter)
            .data("value", tileValues[letter])
            .css({
                top: 10,
                left: leftPos,
                position: "absolute"
            })
            .draggable({ revert: "invalid", stack: ".tile" });

        rack.append(tile);
    }
}

$("#rack-tiles").droppable({
    accept: ".tile",
    drop: function (event, ui) {
        const tile = ui.draggable;
        const rack = $(this);

        // Find the first empty slot
        const occupied = $(".tile", rack).map(function() {
            return parseInt($(this).css("left")); // get left positions
        }).get();

        let leftPos = 10; // default first slot
        for (let i = 0; i < 7; i++) { // max 7 tiles
            let slotLeft = 10 + i * 65;
            if (!occupied.includes(slotLeft)) {
                leftPos = slotLeft;
                break;
            }
        }

        tile.detach()
            .css({
                top: 10,
                left: leftPos,
                position: "absolute"
            })
            .appendTo(rack)
            .removeData("boardIndex")
            .draggable({ revert: "invalid", stack: ".tile" });
    }
});

function makeDraggable(tile) {
  tile.draggable({
    revert: "invalid",
    containment: "document",
    stack: ".tile"
  });
}

const CELL_SIZE = 70;
const BOARD_OFFSET_X = 0; 
const BOARD_OFFSET_Y = 5; 

boardLayout.forEach((square, i) => {
    const cell = $("<div>")
        .addClass("board-cell")
        .data("bonus", square.bonus)
        .css({
            left: BOARD_OFFSET_X + i * CELL_SIZE,
            top: BOARD_OFFSET_Y
        })
        .droppable({
            accept: ".tile",
            drop: function (event, ui) {
                const tile = ui.draggable;

                // Check adjacency
                if (!isValidPlacement(i)) {
                    // Reject placement, bounce back to rack if not true
                    tile.draggable("option", "revert", true);
                    tile.trigger("mouseup"); // necessary to trigger revert
                    return;
                }

                tile.detach()
                    .css({ top: 0, left: 0, position: "relative" })
                    .appendTo(this)
                    .data("boardIndex", i)
                    .draggable({
                        revert: "invalid",
                        stack: ".tile"
                    });
            }
        });

    $("#board-container").append(cell);
});


function isValidPlacement(index) {
    const occupiedIndexes = $(".board-cell").map(function(i) {
        return $(this).children("img").length > 0 ? i : null;
    }).get().filter(i => i !== null);

    // First tile can go anywhere
    if (occupiedIndexes.length === 0) return true;

    // Tile must be adjacent to at least one existing tile
    return occupiedIndexes.some(i => Math.abs(i - index) === 1);
}

$("#submitWord").click(function () {
  let total = 0;
  let wordMultiplier = 1;

  $(".board-cell").each(function () {
    let tile = $(this).children("img");
    if (tile.length > 0) {
      let value = tile.data("value");
      let bonus = $(this).data("bonus");

      if (bonus === "double-letter") value *= 2;
      if (bonus === "double-word") wordMultiplier *= 2;

      total += value;
    }
  });

  total *= wordMultiplier;
  updateScore(total);
  clearBoard();
  dealTiles();
});

let score = 0;

function updateScore(points) {
  score += points;
  $("#currentScore").text(score);
}

function clearBoard() {
  $(".board-cell img").remove();
}

function resetTileBag() {
    tileBag = [];
    for (const letter in ScrabbleTiles) {
        for (let i = 0; i < ScrabbleTiles[letter]["number-remaining"]; i++) {
            tileBag.push(letter);
        }
    }
}

$("#restartGame").click(function () {
  score = 0;
  $("#currentScore").text(0);
  $("#rack-tiles").empty();
  $(".board-cell img").remove();
  resetTileBag();
  dealTiles();
});
