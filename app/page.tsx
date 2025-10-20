'use client'
import { useState } from "react"
import Game from "./game/game"
import Rank from "./game/rank"

export default function Home(){
    const [gameover, setGameOver] = useState(0)

    return (<>
      {!gameover ? <Game setGameOver={setGameOver}/> : <Rank prevGameScore={gameover} setGameOver={setGameOver}/>}
    </>)
}