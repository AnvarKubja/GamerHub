import { apiFetch } from "@/api/client";
import type { Game, GameSummary } from "@/types/Game";
const API_URL = import.meta.env.VITE_BACKEND_URL

export const gamesServices = {
    //read all games by summary
    getAll(): Promise<GameSummary[]> {
        return apiFetch<GameSummary[]>("/games")
    },
    // //getbyid
    // getThisGame(id: string): Promise<Game>{
    //     return apiFetch<Game>(`/games/${id}`)
    // },
    // addNewGame(game: Game):
}