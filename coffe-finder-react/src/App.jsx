import { useState,useEffect } from "react";
import { useAuth } from "./context/AuthContext";
import LoginForm from "./components/LoginForm";
import SignupForm from "./components/SignupForm";
import Dashboard from "./components/Dashboard";

function App() {
  const { user,setUser } = useAuth();
  const [showSignup, setShowSignup] = useState(false);


  useEffect(() => {
  const token =localStorage.getItem("access_token");
  if(token && !user){
    setUser({token});
  }
   
  }, [])
  

  if (user) return <Dashboard />;

   return showSignup ? (
    <SignupForm
      onSignupComplete={() => setShowSignup(false)}
      onSwitchToLogin={() => setShowSignup(false)}
    />
  ) : (
    <LoginForm onSwitchToSignup={() => setShowSignup(true)} />
  );
}

export default App;