import { apiFetch } from "@api/client";
import type { User, LoginUser, RegisterUser } from "@/types/User";

export const usersServices = {
    getAll(): Promise<User[]> {
        return apiFetch<User[]>("/users");
    },
    getyById(id: string): Promise<User> {
        return apiFetch<User>(`/users/${id}`)
    },
    register(user:RegisterUser): Promise<void> {
        return apiFetch<User>("/users", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body:JSON.stringify(user)
        })
    }
};