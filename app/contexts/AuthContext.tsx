import { createContext, useContext, useMemo, useState } from "react";
import { useApi } from "@mbs-dev/api-request";
import api from "@/shared/api/api";
import { AUTH_KEYS } from "@/shared/constants/authKeys";
import { User, UserRole } from "@/types/auth";
import { useLocalStorage } from "@/shared/hooks/useLocalStorage";

export interface LoginResponse {
    accessToken: string;
    tokenType: "Bearer" | string;
    expiresInSeconds: number;
    email: string;
    fullName: string;
    roles: UserRole[];
}

export type LoginResult = {
    token: string;
    user: User;
};

interface AuthContextType {
    token: string | null;
    user: User | null;
    loading: boolean;
    isAuthenticated: boolean;
    tokenReady: boolean;
    userReady: boolean;
    login: (email: string, password: string) => Promise<LoginResult>;
    logout: () => void;
    fetchMe: () => Promise<User>;
    setToken: (value: string | null) => Promise<void>;
    setUser: (value: User | null) => Promise<void>;
    clearAll: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type ApiErrorShape = {
    message?: string;
    response?: {
        data?: {
            message?: string;
            detail?: string;
        };
    };
};

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const { apiCall } = useApi(api);

    const [token, setTokenLS, tokenReady] = useLocalStorage<string | null>(
        AUTH_KEYS.TOKEN_KEY,
        null
    );
    const [user, setUserLS, userReady] = useLocalStorage<User | null>(
        AUTH_KEYS.USER_KEY,
        null
    );

    const [loading, setLoading] = useState(false);

    const isAuthenticated = useMemo(() => !!token && !!user, [token, user]);

    const setToken = async (value: string | null) => {
        await setTokenLS(value, true);
    };

    const setUser = async (value: User | null) => {
        await setUserLS(value, true);
    };

    const fetchMe = async (): Promise<User> => {
        const response = await apiCall({
            url: "/me",
            method: "GET",
            requiresAuth: true,
        });

        return response.data as User;
    };

    const extractMessage = (err: unknown) => {
        const e = err as ApiErrorShape;
        return (
            e?.message ||
            e?.response?.data?.message ||
            e?.response?.data?.detail ||
            "auth.login_failed"
        );
    };

    const login = async (email: string, password: string): Promise<LoginResult> => {
        setLoading(true);
        try {
            const loginResponse = await apiCall({
                url: "/auth/login",
                method: "POST",
                data: { email, password },
                requiresAuth: false,
            });

            const data = loginResponse?.data as LoginResponse | undefined;

            if (!data?.accessToken) {
                throw new Error("tokens is missing");
            }

            await setToken(data.accessToken);

            const userData = await fetchMe();
            await setUser(userData);

            return { token: data.accessToken, user: userData };
        } catch (error: unknown) {
            const e = error as ApiErrorShape;

            if (e?.response) {
                throw error;
            }

            throw new Error(extractMessage(error));
        } finally {
            setLoading(false);
        }
    };

    const clearAll = () => {
        localStorage.removeItem(AUTH_KEYS.TOKEN_KEY);
        localStorage.removeItem(AUTH_KEYS.USER_KEY);
        localStorage.removeItem(AUTH_KEYS.REFRESH_TOKEN_KEY);
    };

    const logout = () => {
        void setUserLS(null, true);
        void setTokenLS(null, true);
        clearAll();
    };

    return (
        <AuthContext.Provider
            value={{
                token,
                user,
                loading,
                tokenReady,
                userReady,
                isAuthenticated,
                login,
                fetchMe,
                logout,
                setToken,
                setUser,
                clearAll,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export function useAuthContext(): AuthContextType {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuthContext must be used within AuthProvider");
    }
    return context;
}