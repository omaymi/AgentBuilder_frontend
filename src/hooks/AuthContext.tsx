import React, { createContext, useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from "jwt-decode";

interface User {
    id: string;
    email: string;
    name?: string;
}

// Liste tout ce que le fichier va partager avec le reste de l'app
interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    id: string;
    login: (email: string, password: string, rememberMe?: boolean) => Promise<{ success: boolean; error?: string }>;
    logout: () => void;
    signup: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
}

// 2. On crée le contexte
const AuthContext = createContext<AuthContextType | null>(null);

// 3. On crée le Provider qui va englober l'application
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [id, setId] = useState<string>('');
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();

    // Sans ça, dès que on rafraîchis la page (F5), on serait déconnecté automatiquement.  
    useEffect(() => {
        checkAuth();
    }, []);

    // donc on regarde dans le LocalStorage s'il y a un auth_token
    const checkAuth = () => {
        const token = localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token');

        if (token) {
            setIsAuthenticated(true);
            const userInfo = localStorage.getItem('user_info');
            if (userInfo) {
                const parsed = JSON.parse(userInfo);
                setUser(parsed);
                setId(parsed.id || '');
            } else {
                // Si on a le token mais pas les infos user, on décode le token
                try {
                    const decoded: any = jwtDecode(token);
                    setUser({
                        id: decoded.sub,
                        email: '' // L'email n'est pas forcément dans le token, mais l'ID y est
                    });
                    setId(decoded.sub || '');
                } catch (e) {
                    console.error("Erreur décodage token au rafraîchissement", e);
                }
            }
        }
        setIsLoading(false);
    };

    // Dans ton AuthContext.tsx, remplace la partie fetch du login :

    const login = async (email: string, password: string, rememberMe: boolean = false) => {
        // ... (données au format URL Search Params)
        const formData = new URLSearchParams();
        formData.append('username', email); // FastAPI attend 'username'
        formData.append('password', password);

        try {
            const response = await fetch('http://localhost:8000/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: formData.toString(),
            });

            const data = await response.json();

            if (response.ok) {
                const token = data.access_token;
                const decoded: any = jwtDecode(token);
                const userId = decoded.sub;

                const newUser = {
                    id: userId,
                    email: email,
                    name: data.name
                };

                setUser(newUser);
                setId(userId);               // ✅ Mise à jour de l'id
                setIsAuthenticated(true);    // ✅ CRUCIAL : marquer comme authentifié
                localStorage.setItem('user_info', JSON.stringify(newUser));

                if (rememberMe) {
                    localStorage.setItem('auth_token', token);
                } else {
                    sessionStorage.setItem('auth_token', token);
                }
                return { success: true };
            } else {
                return { success: false, error: data.detail || 'Erreur de connexion' };
            }
        } catch (error) {
            return { success: false, error: 'Serveur injoignable' };
        }
    };

    const logout = () => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_info');
        sessionStorage.removeItem('auth_token');

        setUser(null);
        setId('');               // ✅ Réinitialiser l'id
        setIsAuthenticated(false);
        navigate('/login');
    };

    const signup = async (name: string, email: string, password: string) => {
        try {
            console.log(name, email, password);
            const response = await fetch('http://localhost:8000/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password }),

            });
            console.log(response);
            if (response.ok) {
                return { success: true };
            } else {
                const data = await response.json();
                return { success: false, error: data.message || "Erreur lors de l'inscription" };
            }
        } catch (error) {
            return { success: false, error: 'Erreur de connexion' };
        }
    };

    return (
        <AuthContext.Provider value={{ user, id, isAuthenticated, isLoading, login, logout, signup }}>
            {children}
        </AuthContext.Provider>
    );
};

// 4. On exporte le hook personnalisé qui utilise le contexte
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth doit être utilisé à l'intérieur d'un AuthProvider");
    }
    return context;
};