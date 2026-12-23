import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Analytics from "./pages/Analytics";
import Budgets from "./pages/Budgets";

function Guest({children}) { const {user,loading}=useAuth(); if(loading)return <div className="grid min-h-screen place-items-center text-slate-500">Loading…</div>; return user?<Navigate to="/" replace/>:children; }
function AppRoutes(){
 return <Routes>
  <Route path="/login" element={<Guest><AuthPage mode="login"/></Guest>}/>
  <Route path="/register" element={<Guest><AuthPage mode="register"/></Guest>}/>
  <Route path="/" element={<ProtectedRoute><Layout/></ProtectedRoute>}>
   <Route index element={<Dashboard/>}/>
   <Route path="transactions" element={<Transactions/>}/>
   <Route path="analytics" element={<Analytics/>}/>
   <Route path="budgets" element={<Budgets/>}/>
  </Route>
  <Route path="*" element={<Navigate to="/" replace/>}/>
 </Routes>;
}
export default function App(){return <AuthProvider><Toaster position="top-right" toastOptions={{duration:3000}}/><AppRoutes/></AuthProvider>;}
