export interface GameSummary{
    id: string,
    name: string,
}

export interface Game extends GameSummary{
    ImageURL: string | null,
    
}