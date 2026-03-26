import {createContext,useContext,useState,useEffect} from "react";
import axios from "axios";

const AuthContext = createContext();
export const useAuth = () =>useContext(AuthContext)

export const AuthProvider = ({children})=>{
    const [user,setUser]=useState(null);

    const fetchUser =async ()=>{
        const token = localStorage.getItem("access_token");
        if(!token)return;
        try{
            axios.defaults.headers.common['Authorization']=`Beares ${token}`;
            const res =await axios.get("http://localhost:8000/api/users/me/")
            setUser(res.data);
        }catch(err){
            console.error(err);
        }
    };

    useEffect(()=>{fetchUser();},[]);
    return(
        <AuthContext.Provider value={{user,setUser}}>
            {children}
        </AuthContext.Provider>
    )
}