
import {
    createContext,
    useContext,
    useState
} from "react";

import {
    loginUser,
    loginCompany
} from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    // Restore a saved session only when both the token and the account are stored
    const [user, setUser] = useState(() => {

        const token = localStorage.getItem("token");
        const savedUser = localStorage.getItem("authUser");

        if (!token || !savedUser) {
            localStorage.removeItem("token");
            localStorage.removeItem("authUser");
            return null;
        }

        try {
            return JSON.parse(savedUser);
        } catch {
            localStorage.removeItem("token");
            localStorage.removeItem("authUser");
            return null;
        }

    });

    // The session is read synchronously above, so there is nothing left to load
    const loading = false;

    // Login for job seekers and companies
    const login = async (credentials, role = "user") => {

        const response = role === "company"
            ? await loginCompany(credentials)
            : await loginUser(credentials);

        const account = {
            id: role === "company"
                ? response.companyId
                : response.userId,

            role: role
        };

        localStorage.setItem("token", response.token);
        localStorage.setItem("authUser", JSON.stringify(account));

        setUser(account);

        return account;
    };

    // Logout
    const logout = () => {

        localStorage.removeItem("token");
        localStorage.removeItem("authUser");

        setUser(null);

    };

    return (

        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                logout,
                isAuthenticated: Boolean(user)
            }}
        >
            {children}
        </AuthContext.Provider>

    );
}

// eslint-disable-next-line react/only-export-components
export function useAuth() {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
}
