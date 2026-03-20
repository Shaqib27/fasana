import axios from "axios"
import { ReputationResponse, LeaderboardResponse } from "@/types/reputation"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"


/**
 * Get current user's reputation
 * Endpoint: GET /api/reputation/me
 */
export const getMyReputation = async (token: string): Promise<ReputationResponse> => {
    try {
        const response = await axios.get(`${API_BASE_URL}/api/reputation/me`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        })

        return response.data
    } catch (error: any) {
        console.error("Error fetching reputation:", error.response?.data || error.message)
        throw error
    }
}


/**
 * Get reputation of any user
 * Endpoint: GET /api/reputation/user/{user_id}
 */
export const getUserReputation = async (
    userId: string
): Promise<ReputationResponse> => {
    try {
        const response = await axios.get(
            `${API_BASE_URL}/api/reputation/user/${userId}`
        )

        return response.data
    } catch (error: any) {
        console.error("Error fetching user reputation:", error.response?.data || error.message)
        throw error
    }
}


/**
 * Get leaderboard (top reputation users)
 * Endpoint: GET /api/reputation/top-users
 */
export const getTopUsers = async (): Promise<LeaderboardResponse> => {
    try {
        const response = await axios.get(
            `${API_BASE_URL}/api/reputation/top-users`
        )

        return response.data
    } catch (error: any) {
        console.error("Error fetching leaderboard:", error.response?.data || error.message)
        throw error
    }
}