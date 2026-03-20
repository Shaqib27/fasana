export interface Reputation {
    anonymous_name: string
    reputation_score: number
    level: string
    posts_count: number
    comments_count: number
    badges: string[]
}

export interface ReputationResponse {
    anonymous_name: string
    reputation_score: number
    level: string
    posts_count: number
    comments_count: number
    badges: string[]
}

export interface TopUser {
    anonymous_name: string
    reputation_score: number
    level: string
}

export interface LeaderboardResponse {
    top_users: TopUser[]
}