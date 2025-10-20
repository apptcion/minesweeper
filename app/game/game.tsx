'use client'
import React, {useEffect, useRef, useState} from "react";
import styles from './game.module.css'

const STATUS = {
    HIDDEN: 'hidden',
    REVEALED: 'revealed',
    FLAGGED: 'flagged'
}

const TYPE = {
    SUPERBOMB: 'superbomb',
    SELECTBOMB: 'selectbomb',
    MINE: 'mine',
    HEAL: 'heal',
    EMPTY: 'empty'

}

const CLICK = {
    LEFT: 0,
    RIGHT: 1
}

export default function Game({setGameOver}:
    {setGameOver: React.Dispatch<React.SetStateAction<number>>}){
    const [level, setLevel] = useState(1)
    const [displayModal, setDisplayModal] = useState(true)
    const [mapSize, setMapSize] = useState(20)
    const mapDataRef = useRef<Cell[][]>([])
    const [startPoint, setStartPoint] = useState<{x: number, y: number}>({x: 0, y: 0})
    const [startGame, setStartGame] = useState(false)
    const [startetd, setStarted] = useState(false)
    const [mapGenerating, setMapGenerating] = useState(false)
    const [life, setLife] = useState(3000)
    const [selecting, setSelecting] = useState(false)
    const selectingRef = useRef<HTMLDivElement>(null);
    const normalNodeCountRef = useRef(0);
    const currentNormalNodeCount = useRef(0);
    const stageRef = useRef<HTMLDivElement>(null)
    
    interface Cell{
        div: HTMLDivElement,
        x: number,
        y: number,
        type: MineNode | NormalNode | SuperBombNode | SelectNode | HealNode,
        status: 'hidden' | 'revealed' | 'flagged'
    }

    abstract class Node{
        x: number;
        y: number;
        Type: string;
        constructor(x: number, y: number, Type: string){
            this.x = x;
            this.y = y;
            this.Type = Type;
        }
        abstract run(visited: Cell[]): void;
    }

    class MineNode extends Node{
        constructor(x: number, y: number){
            super(x, y, TYPE.MINE);
        }
        run(): void{
            shakeStage()
            stageRef.current?.classList.add(styles.shake)
            const cell = mapDataRef.current[this.y][this.x];
            cell.div.classList.add(styles.mine);
            setLife((prev) => {
                if(prev - 1 <= 0){
                    gameover()
                }
                return prev - 1;
            })
        }
    }

    class SuperBombNode extends Node{
        constructor(x: number, y: number){
            super(x, y, TYPE.SUPERBOMB);
        }
        run(): void{
            shakeStage()
            setLife((prev) => {
                const cell = mapDataRef.current[this.y][this.x];
                cell.div.classList.add(styles.superbomb);
                if(prev - 3 <= 0){
                    gameover()
                }
                return prev - 3;
            })
        }
    }

    class SelectNode extends Node{
        constructor(x: number, y: number){
            super(x, y, TYPE.SELECTBOMB);
        }
        run(): void{
            const cell = mapDataRef.current[this.y][this.x];
            cell.div.classList.add(styles.selectbomb);
            setSelecting(true);
        }
    }

    class HealNode extends Node{
        constructor(x: number, y: number){
            super(x, y, TYPE.HEAL);
        }
        run(visited: Cell[]): void{
            setLife((prev) => {
                const cell = mapDataRef.current[this.y][this.x];
                cell.div.classList.add(styles.heal);
                return prev + 1;
            })
            setTimeout(() => {            
                mapDataRef.current[this.y][this.x].div.classList.remove(styles.heal)
            }, 1000)
            currentNormalNodeCount.current--;
            console.log(currentNormalNodeCount.current)
            if(currentNormalNodeCount.current <= 0){
                gameover()
            }
            const dx = [1, 1,  1, 0,  0, -1, -1, -1];
            const dy = [1, 0, -1, 1, -1,  1,  0, -1];
            let mineCount = 0;
            for (let dir = 0; dir < 8; dir++) {
                const nx = this.x + dx[dir];
                const ny = this.y + dy[dir];
                if (nx >= 0 && nx < mapSize && ny >= 0 && ny < mapSize) {
                    if (mapDataRef.current[ny][nx].type.Type === TYPE.MINE 
                        || mapDataRef.current[ny][nx].type.Type === TYPE.SUPERBOMB
                        || mapDataRef.current[ny][nx].type.Type === TYPE.SELECTBOMB) {
                        mineCount++;
                    }
                }
            }
            if (mineCount > 0) {
                mapDataRef.current[this.y][this.x].div.innerHTML = mineCount.toString();
                mapDataRef.current[this.y][this.x].div.style.color = ['blue', 'green', 'red', 'darkblue', 'brown', 'cyan', 'black', 'gray'][mineCount - 1];
            }else{
                for (let dir = 0; dir < 8; dir++) {
                    const nx = this.x + dx[dir];
                    const ny = this.y + dy[dir];
                    if (nx >= 0 && nx < mapSize && ny >= 0 && ny < mapSize) {
                        const neighborCell = mapDataRef.current[ny][nx];
                        if (!visited.includes(neighborCell)) {
                            visited.push(neighborCell);
                            handleCellReveal(nx, ny, CLICK.LEFT, visited);
                        }
                    }
                }
            }
        }
    }

    class NormalNode extends Node{
        constructor(x: number, y: number){
            super(x, y, TYPE.EMPTY);
        }
        run(visited: Cell[]): void{
            currentNormalNodeCount.current--;
            console.log(currentNormalNodeCount.current)
            if(currentNormalNodeCount.current <= 0){
                gameover()
            }
            const dx = [1, 1,  1, 0,  0, -1, -1, -1];
            const dy = [1, 0, -1, 1, -1,  1,  0, -1];
            let mineCount = 0;
            for (let dir = 0; dir < 8; dir++) {
                const nx = this.x + dx[dir];
                const ny = this.y + dy[dir];
                if (nx >= 0 && nx < mapSize && ny >= 0 && ny < mapSize) {
                    if (mapDataRef.current[ny][nx].type.Type === TYPE.MINE 
                        || mapDataRef.current[ny][nx].type.Type === TYPE.SUPERBOMB
                        || mapDataRef.current[ny][nx].type.Type === TYPE.SELECTBOMB) {
                        mineCount++;
                    }
                }
            }
            if (mineCount > 0) {
                mapDataRef.current[this.y][this.x].div.innerHTML = mineCount.toString();
                mapDataRef.current[this.y][this.x].div.style.color = ['blue', 'green', 'red', 'darkblue', 'brown', 'cyan', 'black', 'gray'][mineCount - 1];
            }else{
                for (let dir = 0; dir < 8; dir++) {
                    const nx = this.x + dx[dir];
                    const ny = this.y + dy[dir];
                    if (nx >= 0 && nx < mapSize && ny >= 0 && ny < mapSize) {
                        const neighborCell = mapDataRef.current[ny][nx];
                        if (!visited.includes(neighborCell)) {
                            visited.push(neighborCell);
                            handleCellReveal(nx, ny, CLICK.LEFT, visited);
                        }
                    }
                }
            }
        }
    }


    const levelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = Math.max(0, Math.min(6, Number(e.target.value)))
        setLevel(value)
        setMapSize(value === 0 ? 10 : value * 10)
    }

    const gameover = () => {
        setGameOver(normalNodeCountRef.current - currentNormalNodeCount.current);
    }

    const handleCellReveal = (x: number, y: number, clickType: number, visited: Cell[]) => {
        const cell = mapDataRef.current[y][x];
        
        // RIGHT CLICK: FLAGGING
        if(clickType === CLICK.RIGHT){
            if(cell.status === STATUS.HIDDEN){
                cell.status = STATUS.FLAGGED as 'flagged';
                cell.div.classList.add(styles.flagged);
            }
            else if(cell.status === STATUS.FLAGGED){
                cell.status = STATUS.HIDDEN as 'hidden';
                cell.div.classList.remove(styles.flagged);
            }
            return;
        }

        // LEFT CLICK: REVEALING
        if(cell.status == STATUS.REVEALED) return;
        if(cell.status == STATUS.FLAGGED) return;
        
        cell.status = STATUS.REVEALED as 'revealed';
        cell.div.classList.add(styles.revealed);
        cell.type.run(visited);
        if(x === startPoint.x && y === startPoint.y){
            const dx = [1, 1, 1, 0, 0, -1, -1, -1];
            const dy = [0, 1, -1, 1, -1, 1, 0, -1];
            for (let dir = 0; dir < 8; dir++) {
                const nx = x + dx[dir];
                const ny = y + dy[dir];
                if (nx >= 0 && nx < mapSize && ny >= 0 && ny < mapSize) {
                    const neighborCell = mapDataRef.current[ny][nx];
                    if(neighborCell.type.Type === TYPE.EMPTY){
                        handleCellReveal(nx, ny, CLICK.LEFT, []);
                    }
                }
            }
        }

    }

    const activateCellEvent = () => {
        for (let y = 0; y < mapSize; y++) {
            for (let x = 0; x < mapSize; x++) {
              const cell = mapDataRef.current[y][x];
              cell.div.onclick = () => handleCellReveal(x, y, CLICK.LEFT, []);
              cell.div.oncontextmenu = (e: MouseEvent) => {
                e.preventDefault();
                handleCellReveal(x, y, CLICK.RIGHT, []);
              };
            }
        }
    }

    const SelectStartPosition = () => {
        normalNodeCountRef.current = mapSize * mapSize;
        currentNormalNodeCount.current = mapSize * mapSize;
        const map = document.querySelector(`.${styles.map}`) as HTMLDivElement
        if(!displayModal){
            map.style.display = 'grid'
            map.style.gridTemplateColumns = `repeat(${mapSize}, 1fr)`
            const width_size = map.getBoundingClientRect().toJSON().width
            console.log(mapSize, width_size)
            for(let y = 0; y < mapSize; y++){
                const Row: Cell[] = [];
                for(let x = 0; x < mapSize; x++){
                    const node = document.createElement('div')
                    node.className = styles.node
                    node.style.width = `${width_size / mapSize - 2}px`
                    node.style.height = `${width_size / mapSize - 2}px`
                    node.onclick = () => {
                        setStartPoint({x, y})
                        setStartGame(true)
                        setMapGenerating(true)
                    }
                    Row.push({x: x, y: y, div: node, type: new NormalNode(x,y), status: 'hidden'})
                    map.appendChild(node)
                }
                mapDataRef.current.push(Row)
            }
        }
    }

    const MapGenerate = () => {
        setLevel(Math.max(1, level))
        const que: { x: number; y: number }[] = [{ x: startPoint.x, y: startPoint.y }];
        const visited: boolean[][] = Array.from({ length: mapSize }, () => Array(mapSize).fill(false));
        visited[startPoint.y][startPoint.x] = true;
        
        const dx = [1, -1, 0, 0];
        const dy = [0, 0, 1, -1];
        
        const interval = setInterval(() => {
            if (que.length === 0) {
                clearInterval(interval);
                setMapGenerating(false);
                activateCellEvent();
                handleCellReveal(startPoint.x, startPoint.y, 0, []);
                return;
            }
            const { x, y } = que.shift()!;
            const node = mapDataRef.current[y][x];
            node.div.style.backgroundColor = 'green';
            if (!(x === startPoint.x 
                && y === startPoint.y)) {

                const distance = Math.sqrt((x - startPoint.x) ** 2 + (y - startPoint.y) ** 2);
                const normalized = Math.min(distance / mapSize, 1);
                const baseProb = 0.6 + (level - 1) * 0.02;
                const mineProbability = baseProb * normalized;

                if (Math.random() < mineProbability) {
                    const isSuperBomb = Math.random() < 0.1;
                    if (isSuperBomb) {
                        node.type = new SuperBombNode(x, y);
                    } else if(Math.random() < 0.3){
                        node.type = new SelectNode(x, y);
                    }else{
                        node.type = new MineNode(x, y);
                    }
                    normalNodeCountRef.current--;
                    currentNormalNodeCount.current--;
                }
                else if(Math.random() < 0.011){
                    node.type = new HealNode(x, y);
                }

            }
            for (let dir = 0; dir < 4; dir++) {
                const nx = x + dx[dir];
                const ny = y + dy[dir];
                if (nx >= 0 && nx < mapSize && ny >= 0 && ny < mapSize && !visited[ny][nx]) {
                    visited[ny][nx] = true;
                    que.push({ x: nx, y: ny });
                }
            }
        }, 5/level**2);
        
    }

    const shakeStage = () => {
        stageRef.current?.classList.add(styles.shake)
        setTimeout(() => {
            stageRef.current?.classList.remove(styles.shake)    
        },500)
    }

    const displaySelectModal = () => {
        if (selecting && selectingRef.current) {
            const selecting_div = selectingRef.current
            selecting_div.style.display = 'flex'
            selecting_div.innerHTML = ''  // 이전 버튼들 초기화

            const answer = Math.random() < 0.5 ? 'blue' : 'red'

            const Blue = document.createElement('div')
            Blue.className = styles.select_blue
            Blue.onclick = () => {
                selecting_div.style.display = 'none'
                setSelecting(false)
                if(answer === 'red'){
                    setLife(prev => {
                        shakeStage()
                        if(prev - 2 <= 0) gameover()
                        return prev - 2
                    })
                }
            }

            const Red = document.createElement('div')
            Red.className = styles.select_red
            Red.onclick = () => {
                selecting_div.style.display = 'none'
                setSelecting(false)
                if(answer === 'blue'){
                    setLife(prev => {
                        shakeStage()            
                        if(prev - 2 <= 0) gameover()
                        return prev - 2
                    })
                }
            }

            selecting_div.appendChild(Blue)
            selecting_div.appendChild(Red)

        } else if (selectingRef.current) {
            selectingRef.current.style.display = 'none'
        }
    }

    useEffect(() => {
        // Initialize game here
        if(!startGame)SelectStartPosition()
        
        //Start game
        if (startGame && !startetd) {
            setMapGenerating(true)
            MapGenerate()
            setStarted(true)

        }

        //Select bomb modal
        displaySelectModal()

    }, [displayModal, startGame, selecting])

    return (<>
       <div className={styles.UI}>
            {/* Modal for level selection */}
            {displayModal && <div className={styles.modal}>        
                Level<input className={styles.input_level} value={level} onChange={levelChange}/>
                <div className={styles.map_size}>{mapSize} x {mapSize}</div>
                <button className={styles.start} onClick={() => {
                    setDisplayModal(false)

                }}>Start</button>
            </div>}
            <div className={styles.life}>LIFE: {life}</div>
        </div>
        
            <div className={styles.selecting} ref={selectingRef}></div>
        <div className={styles.stage} ref={stageRef}>
            {!displayModal && <div className={styles.map}></div>}
            {mapGenerating && <div className={styles.map_cover}>Map Generating....</div>}
        </div>
    </>)
}