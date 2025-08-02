class Gomoku {
    constructor() {
        this.boardSize = 15;
        this.cellSize = 40;
        this.board = [];
        this.currentPlayer = 1; // 1为黑棋，2为白棋
        this.gameMode = 'ai'; // 'ai' 或 'human'
        this.difficulty = 'medium';
        this.gameOver = false;
        this.moveHistory = [];
        this.scores = { black: 0, white: 0 };
        this.isThinking = false;
        
        this.canvas = document.getElementById('gameBoard');
        this.ctx = this.canvas.getContext('2d');
        
        this.initBoard();
        this.bindEvents();
        this.updateUI();
        this.drawBoard();
    }
    
    initBoard() {
        this.board = [];
        for (let i = 0; i < this.boardSize; i++) {
            this.board[i] = [];
            for (let j = 0; j < this.boardSize; j++) {
                this.board[i][j] = 0;
            }
        }
        this.currentPlayer = 1;
        this.gameOver = false;
        this.moveHistory = [];
    }
    
    bindEvents() {
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
        document.getElementById('newGame').addEventListener('click', () => this.newGame());
        document.getElementById('undoMove').addEventListener('click', () => this.undoMove());
        document.getElementById('difficulty').addEventListener('change', (e) => {
            this.difficulty = e.target.value;
        });
        document.getElementById('gameMode').addEventListener('change', (e) => {
            this.gameMode = e.target.value;
            this.newGame();
        });
        
        // 响应式画布大小调整
        window.addEventListener('resize', () => this.resizeCanvas());
        this.resizeCanvas();
    }
    
    resizeCanvas() {
        const container = document.querySelector('.game-board-container');
        const maxSize = Math.min(container.clientWidth - 40, 600);
        this.canvas.width = maxSize;
        this.canvas.height = maxSize;
        this.cellSize = maxSize / this.boardSize;
        this.drawBoard();
    }
    
    handleClick(e) {
        if (this.gameOver || this.isThinking) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const col = Math.round(x / this.cellSize - 0.5);
        const row = Math.round(y / this.cellSize - 0.5);
        
        if (this.isValidMove(row, col)) {
            this.makeMove(row, col);
            
            if (this.gameMode === 'ai' && !this.gameOver && this.currentPlayer === 2) {
                this.showThinking(true);
                setTimeout(() => {
                    this.aiMove();
                    this.showThinking(false);
                }, 500);
            }
        }
    }
    
    isValidMove(row, col) {
        return row >= 0 && row < this.boardSize && 
               col >= 0 && col < this.boardSize && 
               this.board[row][col] === 0;
    }
    
    makeMove(row, col) {
        this.board[row][col] = this.currentPlayer;
        this.moveHistory.push({ row, col, player: this.currentPlayer });
        
        this.drawPiece(row, col, this.currentPlayer);
        
        if (this.checkWin(row, col)) {
            this.gameOver = true;
            this.scores[this.currentPlayer === 1 ? 'black' : 'white']++;
            this.updateUI();
            this.showGameMessage(`${this.currentPlayer === 1 ? '黑棋' : '白棋'}获胜！`);
            return;
        }
        
        if (this.isBoardFull()) {
            this.gameOver = true;
            this.showGameMessage('平局！');
            return;
        }
        
        this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
        this.updateUI();
    }
    
    checkWin(row, col) {
        const directions = [
            [0, 1],   // 水平
            [1, 0],   // 垂直
            [1, 1],   // 对角线
            [1, -1]   // 反对角线
        ];
        
        for (let [dx, dy] of directions) {
            let count = 1;
            
            // 正方向
            for (let i = 1; i < 5; i++) {
                const newRow = row + dx * i;
                const newCol = col + dy * i;
                if (newRow < 0 || newRow >= this.boardSize || 
                    newCol < 0 || newCol >= this.boardSize || 
                    this.board[newRow][newCol] !== this.currentPlayer) {
                    break;
                }
                count++;
            }
            
            // 反方向
            for (let i = 1; i < 5; i++) {
                const newRow = row - dx * i;
                const newCol = col - dy * i;
                if (newRow < 0 || newRow >= this.boardSize || 
                    newCol < 0 || newCol >= this.boardSize || 
                    this.board[newRow][newCol] !== this.currentPlayer) {
                    break;
                }
                count++;
            }
            
            if (count >= 5) {
                this.drawWinningLine(row, col, dx, dy, count);
                return true;
            }
        }
        
        return false;
    }
    
    drawWinningLine(row, col, dx, dy, count) {
        // 找到获胜线的起点和终点
        let startRow = row, startCol = col;
        let endRow = row, endCol = col;
        
        // 找起点
        for (let i = 1; i < count; i++) {
            const newRow = row - dx * i;
            const newCol = col - dy * i;
            if (newRow >= 0 && newRow < this.boardSize && 
                newCol >= 0 && newCol < this.boardSize && 
                this.board[newRow][newCol] === this.currentPlayer) {
                startRow = newRow;
                startCol = newCol;
            } else {
                break;
            }
        }
        
        // 找终点
        for (let i = 1; i < count; i++) {
            const newRow = row + dx * i;
            const newCol = col + dy * i;
            if (newRow >= 0 && newRow < this.boardSize && 
                newCol >= 0 && newCol < this.boardSize && 
                this.board[newRow][newCol] === this.currentPlayer) {
                endRow = newRow;
                endCol = newCol;
            } else {
                break;
            }
        }
        
        // 绘制获胜线
        this.ctx.strokeStyle = '#ff0000';
        this.ctx.lineWidth = 4;
        this.ctx.beginPath();
        this.ctx.moveTo((startCol + 0.5) * this.cellSize, (startRow + 0.5) * this.cellSize);
        this.ctx.lineTo((endCol + 0.5) * this.cellSize, (endRow + 0.5) * this.cellSize);
        this.ctx.stroke();
    }
    
    isBoardFull() {
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (this.board[i][j] === 0) {
                    return false;
                }
            }
        }
        return true;
    }
    
    aiMove() {
        this.isThinking = true;
        let move;
        
        switch (this.difficulty) {
            case 'easy':
                move = this.getRandomMove();
                break;
            case 'medium':
                move = this.getMediumMove();
                break;
            case 'hard':
                move = this.getHardMove();
                break;
        }
        
        if (move) {
            this.makeMove(move.row, move.col);
        }
        
        this.isThinking = false;
    }
    
    getRandomMove() {
        const availableMoves = [];
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (this.board[i][j] === 0) {
                    availableMoves.push({ row: i, col: j });
                }
            }
        }
        return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }
    
    getMediumMove() {
        // 中等难度：优先阻挡玩家，然后寻找自己的机会
        let bestMove = null;
        let maxScore = -Infinity;
        
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (this.board[i][j] === 0) {
                    let score = this.evaluatePosition(i, j, 2) * 1.1 + this.evaluatePosition(i, j, 1);
                    if (score > maxScore) {
                        maxScore = score;
                        bestMove = { row: i, col: j };
                    }
                }
            }
        }
        
        return bestMove || this.getRandomMove();
    }
    
    getHardMove() {
        // 困难难度：使用更深层的搜索算法
        return this.minimax(2, 2, -Infinity, Infinity).move || this.getMediumMove();
    }
    
    minimax(depth, player, alpha, beta) {
        if (depth === 0) {
            return { score: this.evaluateBoard() };
        }
        
        let bestMove = null;
        let bestScore = player === 2 ? -Infinity : Infinity;
        
        const moves = this.getAvailableMoves();
        
        for (let move of moves) {
            this.board[move.row][move.col] = player;
            
            if (this.checkWin(move.row, move.col)) {
                this.board[move.row][move.col] = 0;
                return { score: player === 2 ? 10000 : -10000, move };
            }
            
            const result = this.minimax(depth - 1, player === 1 ? 2 : 1, alpha, beta);
            this.board[move.row][move.col] = 0;
            
            if (player === 2) {
                if (result.score > bestScore) {
                    bestScore = result.score;
                    bestMove = move;
                }
                alpha = Math.max(alpha, bestScore);
            } else {
                if (result.score < bestScore) {
                    bestScore = result.score;
                    bestMove = move;
                }
                beta = Math.min(beta, bestScore);
            }
            
            if (beta <= alpha) {
                break;
            }
        }
        
        return { score: bestScore, move: bestMove };
    }
    
    getAvailableMoves() {
        const moves = [];
        const center = Math.floor(this.boardSize / 2);
        
        // 优先考虑中心附近的位置
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (this.board[i][j] === 0) {
                    const distance = Math.abs(i - center) + Math.abs(j - center);
                    moves.push({ row: i, col: j, distance });
                }
            }
        }
        
        return moves.sort((a, b) => a.distance - b.distance).slice(0, 20);
    }
    
    evaluateBoard() {
        let score = 0;
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (this.board[i][j] !== 0) {
                    score += this.evaluatePosition(i, j, this.board[i][j]) * (this.board[i][j] === 2 ? 1 : -1);
                }
            }
        }
        return score;
    }
    
    evaluatePosition(row, col, player) {
        const directions = [[0, 1], [1, 0], [1, 1], [1, -1]];
        let totalScore = 0;
        
        for (let [dx, dy] of directions) {
            totalScore += this.evaluateDirection(row, col, dx, dy, player);
        }
        
        return totalScore;
    }
    
    evaluateDirection(row, col, dx, dy, player) {
        let count = 0;
        let blocked = 0;
        
        // 正方向
        for (let i = 1; i < 5; i++) {
            const newRow = row + dx * i;
            const newCol = col + dy * i;
            if (newRow < 0 || newRow >= this.boardSize || newCol < 0 || newCol >= this.boardSize) {
                blocked++;
                break;
            }
            if (this.board[newRow][newCol] === player) {
                count++;
            } else if (this.board[newRow][newCol] !== 0) {
                blocked++;
                break;
            } else {
                break;
            }
        }
        
        // 反方向
        for (let i = 1; i < 5; i++) {
            const newRow = row - dx * i;
            const newCol = col - dy * i;
            if (newRow < 0 || newRow >= this.boardSize || newCol < 0 || newCol >= this.boardSize) {
                blocked++;
                break;
            }
            if (this.board[newRow][newCol] === player) {
                count++;
            } else if (this.board[newRow][newCol] !== 0) {
                blocked++;
                break;
            } else {
                break;
            }
        }
        
        if (blocked === 2) return 0;
        
        switch (count) {
            case 4: return 10000;
            case 3: return blocked === 1 ? 5 : 50;
            case 2: return blocked === 1 ? 2 : 10;
            case 1: return 1;
            default: return 0;
        }
    }
    
    undoMove() {
        if (this.moveHistory.length === 0 || this.gameOver || this.isThinking) return;
        
        // 在AI模式下，撤销两步（玩家和AI的）
        const movesToUndo = this.gameMode === 'ai' ? 2 : 1;
        
        for (let i = 0; i < movesToUndo && this.moveHistory.length > 0; i++) {
            const lastMove = this.moveHistory.pop();
            this.board[lastMove.row][lastMove.col] = 0;
            this.currentPlayer = lastMove.player;
        }
        
        this.drawBoard();
        this.updateUI();
    }
    
    newGame() {
        this.initBoard();
        this.drawBoard();
        this.updateUI();
        this.showGameMessage('点击棋盘开始游戏');
    }
    
    drawBoard() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制棋盘背景
        this.ctx.fillStyle = '#DEB887';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制网格线
        this.ctx.strokeStyle = '#000';
        this.ctx.lineWidth = 1;
        
        for (let i = 0; i < this.boardSize; i++) {
            // 垂直线
            this.ctx.beginPath();
            this.ctx.moveTo((i + 0.5) * this.cellSize, 0.5 * this.cellSize);
            this.ctx.lineTo((i + 0.5) * this.cellSize, (this.boardSize - 0.5) * this.cellSize);
            this.ctx.stroke();
            
            // 水平线
            this.ctx.beginPath();
            this.ctx.moveTo(0.5 * this.cellSize, (i + 0.5) * this.cellSize);
            this.ctx.lineTo((this.boardSize - 0.5) * this.cellSize, (i + 0.5) * this.cellSize);
            this.ctx.stroke();
        }
        
        // 绘制星位
        const starPoints = [
            [3, 3], [3, 11], [7, 7], [11, 3], [11, 11]
        ];
        
        this.ctx.fillStyle = '#000';
        for (let [row, col] of starPoints) {
            this.ctx.beginPath();
            this.ctx.arc((col + 0.5) * this.cellSize, (row + 0.5) * this.cellSize, 3, 0, 2 * Math.PI);
            this.ctx.fill();
        }
        
        // 重新绘制所有棋子
        for (let i = 0; i < this.boardSize; i++) {
            for (let j = 0; j < this.boardSize; j++) {
                if (this.board[i][j] !== 0) {
                    this.drawPiece(i, j, this.board[i][j]);
                }
            }
        }
    }
    
    drawPiece(row, col, player) {
        const x = (col + 0.5) * this.cellSize;
        const y = (row + 0.5) * this.cellSize;
        const radius = this.cellSize * 0.4;
        
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, 2 * Math.PI);
        
        if (player === 1) {
            // 黑棋
            this.ctx.fillStyle = '#000';
            this.ctx.fill();
            this.ctx.strokeStyle = '#333';
            this.ctx.lineWidth = 1;
            this.ctx.stroke();
        } else {
            // 白棋
            this.ctx.fillStyle = '#fff';
            this.ctx.fill();
            this.ctx.strokeStyle = '#000';
            this.ctx.lineWidth = 1;
            this.ctx.stroke();
        }
    }
    
    updateUI() {
        const playerIndicator = document.getElementById('playerIndicator');
        const blackScore = document.getElementById('blackScore');
        const whiteScore = document.getElementById('whiteScore');
        const undoButton = document.getElementById('undoMove');
        
        playerIndicator.textContent = `当前玩家：${this.currentPlayer === 1 ? '黑棋' : '白棋'}`;
        blackScore.textContent = this.scores.black;
        whiteScore.textContent = this.scores.white;
        
        undoButton.disabled = this.moveHistory.length === 0 || this.gameOver || this.isThinking;
    }
    
    showGameMessage(message) {
        document.getElementById('gameMessage').textContent = message;
    }
    
    showThinking(show) {
        const indicator = document.getElementById('thinkingIndicator');
        indicator.style.display = show ? 'flex' : 'none';
        this.isThinking = show;
    }
}

// 初始化游戏
window.addEventListener('DOMContentLoaded', () => {
    new Gomoku();
});