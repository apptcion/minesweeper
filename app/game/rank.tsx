import styles from './rank.module.css';

export default function Rank({prevGameScore, setGameOver}:
    {prevGameScore: number, setGameOver:React.Dispatch<React.SetStateAction<number>>}) {
    return (<>
        <div className={styles.container}>
            <div className={styles.score}>Your Score: {prevGameScore}</div>
            <button className={styles.retry} onClick={() => setGameOver(0)}>Play Again</button>
        </div>
    </>)
}